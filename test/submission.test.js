const fs = require("node:fs");
const path = require("node:path");

const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
    deleteRequest
} = require("./main.test");

const citizenCookie = process.env.TEST_CITIZEN_COOKIE;
const adminCookie = process.env.TEST_ADMIN_COOKIE;

const citizenOptions = citizenCookie
    ? { headers: { cookie: citizenCookie } }
    : null;

const adminOptions = adminCookie
    ? { headers: { cookie: adminCookie } }
    : null;

// INT UNSIGNED maks, digunakan sebagai ID resource yang tidak ada.
const NON_EXISTENT_ID = 4294967295;
const MAX_PICTURE_SIZE = 3_000_000;
const samplePicturePath = path.join(__dirname, "../src/assets/blank.png");

function createPictureFormData(buffer = fs.readFileSync(samplePicturePath), fileName = "test-picture.png") {
    const formData = new FormData();
    const file = new Blob([buffer], { type: "image/png" });
    formData.append("file", file, fileName);
    return formData;
}

test("Submission API", async function(t) {
    let selectedDistrictId = null;
    let selectedDisasterTypeId = null;
    let createdSubmissionId = null;
    let isArchived = false;

    const description = `Laporan testing otomatis ${Date.now()}`;
    const updatedDescription = `Laporan testing diperbarui ${Date.now()}`;

    await t.test("GET own submissions requires Citizen access", async function() {
        const response = await getRequest("/api/submission/my");
        assert.equal(response.status, 403);
    });

    await t.test("POST submission requires Citizen access", async function() {
        const response = await postRequest("/api/submission", {
            body: {
                description,
                districtId: 1,
                disasterTypeId: 1
            }
        });

        assert.equal(response.status, 403);
    });

    await t.test("GET district submissions requires Officer or Volunteer access", async function() {
        const response = await getRequest("/api/submission/?districtId=1");
        assert.equal(response.status, 403);
    });

    if (citizenOptions != null) {
        await t.test("Citizen cannot access the staff district submission list", async function() {
            const response = await getRequest(
                "/api/submission/?districtId=1",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });
    }
    else {
        await t.test("Citizen is blocked from the staff district submission list", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    if (adminOptions != null) {
        await t.test("Admin cannot access Citizen submission list", async function() {
            const response = await getRequest(
                "/api/submission/my",
                adminOptions
            );

            assert.equal(response.status, 403);
        });

        await t.test("Admin cannot create a Citizen submission", async function() {
            const response = await postRequest("/api/submission", {
                ...adminOptions,
                body: {
                    description,
                    districtId: 1,
                    disasterTypeId: 1
                }
            });

            assert.equal(response.status, 403);
        });
    }
    else {
        await t.test("Admin is blocked from Citizen submission endpoints", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});
    }

    // Menguji pengambilan data referensi Province, City, District,
    // dan Disaster Type aktif untuk kebutuhan pembuatan Submission.
    await t.test("GET reference data for submission", async function(t) {

        // Mengambil daftar Province
        const provinceResponse = await getRequest("/api/province");
        assert.equal(provinceResponse.status, 200);

        const provinceResult = await provinceResponse.json();
        assert.ok(Array.isArray(provinceResult.data.provinces));

        if (provinceResult.data.provinces.length === 0) {
            return t.skip("Belum ada data Province.");
        }

        const provinceId = provinceResult.data.provinces[0].id;

        // Mengambil City berdasarkan Province
        const cityResponse = await getRequest(
            `/api/city?provinceId=${provinceId}`
        );
        assert.equal(cityResponse.status, 200);

        const cityResult = await cityResponse.json();
        assert.ok(Array.isArray(cityResult.data.cities));

        if (cityResult.data.cities.length === 0) {
            return t.skip("Belum ada data City.");
        }

        const cityId = cityResult.data.cities[0].id;

        // Mengambil District berdasarkan City
        const districtResponse = await getRequest(
            `/api/district?cityId=${cityId}`
        );
        assert.equal(districtResponse.status, 200);

        const districtResult = await districtResponse.json();

        // Mengambil Disaster Type yang aktif
        const typeResponse = await getRequest(
            "/api/disaster-type/active"
        );
        assert.equal(typeResponse.status, 200);

        const typeResult = await typeResponse.json();

        assert.ok(Array.isArray(districtResult.data.districts));
        assert.ok(Array.isArray(typeResult.data.disasterTypes));

        if (districtResult.data.districts.length === 0) {
            return t.skip("Belum ada data District.");
        }

        // Menghindari penggunaan data sementara dari test Disaster Type.
        const stableDisasterTypes = typeResult.data.disasterTypes.filter(
            item => ![
                "Bencana Testing Otomatis",
                "Tipe Uji Tidak Aktif"
            ].includes(item.name)
        );

        if (stableDisasterTypes.length === 0) {
            return t.skip("Belum ada DisasterType aktif selain data sementara pengujian.");
        }

        selectedDistrictId = districtResult.data.districts[0].id;
        selectedDisasterTypeId = stableDisasterTypes[0].id;

        assert.ok(selectedDistrictId != null);
        assert.ok(selectedDisasterTypeId != null);
        assert.equal(stableDisasterTypes[0].isActive, true);
    });

    if (citizenOptions == null) {
        const skippedTests = [
            "Citizen can create a submission",
            "Citizen can create a submission with supporting picture",
            "Citizen can view their submission list and detail",
            "Citizen cannot create submission with missing fields",
            "Citizen cannot create submission with invalid fields",
            "Citizen receives 404 for an unknown submission",
            "Citizen can upload, view, and remove submission picture",
            "Citizen cannot upload a picture larger than 3 MB",
            "Citizen cannot update a submission with invalid fields",
            "Citizen can update an unverified submission",
            "Citizen can cancel a submission",
            "Archived submission cannot be edited or cancelled again"
        ];

        for (const name of skippedTests) {
            await t.test(name, {
                skip: "TEST_CITIZEN_COOKIE belum diisi."
            }, async function() {});
        }

        return;
    }

    if (selectedDistrictId == null || selectedDisasterTypeId == null) {
        return;
    }

    try {
        await t.test("Citizen can create a submission", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {
                    description,
                    districtId: selectedDistrictId,
                    disasterTypeId: selectedDisasterTypeId
                }
            });

            assert.equal(response.status, 201);

            const result = await response.json();
            createdSubmissionId = result.data.submissionId;

            assert.ok(createdSubmissionId);

            const detailResponse = await getRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );

            assert.equal(detailResponse.status, 200);
            const detail = await detailResponse.json();
            assert.equal(detail.data.submission.description, description);
            assert.equal(
                String(detail.data.submission.districtId),
                String(selectedDistrictId)
            );
            assert.equal(
                String(detail.data.submission.disasterTypeId),
                String(selectedDisasterTypeId)
            );
            assert.equal(detail.data.submission.isArchived, false);
        });

        await t.test("Citizen can view their submission list and detail", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const listResponse = await getRequest(
                "/api/submission/my",
                citizenOptions
            );

            assert.equal(listResponse.status, 200);

            const listResult = await listResponse.json();
            assert.ok(Array.isArray(listResult.data.submissions));

            assert.ok(listResult.data.submissions.some(
                item => String(item.id) === String(createdSubmissionId)
            ));

            const detailResponse = await getRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );

            assert.equal(detailResponse.status, 200);
            const detail = await detailResponse.json();

            assert.equal(
                detail.data.submission.description,
                description
            );
            assert.equal(detail.data.submission.isArchived, false);
        });

        await t.test("Citizen can create a submission with supporting picture", async function() {
            let pictureSubmissionId = null;

            try {
                const formData = new FormData();
                formData.append("description", `Laporan dengan bukti foto ${Date.now()}`);
                formData.append("districtId", String(selectedDistrictId));
                formData.append("disasterTypeId", String(selectedDisasterTypeId));
                formData.append(
                    "file",
                    new Blob([fs.readFileSync(samplePicturePath)], { type: "image/png" }),
                    "bukti-testing.png"
                );

                const response = await postRequest("/api/submission", {
                    ...citizenOptions,
                    body: formData
                });
                assert.equal(response.status, 201);

                const result = await response.json();
                pictureSubmissionId = result.data.submissionId;
                assert.ok(pictureSubmissionId);

                const pictureResponse = await getRequest(
                    `/api/submission/${pictureSubmissionId}/picture`,
                    citizenOptions
                );
                assert.equal(pictureResponse.status, 200);
                assert.match(
                    pictureResponse.headers.get("content-type") || "",
                    /^image\/png/i
                );

                const pictureBuffer = await pictureResponse.arrayBuffer();
                assert.ok(pictureBuffer.byteLength > 0);
            }
            finally {
                if (pictureSubmissionId != null) {
                    const cancelResponse = await deleteRequest(
                        `/api/submission/${pictureSubmissionId}`,
                        citizenOptions
                    );
                    assert.equal(cancelResponse.status, 200);
                }
            }
        });

        await t.test("Citizen cannot create submission with missing fields", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {}
            });

            assert.equal(response.status, 422);
        });

        await t.test("Citizen cannot create submission with empty description", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {
                    description: "   ",
                    districtId: selectedDistrictId,
                    disasterTypeId: selectedDisasterTypeId
                }
            });

            assert.equal(response.status, 422);
        });

        await t.test("Citizen cannot create submission with non-string description", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {
                    description: 12345,
                    districtId: selectedDistrictId,
                    disasterTypeId: selectedDisasterTypeId
                }
            });

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot create submission with unknown District ID", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {
                    description: "Laporan dengan district tidak valid",
                    districtId: NON_EXISTENT_ID,
                    disasterTypeId: selectedDisasterTypeId
                }
            });

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot create submission with unknown Disaster Type ID", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {
                    description: "Laporan dengan disaster type tidak valid",
                    districtId: selectedDistrictId,
                    disasterTypeId: NON_EXISTENT_ID
                }
            });

            assert.equal(response.status, 400);
        });

        await t.test("Citizen receives 404 for an unknown submission", async function() {
            const response = await getRequest(
                `/api/submission/${NON_EXISTENT_ID}`,
                citizenOptions
            );

            assert.equal(response.status, 404);
        });

        await t.test("Citizen cannot use an inactive Disaster Type", async function(t) {
            if (adminOptions == null) {
                return t.skip("TEST_ADMIN_COOKIE diperlukan untuk menyiapkan Disaster Type nonaktif.");
            }

            let inactiveDisasterTypeId = null;
            let updateAttempted = false;

            try {
                const addTypeResponse = await postRequest("/api/disaster-type", {
                    ...adminOptions,
                    body: { name: "Tipe Uji Tidak Aktif" }
                });
                assert.equal(addTypeResponse.status, 201);

                const addTypeResult = await addTypeResponse.json();
                inactiveDisasterTypeId = addTypeResult.data.disasterTypeId;
                assert.ok(inactiveDisasterTypeId);

                // Menonaktifkan Disaster Type menggunakan PATCH
                const deactivateResponse = await patchRequest(
                    `/api/disaster-type/${inactiveDisasterTypeId}`,
                    {
                        ...adminOptions,
                        body: { isActive: false }
                    }
                );
                assert.equal(deactivateResponse.status, 200);

                const createResponse = await postRequest("/api/submission", {
                    ...citizenOptions,
                    body: {
                        description: "Laporan dengan Disaster Type nonaktif",
                        districtId: selectedDistrictId,
                        disasterTypeId: inactiveDisasterTypeId
                    }
                });
                assert.equal(createResponse.status, 400);

                if (createdSubmissionId != null) {
                    updateAttempted = true;
                    const updateResponse = await patchRequest(
                        `/api/submission/${createdSubmissionId}`,
                        {
                            ...citizenOptions,
                            body: { disasterTypeId: inactiveDisasterTypeId }
                        }
                    );
                    assert.equal(updateResponse.status, 400);
                }
            }
            finally {
                // recover referensi Submission jika implementasi secara tidak sengaja
                // dapat tipe nonaktif, biat cleanup tipe uji tetep mungkin 
                if (updateAttempted && createdSubmissionId != null) {
                    await patchRequest(
                        `/api/submission/${createdSubmissionId}`,
                        {
                            ...citizenOptions,
                            body: { disasterTypeId: selectedDisasterTypeId }
                        }
                    );
                }

                if (inactiveDisasterTypeId != null) {
                    const deleteTypeResponse = await deleteRequest(
                        `/api/disaster-type/${inactiveDisasterTypeId}`,
                        adminOptions
                    );

                    assert.equal(deleteTypeResponse.status, 204);
                }
            }
        });

        await t.test("Citizen can upload, view, and remove submission picture", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const initialPictureResponse = await getRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                citizenOptions
            );
            assert.equal(initialPictureResponse.status, 404);

            const noFileResponse = await postRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                citizenOptions
            );
            assert.equal(noFileResponse.status, 400);

            const uploadResponse = await postRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                {
                    ...citizenOptions,
                    body: createPictureFormData()
                }
            );
            assert.equal(uploadResponse.status, 201);

            const pictureResponse = await getRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                citizenOptions
            );
            assert.equal(pictureResponse.status, 200);
            assert.match(
                pictureResponse.headers.get("content-type") || "",
                /^image\/png/i
            );

            const pictureBuffer = await pictureResponse.arrayBuffer();
            assert.ok(pictureBuffer.byteLength > 0);

            const removeResponse = await deleteRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                citizenOptions
            );
            assert.equal(removeResponse.status, 200);

            const removedPictureResponse = await getRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                citizenOptions
            );
            assert.equal(removedPictureResponse.status, 404);
        });

        await t.test("Citizen cannot upload a picture larger than 3 MB", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const oversizedBuffer = Buffer.alloc(MAX_PICTURE_SIZE + 1);
            const response = await postRequest(
                `/api/submission/${createdSubmissionId}/picture`,
                {
                    ...citizenOptions,
                    body: createPictureFormData(oversizedBuffer, "oversized.png")
                }
            );

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot update a submission with no fields", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: {}
                }
            );

            assert.equal(response.status, 422);
        });

        await t.test("Citizen cannot update a submission with empty description", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: { description: "   " }
                }
            );

            assert.equal(response.status, 422);
        });

        await t.test("Citizen cannot update a submission with non-string description", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: { description: 12345 }
                }
            );

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot update a submission with unknown District ID", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: { districtId: NON_EXISTENT_ID }
                }
            );

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot update a submission with unknown Disaster Type ID", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: { disasterTypeId: NON_EXISTENT_ID }
                }
            );

            assert.equal(response.status, 400);
        });

        await t.test("Citizen cannot update an unknown submission", async function() {
            const response = await patchRequest(
                `/api/submission/${NON_EXISTENT_ID}`,
                {
                    ...citizenOptions,
                    body: { description: "Percobaan update ID yang tidak ada" }
                }
            );

            assert.equal(response.status, 404);
        });

        await t.test("Citizen can update an unverified submission", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: { description: updatedDescription }
                }
            );

            assert.equal(response.status, 200);

            const detailResponse = await getRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );
            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();
            assert.equal(
                detail.data.submission.description,
                updatedDescription
            );
        });

        await t.test("Citizen can cancel a submission", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await deleteRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );

            assert.equal(response.status, 200);
            isArchived = true;

            const detailResponse = await getRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );
            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();
            assert.equal(detail.data.submission.isArchived, true);
        });

        await t.test("Archived submission cannot be edited or cancelled again", async function(t) {
            if (createdSubmissionId == null || !isArchived) {
                return t.skip("Submission belum berhasil dibatalkan.");
            }

            const updateResponse = await patchRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: {
                        description: "Percobaan mengubah laporan yang sudah diarsipkan"
                    }
                }
            );
            assert.equal(updateResponse.status, 400);

            const cancelResponse = await deleteRequest(
                `/api/submission/${createdSubmissionId}`,
                citizenOptions
            );
            assert.equal(cancelResponse.status, 400);
        });
    }
    finally {
        if (createdSubmissionId != null && !isArchived) {
            try {
                await deleteRequest(
                    `/api/submission/${createdSubmissionId}`,
                    citizenOptions
                );
            }
            catch (error) {
                console.error("Cleanup Submission gagal:", error.message);
            }
        }
    }
});
