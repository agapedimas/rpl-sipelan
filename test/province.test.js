const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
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

// Mengubah angka menjadi huruf agar nama Province tetap unik
// dan tetap memenuhi validasi karakter nama.
const uniqueSuffix = Date.now()
    .toString()
    .replace(/\d/g, digit => String.fromCharCode(65 + Number(digit)));

const provinceName = `Provinsi Uji ${uniqueSuffix}`;
const updatedProvinceName = `Provinsi Revisi ${uniqueSuffix}`;
const bulkProvinceName = `Provinsi Bulk Uji ${uniqueSuffix}`;

test("Province API", async function(t) {

    let createdProvinceId = null;

    // Menguji pengambilan seluruh data Province.
    await t.test("GET all provinces", async function() {
        const response = await getRequest("/api/province");

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(Array.isArray(result.data.provinces));

        for (const province of result.data.provinces) {
            assert.ok(province.id != null);
            assert.equal(typeof province.name, "string");
        }
    });

    // Menguji pencarian Province berdasarkan nama.
    await t.test("GET provinces by name query", async function(t) {
        const listResponse = await getRequest("/api/province");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.provinces.length === 0) {
            return t.skip("Belum ada data Province.");
        }

        const selectedProvince = listResult.data.provinces[0];

        const response = await getRequest(
            `/api/province?query=${encodeURIComponent(selectedProvince.name)}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.ok(result.data.provinces.some(
            item => String(item.id) === String(selectedProvince.id)
        ));
    });

    // Menguji pengambilan detail Province berdasarkan ID.
    await t.test("GET province by ID", async function(t) {
        const listResponse = await getRequest("/api/province");

        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();

        if (listResult.data.provinces.length === 0) {
            return t.skip("Belum ada data Province.");
        }

        const selectedProvince = listResult.data.provinces[0];

        const response = await getRequest(
            `/api/province/${selectedProvince.id}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();

        assert.equal(
            String(result.data.province.id),
            String(selectedProvince.id)
        );

        assert.equal(
            result.data.province.name,
            selectedProvince.name
        );
    });

    // Menguji apakah penambahan Province memerlukan akses Admin.
    await t.test("POST province requires Admin access", async function() {
        const response = await postRequest("/api/province", {
            body: { name: "Provinsi Tanpa Hak" }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah perubahan Province memerlukan akses Admin.
    await t.test("PATCH province requires Admin access", async function() {
        const response = await patchRequest("/api/province/1", {
            body: {
                provinceId: 1,
                name: "Provinsi Tanpa Hak"
            }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah penghapusan Province memerlukan akses Admin.
    await t.test("DELETE province requires Admin access", async function() {
        const response = await deleteRequest("/api/province/1");

        assert.equal(response.status, 403);
    });

    // Menguji pembatasan akses Citizen terhadap pengelolaan Province.
    if (citizenOptions != null) {

        // Menguji apakah Citizen dilarang menambahkan Province.
        await t.test("Citizen cannot add a province", async function() {
            const response = await postRequest("/api/province", {
                ...citizenOptions,
                body: { name: "Provinsi Akses Citizen" }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang mengubah Province.
        await t.test("Citizen cannot update a province", async function() {
            const response = await patchRequest("/api/province/1", {
                ...citizenOptions,
                body: {
                    provinceId: 1,
                    name: "Provinsi Akses Citizen"
                }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen dilarang menghapus Province.
        await t.test("Citizen cannot delete a province", async function() {
            const response = await deleteRequest(
                "/api/province/1",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });

    } else {
        await t.test("Citizen is blocked from Province management", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    // Pengujian pengelolaan Province membutuhkan akses Admin.
    if (adminOptions == null) {
        await t.test("Admin validation and Province management", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        return;
    }

    // Menguji penambahan Province tanpa nama.
    await t.test("POST rejects missing province name", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: {}
        });

        assert.equal(response.status, 422);
    });

    // Menguji penambahan Province dengan nama yang hanya berisi spasi.
    await t.test("POST rejects whitespace-only province name", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: { name: "   " }
        });

        assert.equal(response.status, 422);
    });

    // Menguji penolakan nama yang kurang dari 3 karakter.
    await t.test("POST rejects province name shorter than 3 characters", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: { name: "AB" }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama dengan karakter yang tidak valid.
    await t.test("POST rejects province name with invalid characters", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: { name: "Provinsi-Uji" }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama yang bukan bertipe String.
    await t.test("POST rejects non-string province name", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: { name: 12345 }
        });

        assert.equal(response.status, 400);
    });

    // Menguji penolakan nama yang melebihi 255 karakter.
    await t.test("POST rejects province name longer than 255 characters", async function() {
        const response = await postRequest("/api/province", {
            ...adminOptions,
            body: { name: "A".repeat(256) }
        });

        assert.equal(response.status, 400);
    });

    try {

        // Menguji Admin berhasil menambahkan Province.
        await t.test("Admin can add a province", async function() {
            const response = await postRequest("/api/province", {
                ...adminOptions,
                body: { name: provinceName }
            });

            assert.equal(response.status, 201);

            const result = await response.json();

            createdProvinceId = result.data.provinceId;

            assert.ok(createdProvinceId != null);

            // Memastikan Province yang baru dibuat benar-benar tersimpan.
            const detailResponse = await getRequest(
                `/api/province/${createdProvinceId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(
                String(detail.data.province.id),
                String(createdProvinceId)
            );

            assert.equal(
                detail.data.province.name,
                provinceName
            );
        });

        // Menguji penolakan penambahan Province dengan nama duplikat.
        await t.test("POST rejects duplicate province name", async function(t) {
            if (createdProvinceId == null) {
                return t.skip("Test tambah Province belum berhasil.");
            }

            const response = await postRequest("/api/province", {
                ...adminOptions,
                body: { name: provinceName }
            });

            assert.equal(response.status, 409);
        });

        // Menguji Admin berhasil mengubah nama Province.
        await t.test("Admin can update a province", async function(t) {

            if (createdProvinceId == null) {
                return t.skip("Test tambah Province belum berhasil.");
            }

            const response = await patchRequest(
                `/api/province/${createdProvinceId}`,
                {
                    ...adminOptions,

                    // Controller saat ini membaca provinceId dari body.
                    body: {
                        name: updatedProvinceName
                    }
                }
            );

            assert.equal(response.status, 200);

            // Memastikan nama Province benar-benar berubah.
            const detailResponse = await getRequest(
                `/api/province/${createdProvinceId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(
                detail.data.province.name,
                updatedProvinceName
            );
        });

        // Menguji Admin berhasil menghapus Province.
        await t.test("Admin can delete a province", async function(t) {

            if (createdProvinceId == null) {
                return t.skip("Test tambah Province belum berhasil.");
            }

            const response = await deleteRequest(
                `/api/province/${createdProvinceId}`,
                adminOptions
            );

            assert.equal(response.status, 200);

            // Menandai bahwa data sementara sudah berhasil dihapus.
            createdProvinceId = null;
        });

        // Menguji Bulk Import Province dan penggunaan kembali data duplikat.
        await t.test("Admin can bulk add and reuse an existing province", async function() {
            let bulkProvinceId = null;

            try {
                const response = await postRequest("/api/province/bulk", {
                    ...adminOptions,
                    body: { name: bulkProvinceName }
                });

                assert.equal(response.status, 201);

                const result = await response.json();
                bulkProvinceId = result.data.provinceId;

                assert.ok(bulkProvinceId != null);

                // Memastikan Province baru berhasil disimpan.
                const detailResponse = await getRequest(
                    `/api/province/${bulkProvinceId}`
                );

                assert.equal(detailResponse.status, 200);

                const detail = await detailResponse.json();

                assert.equal(detail.data.province.name, bulkProvinceName);

                // Menguji pengembalian ID ketika Province sudah ada.
                const duplicateResponse = await postRequest("/api/province/bulk", {
                    ...adminOptions,
                    body: { name: bulkProvinceName }
                });

                assert.equal(duplicateResponse.status, 202);

                const duplicateResult = await duplicateResponse.json();

                assert.equal(
                    String(duplicateResult.data.provinceId),
                    String(bulkProvinceId)
                );

            } finally {
                // Membersihkan Province sementara.
                if (bulkProvinceId != null) {
                    const cleanupResponse = await deleteRequest(
                        `/api/province/${bulkProvinceId}`,
                        adminOptions
                    );

                    assert.equal(cleanupResponse.status, 200);
                }
            }
        });

    } finally {

        // Membersihkan Province sementara jika proses DELETE belum berhasil.
        if (createdProvinceId != null) {

            const cleanupResponse = await deleteRequest(
                `/api/province/${createdProvinceId}`,
                adminOptions
            );

            if (cleanupResponse.status !== 200) {
                console.error(
                    "Cleanup Province gagal:",
                    cleanupResponse.status
                );
            }
        }
    }

});