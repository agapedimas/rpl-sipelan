const {
    test,
    assert,
    getRequest,
    postRequest,
    putRequest,
    deleteRequest
} = require("./main.test");

const citizenCookie = process.env.TEST_CITIZEN_COOKIE;
const citizenOptions = citizenCookie
    ? { headers: { cookie: citizenCookie } }
    : null;

test("Submission API", async function(t) {
    let selectedDistrictId = null;
    let selectedDisasterTypeId = null;
    let createdSubmissionId = null;
    let isArchived = false;

    const description = `Laporan testing otomatis ${Date.now()}`;
    const updatedDescription = `Laporan testing diperbarui ${Date.now()}`;

    await t.test("GET own submissions requires Citizen access", async function() {
        const response = await getRequest("/api/submission");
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

    await t.test("GET reference data for submission", async function(t) {
        const districtResponse = await getRequest("/api/district");
        assert.equal(districtResponse.status, 200);

        const districtResult = await districtResponse.json();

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

        if (typeResult.data.disasterTypes.length === 0) {
            return t.skip("Belum ada DisasterType aktif.");
        }

        selectedDistrictId = districtResult.data.districts[0].id;
        selectedDisasterTypeId = typeResult.data.disasterTypes[0].id;
    });

    if (citizenOptions == null) {
        await t.test("Citizen can create a submission", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});

        await t.test("Citizen can view their submission", {
            skip: "Memerlukan sesi Citizen."
        }, async function() {});

        await t.test("Citizen can update a submission", {
            skip: "Memerlukan sesi Citizen."
        }, async function() {});

        await t.test("Citizen can cancel a submission", {
            skip: "Memerlukan sesi Citizen."
        }, async function() {});

        await t.test("Archived submission cannot be edited", {
            skip: "Memerlukan sesi Citizen."
        }, async function() {});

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
        });

        await t.test("Citizen can view their submission list and detail", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const listResponse = await getRequest(
                "/api/submission",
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

            assert.equal(
                Boolean(detail.data.submission.isArchived),
                false
            );
        });

        await t.test("Citizen cannot create submission with missing fields", async function() {
            const response = await postRequest("/api/submission", {
                ...citizenOptions,
                body: {}
            });

            assert.equal(response.status, 422);
        });

        await t.test("Citizen can update an unverified submission", async function(t) {
            if (createdSubmissionId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await putRequest(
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

            const detail = await detailResponse.json();

            assert.equal(
                Boolean(detail.data.submission.isArchived),
                true
            );
        });

        await t.test("Archived submission cannot be edited", async function(t) {
            if (createdSubmissionId == null || !isArchived) {
                return t.skip("Submission belum berhasil dibatalkan.");
            }

            const response = await putRequest(
                `/api/submission/${createdSubmissionId}`,
                {
                    ...citizenOptions,
                    body: {
                        description: "Percobaan mengubah laporan yang sudah diarsipkan"
                    }
                }
            );

            assert.equal(response.status, 400);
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
