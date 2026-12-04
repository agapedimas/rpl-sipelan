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

// Mengubah angka menjadi huruf agar nama City tetap unik
// dan tetap memenuhi validasi karakter nama.
const uniqueSuffix = Date.now()
    .toString()
    .replace(/\d/g, digit => String.fromCharCode(65 + Number(digit)));

const cityName = `Kota Uji ${uniqueSuffix}`;
const updatedCityName = `Kota Revisi ${uniqueSuffix}`;

test("City API", async function(t) {

    let selectedProvinceId = null;
    let createdCityId = null;

    // Menguji pengambilan seluruh data City.
    await t.test("GET all cities", async function() {
        const response = await getRequest("/api/city");

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.cities));

        for (const city of result.data.cities) {
            assert.ok(city.id != null);
            assert.ok(city.provinceId != null);
            assert.equal(typeof city.name, "string");
        }
    });

    // Menguji pengambilan City berdasarkan Province ID.
    await t.test("GET cities by province ID", async function(t) {
        const provinceResponse = await getRequest("/api/province");

        assert.equal(provinceResponse.status, 200);

        const provinceResult = await provinceResponse.json();

        if (provinceResult.data.provinces.length === 0) {
            return t.skip("Belum ada data Province.");
        }

        const selectedProvince = provinceResult.data.provinces[0];
        selectedProvinceId = selectedProvince.id;

        const response = await getRequest(
            `/api/city?provinceId=${selectedProvinceId}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.cities));

        for (const city of result.data.cities) {
            assert.equal(
                String(city.provinceId),
                String(selectedProvinceId)
            );
        }
    });

    // Menguji pencarian City berdasarkan nama.
    await t.test("GET cities by name query", async function(t) {
        const listResponse = await getRequest("/api/city");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.cities.length === 0) {
            return t.skip("Belum ada data City.");
        }

        const selectedCity = listResult.data.cities[0];

        const response = await getRequest(
            `/api/city?query=${encodeURIComponent(selectedCity.name)}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(result.data.cities.some(
            item => String(item.id) === String(selectedCity.id)
        ));
    });

    // Menguji pengambilan detail City berdasarkan ID.
    await t.test("GET city by ID", async function(t) {
        const listResponse = await getRequest("/api/city");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.cities.length === 0) {
            return t.skip("Belum ada data City.");
        }

        const selectedCity = listResult.data.cities[0];

        const response = await getRequest(
            `/api/city/${selectedCity.id}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.equal(
            String(result.data.city.id),
            String(selectedCity.id)
        );

        assert.equal(result.data.city.name, selectedCity.name);
        assert.equal(
            String(result.data.city.provinceId),
            String(selectedCity.provinceId)
        );
    });

    // Menguji apakah penambahan City memerlukan akses Admin.
    await t.test("POST city requires Admin access", async function() {
        const response = await postRequest("/api/city", {
            body: {
                name: "Kota Tanpa Hak",
                provinceId: 1
            }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah perubahan City memerlukan akses Admin.
    await t.test("PUT city requires Admin access", async function() {
        const response = await putRequest("/api/city/1", {
            body: {
                cityId: 1,
                name: "Kota Tanpa Hak",
                provinceId: 1
            }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah penghapusan City memerlukan akses Admin.
    await t.test("DELETE city requires Admin access", async function() {
        const response = await deleteRequest("/api/city/1");

        assert.equal(response.status, 403);
    });

    // Menguji pembatasan akses Citizen terhadap pengelolaan City.
    if (citizenOptions != null) {

        // Menguji apakah Citizen dilarang menambahkan City.
        await t.test("Citizen cannot add a city", async function() {
            const response = await postRequest("/api/city", {
                ...citizenOptions,
                body: {
                    name: "Kota Akses Citizen",
                    provinceId: 1
                }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang mengubah City.
        await t.test("Citizen cannot update a city", async function() {
            const response = await putRequest("/api/city/1", {
                ...citizenOptions,
                body: {
                    cityId: 1,
                    name: "Kota Akses Citizen",
                    provinceId: 1
                }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang menghapus City.
        await t.test("Citizen cannot delete a city", async function() {
            const response = await deleteRequest(
                "/api/city/1",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });

    } else {
        await t.test("Citizen is blocked from City management", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    // Pengujian pengelolaan City membutuhkan akses Admin.
    if (adminOptions == null) {
        await t.test("Admin validation and City management", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        return;
    }

    // Menguji penambahan City tanpa nama.
    await t.test("POST rejects missing city name", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan City tanpa Province ID.
    await t.test("POST rejects missing province ID", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: { name: "Kota Uji" }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan City dengan nama yang hanya berisi spasi.
    await t.test("POST rejects whitespace-only city name", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: "   ",
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penolakan nama City yang kurang dari 3 karakter.
    await t.test("POST rejects city name shorter than 3 characters", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: "AB",
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama City dengan karakter yang tidak valid.
    await t.test("POST rejects city name with invalid characters", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: "Kota-Uji",
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama City yang bukan bertipe String.
    await t.test("POST rejects non-string city name", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: 12345,
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama City yang melebihi 255 karakter.
    await t.test("POST rejects city name longer than 255 characters", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: "A".repeat(256),
                provinceId: selectedProvinceId ?? 1
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan Province ID yang tidak terdaftar.
    await t.test("POST rejects non-existent province ID", async function() {
        const response = await postRequest("/api/city", {
            ...adminOptions,
            body: {
                name: "Kota Uji",
                provinceId: NON_EXISTENT_ID
            }
        });

        assert.equal(response.status, 400);
    });

    // Menguji perubahan City yang tidak ditemukan.
    await t.test("PUT returns 404 for non-existent city", async function(t) {
        if (selectedProvinceId == null) {
            return t.skip("Belum ada data Province untuk pengujian.");
        }

        const response = await putRequest(
            `/api/city/${NON_EXISTENT_ID}`,
            {
                ...adminOptions,
                body: {
                    cityId: NON_EXISTENT_ID,
                    name: "Kota Tidak Ditemukan",
                    provinceId: selectedProvinceId
                }
            }
        );

        assert.equal(response.status, 404);
    });

    // Menguji penghapusan City yang tidak ditemukan.
    await t.test("DELETE returns 404 for non-existent city", async function() {
        const response = await deleteRequest(
            `/api/city/${NON_EXISTENT_ID}`,
            {
                ...adminOptions,
                body: { cityId: NON_EXISTENT_ID }
            }
        );

        assert.equal(response.status, 404);
    });

    try {

        // Menguji Admin berhasil menambahkan City.
        await t.test("Admin can add a city", async function(t) {
            if (selectedProvinceId == null) {
                return t.skip("Belum ada data Province untuk membuat City.");
            }

            const response = await postRequest("/api/city", {
                ...adminOptions,
                body: {
                    name: cityName,
                    provinceId: selectedProvinceId
                }
            });

            assert.equal(response.status, 201);

            const result = await response.json();

            createdCityId = result.data.cityId;

            assert.ok(createdCityId != null);

            // Memastikan City yang baru dibuat benar-benar tersimpan.
            const detailResponse = await getRequest(
                `/api/city/${createdCityId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(
                String(detail.data.city.id),
                String(createdCityId)
            );

            assert.equal(detail.data.city.name, cityName);
        });

        // Menguji Admin berhasil mengubah nama dan Province City.
        await t.test("Admin can update a city", async function(t) {
            if (createdCityId == null) {
                return t.skip("Test tambah City belum berhasil.");
            }

            const response = await putRequest(
                `/api/city/${createdCityId}`,
                {
                    ...adminOptions,
                    body: {
                        cityId: createdCityId,
                        name: updatedCityName,
                        provinceId: selectedProvinceId
                    }
                }
            );

            

            assert.equal(response.status, 200);

            // Memastikan perubahan nama benar-benar tersimpan.
            const detailResponse = await getRequest(
                `/api/city/${createdCityId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(detail.data.city.name, updatedCityName);
        });

        // Menguji bahwa DELETE menggunakan City ID dari URL, bukan body.
        await t.test("Admin can delete a city using the URL city ID", async function(t) {
            if (createdCityId == null) {
                return t.skip("Test tambah City belum berhasil.");
            }

            const response = await deleteRequest(
                `/api/city/${createdCityId}`,
                {
                    ...adminOptions,
                    // ID berbeda untuk memastikan controller membaca ID dari URL.
                    body: { cityId: NON_EXISTENT_ID }
                }
            );

            assert.equal(response.status, 204);

            // Memastikan City yang dihapus sudah tidak ditemukan.
            const detailResponse = await getRequest(
                `/api/city/${createdCityId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(detail.data.city, null);

            createdCityId = null;
        });

    } finally {

        // Membersihkan City sementara jika proses pengujian belum menghapusnya.
        if (createdCityId != null) {

            const cleanupResponse = await deleteRequest(
                `/api/city/${createdCityId}`,
                {
                    ...adminOptions,
                    body: { cityId: createdCityId }
                }
            );

            if (cleanupResponse.status !== 204) {
                console.error(
                    "Cleanup City gagal:",
                    cleanupResponse.status
                );
            }
        }
    }

});