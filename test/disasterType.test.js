
const {
    test,
    assert,
    getRequest,
    postRequest,
    putRequest,
    deleteRequest
} = require("./main.test");

const adminCookie = process.env.TEST_ADMIN_COOKIE;
const adminOptions = adminCookie
    ? { headers: { cookie: adminCookie } }
    : null;

test("DisasterType API", async function(t) {
    let createdDisasterTypeId = null;

    await t.test("GET all disaster types", async function() {
        const response = await getRequest("/api/disaster-type");
        assert.equal(response.status, 200);

        const result = await response.json();
        assert.ok(Array.isArray(result.data.disasterTypes));
    });

    await t.test("GET active disaster types", async function(t) {
        const response = await getRequest("/api/disaster-type/active");
        assert.equal(response.status, 200);

        const result = await response.json();
        assert.ok(Array.isArray(result.data.disasterTypes));

        if (result.data.disasterTypes.length === 0) {
            return t.skip("Belum ada tipe bencana aktif.");
        }

        assert.ok(result.data.disasterTypes.every(
            item => Boolean(item.isActive)
        ));
    });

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
    });

    await t.test("POST requires Admin access", async function() {
        const response = await postRequest("/api/disaster-type", {
            body: { name: "Tanpa Hak Admin" }
        });

        assert.equal(response.status, 403);
    });

    await t.test("PUT deactivate requires Admin access", async function() {
        const response = await putRequest(
            "/api/disaster-type/1/deactivate"
        );

        assert.equal(response.status, 403);
    });

    await t.test("DELETE requires Admin access", async function() {
        const response = await deleteRequest(
            "/api/disaster-type/1"
        );

        assert.equal(response.status, 403);
    });

    if (adminOptions == null) {
        await t.test("Admin can add a disaster type", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});

        await t.test("Admin can deactivate a disaster type", {
            skip: "Memerlukan sesi Admin."
        }, async function() {});

        await t.test("Admin can delete a disaster type", {
            skip: "Memerlukan sesi Admin."
        }, async function() {});

        return;
    }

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
            assert.equal(
                Boolean(detail.data.disasterType.isActive),
                true
            );
        });

        await t.test("Admin can deactivate a disaster type", async function(t) {
            if (createdDisasterTypeId == null) {
                return t.skip("Test tambah belum berhasil.");
            }

            const response = await putRequest(
                `/api/disaster-type/${createdDisasterTypeId}/deactivate`,
                adminOptions
            );

            assert.equal(response.status, 200);

            const detailResponse = await getRequest(
                `/api/disaster-type/${createdDisasterTypeId}`
            );

            const detail = await detailResponse.json();

            assert.equal(
                Boolean(detail.data.disasterType.isActive),
                false
            );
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
                console.error("Cleanup gagal:", error.message);
            }
        }
    }
});
