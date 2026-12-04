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

const adminOptions = adminCookie ? { headers: { cookie: adminCookie } } : null;

const citizenOptions = citizenCookie
    ? { headers: { cookie: citizenCookie } }
    : null;

// INT UNSIGNED maks
const NON_EXISTENT_ID = 4294967295;

test("DisasterType API", async function(t) {
    let createdDisasterTypeId = null;

    // Menguji apakah sistem dapat mengambil seluruh data Disaster Type.
    // Memastikan respons berhasil dan setiap data memiliki ID, nama,
    // serta status aktif yang sesuai dengan tipe datanya.
    await t.test("GET all disaster types", async function() {
        const response = await getRequest("/api/disaster-type");
        assert.equal(response.status, 200);

        const result = await response.json();
        assert.ok(Array.isArray(result.data.disasterTypes));

        for (const item of result.data.disasterTypes) {
            assert.ok(item.id != null);
            assert.equal(typeof item.name, "string");
            assert.equal(typeof item.isActive, "boolean");
        }
    });

    // Menguji apakah sistem hanya menampilkan Disaster Type yang aktif.
    // Memastikan seluruh data yang dikembalikan memiliki isActive bernilai true.
    await t.test("GET active disaster types", async function(t) {
        const response = await getRequest("/api/disaster-type/active");
        assert.equal(response.status, 200);

        const result = await response.json();
        assert.ok(Array.isArray(result.data.disasterTypes));

        if (result.data.disasterTypes.length === 0) {
            return t.skip("Belum ada tipe bencana aktif.");
        }

        assert.ok(result.data.disasterTypes.every(
            item => item.isActive === true
        ));
    });

    // Menguji pengambilan detail Disaster Type berdasarkan ID.
    // Memastikan data yang dikembalikan sesuai dengan jenis bencana yang dipilih.
    await t.test("GET disaster type by ID", async function(t) {
        const listResponse = await getRequest("/api/disaster-type");
        assert.equal(listResponse.status, 200);

        const listResult = await listResponse.json();
        const items = listResult.data.disasterTypes;

        if (items.length === 0) {
            return t.skip("Belum ada data tipe bencana.");
        }

        const selected = items[0];

        const response = await getRequest(
            `/api/disaster-type/${selected.id}`
        );

        assert.equal(response.status, 200);

        const result = await response.json();
        assert.equal(
            String(result.data.disasterType.id),
            String(selected.id)
        );
        assert.equal(result.data.disasterType.name, selected.name);
    });

    // Menguji apakah pengguna tanpa autentikasi Admin ditolak
    // ketika mencoba menambahkan jenis bencana.
    await t.test("POST requires Admin access", async function() {
        const response = await postRequest("/api/disaster-type", {
            body: { name: "Tanpa Hak Admin" }
        });

        assert.equal(response.status, 403);
    });

    // Menguji apakah pengguna tanpa autentikasi Admin ditolak
    // ketika mencoba menonaktifkan jenis bencana.
    await t.test("PATCH deactivate requires Admin access", async function() {
        const response = await patchRequest(
            "/api/disaster-type/1",
            {
                body: { isActive: false }
            }
        );

        assert.equal(response.status, 403);
    });

    // Menguji apakah pengguna tanpa autentikasi Admin ditolak
    // ketika mencoba menghapus jenis bencana.
    await t.test("DELETE requires Admin access", async function() {
        const response = await deleteRequest(
            "/api/disaster-type/1"
        );

        assert.equal(response.status, 403);
    });

    // Menguji apakah Citizen tidak memiliki izin untuk menambahkan
    // jenis bencana dan sistem mengembalikan respons Forbidden.
    if (citizenOptions != null) {
        await t.test("Citizen cannot add a disaster type", async function() {
            const response = await postRequest("/api/disaster-type", {
                ...citizenOptions,
                body: { name: "Akses Citizen Ditolak" }
            });

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen tidak memiliki izin untuk menonaktifkan
        // jenis bencana yang tersedia di dalam sistem.
        await t.test("Citizen cannot deactivate a disaster type", async function() {
            const response = await patchRequest(
                "/api/disaster-type/1",
                {
                    ...citizenOptions,
                    body: { isActive: false }
                }
            );

            assert.equal(response.status, 403);
        });

        // Menguji apakah Citizen tidak memiliki izin untuk menghapus
        // data jenis bencana dari sistem.
        await t.test("Citizen cannot delete a disaster type", async function() {
            const response = await deleteRequest(
                "/api/disaster-type/1",
                citizenOptions
            );

            assert.equal(response.status, 403);
        });
    }
    else {
        await t.test("Citizen is blocked from DisasterType management", {
            skip: "TEST_CITIZEN_COOKIE belum diisi."
        }, async function() {});
    }

    if (adminOptions == null) {
        await t.test("Admin input validation and management operations", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        return;
    }

    // Pengujian validasi input dijalankan menggunakan sesi Admin yang valid.
    await t.test("POST rejects missing disaster type name", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: {}
        });

        assert.equal(response.status, 422);
    });

    await t.test("POST rejects whitespace-only disaster type name", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: { name: "   " }
        });

        assert.equal(response.status, 422);
    });

    await t.test("POST rejects disaster type name shorter than 3 characters", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: { name: "AB" }
        });

        assert.equal(response.status, 400);
    });

    await t.test("POST rejects disaster type name with invalid characters", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: { name: "Bencana-Testing" }
        });

        assert.equal(response.status, 400);
    });

    await t.test("POST rejects non-string disaster type name", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: { name: 12345 }
        });

        assert.equal(response.status, 400);
    });

    await t.test("POST rejects disaster type name longer than 128 characters", async function() {
        const response = await postRequest("/api/disaster-type", {
            ...adminOptions,
            body: { name: "A".repeat(129) }
        });

        assert.equal(response.status, 400);
    });

    await t.test("PATCH deactivate returns 404 for unknown disaster type", async function() {
        const response = await patchRequest(
            `/api/disaster-type/${NON_EXISTENT_ID}`,
            {
                ...adminOptions,
                body: { isActive: false }
            }
        );

        assert.equal(response.status, 404);
    });

    await t.test("DELETE returns 404 for unknown disaster type", async function() {
        const response = await deleteRequest(
            `/api/disaster-type/${NON_EXISTENT_ID}`,
            adminOptions
        );

        assert.equal(response.status, 404);
    });

    try {
        await t.test("Admin can add a disaster type", async function() {
            const name = "Bencana Testing Otomatis";

            const response = await postRequest("/api/disaster-type", {
                ...adminOptions,
                body: { name }
            });

            assert.equal(response.status, 201);

            const result = await response.json();
            createdDisasterTypeId = result.data.disasterTypeId;

            assert.ok(createdDisasterTypeId);

            const detailResponse = await getRequest(
                `/api/disaster-type/${createdDisasterTypeId}`
            );

            assert.equal(detailResponse.status, 200);

            const detail = await detailResponse.json();

            assert.equal(detail.data.disasterType.name, name);
            assert.equal(detail.data.disasterType.isActive, true);
        });

        await t.test("Admin can deactivate a disaster type", async function(t) {
            if (createdDisasterTypeId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await patchRequest(
                `/api/disaster-type/${createdDisasterTypeId}`, 
                {
                ...adminOptions,  body: { isActive: false }
                }
            );

            assert.equal(response.status, 200);

            const detailResponse = await getRequest(
                `/api/disaster-type/${createdDisasterTypeId}`
            );

            assert.equal(detailResponse.status, 200);
            const detail = await detailResponse.json();
            assert.equal(detail.data.disasterType.isActive, false);

            const activeResponse = await getRequest(
                "/api/disaster-type/active"
            );
            assert.equal(activeResponse.status, 200);

            const activeResult = await activeResponse.json();
            assert.ok(activeResult.data.disasterTypes.every(
                item => String(item.id) !== String(createdDisasterTypeId)
            ));
        });

        await t.test("Admin can delete a disaster type", async function(t) {
            if (createdDisasterTypeId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await deleteRequest(
                `/api/disaster-type/${createdDisasterTypeId}`,
                adminOptions
            );

            assert.equal(response.status, 204);

            const detailResponse = await getRequest(
                `/api/disaster-type/${createdDisasterTypeId}`
            );

            assert.equal(detailResponse.status, 200);
            const detail = await detailResponse.json();
            assert.equal(detail.data.disasterType, null);

            createdDisasterTypeId = null;
        });
    }
    finally {
        if (createdDisasterTypeId != null) {
            try {
                await deleteRequest(
                    `/api/disaster-type/${createdDisasterTypeId}`,
                    adminOptions
                );
            }
            catch (error) {
                console.error("Cleanup DisasterType gagal:", error.message);
            }
        }
    }
});
