const {
    test,
    assert,
    getRequest,
    postRequest,
    putRequest,
    deleteRequest
} = require("./main.test");

const adminCookie = process.env.TEST_ADMIN_COOKIE;
const citizenCookie = process.env.TEST_CITIZEN_COOKIE;

const adminOptions = adminCookie
    ? { headers: { cookie: adminCookie } }
    : null;

const citizenOptions = citizenCookie
    ? { headers: { cookie: citizenCookie } }
    : null;

const NON_EXISTENT_ID = 4294967295;

// Mengubah angka menjadi huruf agar nama District tetap unik.
const uniqueSuffix = Date.now()
    .toString()
    .replace(/\d/g, digit => String.fromCharCode(65 + Number(digit)));

const districtName = `Kecamatan Uji ${uniqueSuffix}`;
const updatedDistrictName = `Kecamatan Revisi ${uniqueSuffix}`;

const postalCode = "12345";
const updatedPostalCode = "54321";

test("District API", async function(t) {

    let selectedCityId = null;
    let createdDistrictId = null;

    // Menguji pengambilan seluruh data District.
    await t.test("GET all districts", async function() {
        const response = await getRequest("/api/district");

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.districts));

        for (const district of result.data.districts) {
            assert.ok(district.id != null);
            assert.ok(district.cityId != null);
            assert.equal(typeof district.name, "string");
            assert.equal(typeof district.postalCode, "string");
        }
    });

    // Menguji pengambilan District berdasarkan City ID.
    await t.test("GET districts by city ID", async function(t) {
        const cityResponse = await getRequest("/api/city");

        assert.equal(cityResponse.status, 200);

        const cityResult = await cityResponse.json();

        if (cityResult.data.cities.length === 0) {
            return t.skip("Belum ada data City.");
        }

        selectedCityId = cityResult.data.cities[0].id;

        const response = await getRequest(
            `/api/district?cityId=${selectedCityId}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.districts));

        for (const district of result.data.districts) {
            assert.equal(
                String(district.cityId),
                String(selectedCityId)
            );
        }
    });

    // Menguji pencarian District berdasarkan nama.
    await t.test("GET districts by name query", async function(t) {
        const listResponse = await getRequest("/api/district");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.districts.length === 0) {
            return t.skip("Belum ada data District.");
        }

        const selectedDistrict = listResult.data.districts[0];

        const response = await getRequest(
            `/api/district?query=${encodeURIComponent(selectedDistrict.name)}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(result.data.districts.some(
            item => String(item.id) === String(selectedDistrict.id)
        ));
    });

    // Menguji pengambilan detail District berdasarkan ID.
    await t.test("GET district by ID", async function(t) {
        const listResponse = await getRequest("/api/district");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.districts.length === 0) {
            return t.skip("Belum ada data District.");
        }

        const selectedDistrict = listResult.data.districts[0];

        const response = await getRequest(
            `/api/district/${selectedDistrict.id}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.equal(
            String(result.data.district.id),
            String(selectedDistrict.id)
        );

        assert.equal(result.data.district.name, selectedDistrict.name);

        assert.equal(
            String(result.data.district.cityId),
            String(selectedDistrict.cityId)
        );

        assert.equal(
            result.data.district.postalCode,
            selectedDistrict.postalCode
        );
    });

    // Menguji apakah penambahan District memerlukan akses Admin.
    await t.test("POST district requires Admin access", async function() {
        const response = await postRequest("/api/district", {
            body: {
                name: "Kecamatan Tanpa Hak",
                postalCode: "12345",
                cityId: 1
            }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah perubahan District memerlukan akses Admin.
    await t.test("PUT district requires Admin access", async function() {
        const response = await putRequest("/api/district/1", {
            body: {
                name: "Kecamatan Tanpa Hak",
                postalCode: "12345",
                cityId: 1
            }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah penghapusan District memerlukan akses Admin.
    await t.test("DELETE district requires Admin access", async function() {
        const response = await deleteRequest("/api/district/1");

        assert.equal(response.status, 403);
    });

    // Menguji pembatasan akses Citizen terhadap pengelolaan District.
    if (citizenOptions != null) {

        // Menguji apakah Citizen dilarang menambahkan District.
        await t.test("Citizen cannot add a district", async function() {
            const response = await postRequest("/api/district", {
                ...citizenOptions,
                body: {
                    name: "Kecamatan Akses Citizen",
                    postalCode: "12345",
                    cityId: 1
                }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang mengubah District.
        await t.test("Citizen cannot update a district", async function() {
            const response = await putRequest("/api/district/1", {
                ...citizenOptions,
                body: {
                    name: "Kecamatan Akses Citizen",
                    postalCode: "12345",
                    cityId: 1
                }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang menghapus District.
        await t.test("Citizen cannot delete a district", async function() {
            const response = await deleteRequest(
                "/api/district/1",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });

    } else {
        await t.test("Citizen is blocked from District management", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    // Pengujian pengelolaan District membutuhkan akses Admin.
    if (adminOptions == null) {
        await t.test("Admin validation and District management", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        return;
    }

    // Menguji penambahan District tanpa nama.
    await t.test("POST rejects missing district name", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan District tanpa kode pos.
    await t.test("POST rejects missing postal code", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "Kecamatan Uji",
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan District tanpa City ID.
    await t.test("POST rejects missing city ID", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "Kecamatan Uji",
                postalCode
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan District dengan nama yang hanya berisi spasi.
    await t.test("POST rejects whitespace-only district name", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "   ",
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penolakan nama District yang kurang dari 3 karakter.
    await t.test("POST rejects district name shorter than 3 characters", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "AB",
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama District dengan karakter yang tidak valid.
    await t.test("POST rejects district name with invalid characters", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "Kecamatan-Uji",
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama District yang bukan bertipe String.
    await t.test("POST rejects non-string district name", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: 12345,
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama District yang melebihi 255 karakter.
    await t.test("POST rejects district name longer than 255 characters", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "A".repeat(256),
                postalCode,
                cityId: selectedCityId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan City ID yang tidak terdaftar.
    await t.test("POST rejects non-existent city ID", async function() {
        const response = await postRequest("/api/district", {
            ...adminOptions,
            body: {
                name: "Kecamatan Uji",
                postalCode,
                cityId: NON_EXISTENT_ID
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji pengubahan District yang tidak ditemukan.
    await t.test("PUT returns 404 for non-existent district", async function() {
        const response = await putRequest(
            `/api/district/${NON_EXISTENT_ID}`,
            {
                ...adminOptions,
                body: {
                    name: "Kecamatan Tidak Ditemukan",
                    postalCode,
                    cityId: selectedCityId ?? 1
                }
            }
        );

        assert.equal(response.status, 404);
    });

    // Menguji penghapusan District yang tidak ditemukan.
    await t.test("DELETE returns 404 for non-existent district", async function() {
        const response = await deleteRequest(
            `/api/district/${NON_EXISTENT_ID}`,
            adminOptions
        );

        assert.equal(response.status, 404);
    });

    try {

        // Menguji Admin berhasil menambahkan District.
        await t.test("Admin can add a district", async function(t) {
            if (selectedCityId == null) {
                return t.skip("Belum ada data City untuk membuat District.");
            }

            const response = await postRequest("/api/district", {
                ...adminOptions,
                body: {
                    name: districtName,
                    postalCode,
                    cityId: selectedCityId
                }
            });

            assert.equal(response.status, 201);

            const result = await response.json();

            createdDistrictId = result.data.districtId;

            assert.ok(createdDistrictId != null);

            // Memastikan District yang baru dibuat benar-benar tersimpan.
            const detailResponse = await getRequest(
                `/api/district/${createdDistrictId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(
                String(detail.data.district.id),
                String(createdDistrictId)
            );

            assert.equal(detail.data.district.name, districtName);
            assert.equal(detail.data.district.postalCode, postalCode);

            assert.equal(
                String(detail.data.district.cityId),
                String(selectedCityId)
            );
        });

        // Menguji penolakan update jika City tujuan tidak ditemukan.
        await t.test("PUT rejects non-existent city ID", async function(t) {
            if (createdDistrictId == null) {
                return t.skip("Test tambah District belum berhasil.");
            }

            const response = await putRequest(
                `/api/district/${createdDistrictId}`,
                {
                    ...adminOptions,
                    body: {
                        name: updatedDistrictName,
                        postalCode: updatedPostalCode,
                        cityId: NON_EXISTENT_ID
                    }
                }
            );

            assert.equal(response.status, 400);
        });

        // Menguji Admin berhasil mengubah District.
        await t.test("Admin can update a district", async function(t) {
            if (createdDistrictId == null) {
                return t.skip("Test tambah District belum berhasil.");
            }

            const response = await putRequest(
                `/api/district/${createdDistrictId}`,
                {
                    ...adminOptions,
                    body: {
                        name: updatedDistrictName,
                        postalCode: updatedPostalCode,
                        cityId: selectedCityId
                    }
                }
            );

            assert.equal(response.status, 200);

            // Memastikan perubahan District benar-benar tersimpan.
            const detailResponse = await getRequest(
                `/api/district/${createdDistrictId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(detail.data.district.name, updatedDistrictName);
            assert.equal(detail.data.district.postalCode, updatedPostalCode);

            assert.equal(
                String(detail.data.district.cityId),
                String(selectedCityId)
            );
        });

        // Menguji bahwa DELETE menggunakan District ID dari URL, bukan body.
        await t.test("Admin can delete a district using the URL district ID", async function(t) {
            if (createdDistrictId == null) {
                return t.skip("Test tambah District belum berhasil.");
            }

            const response = await deleteRequest(
                `/api/district/${createdDistrictId}`,
                {
                    ...adminOptions,
                    // ID berbeda untuk memastikan controller membaca ID dari URL.
                    body: { districtId: NON_EXISTENT_ID }
                }
            );

            assert.equal(response.status, 204);

            // Memastikan District yang dihapus sudah tidak ditemukan.
            const detailResponse = await getRequest(
                `/api/district/${createdDistrictId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(detail.data.district, null);

            createdDistrictId = null;
        });

    } finally {

        // Membersihkan District sementara jika proses DELETE belum berhasil.
        if (createdDistrictId != null) {

            const cleanupResponse = await deleteRequest(
                `/api/district/${createdDistrictId}`,
                {
                    ...adminOptions,
                    body: { districtId: createdDistrictId }
                }
            );

            if (cleanupResponse.status !== 204) {
                console.error(
                    "Cleanup District gagal:",
                    cleanupResponse.status
                );
            }
        }
    }

});