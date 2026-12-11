const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
    deleteRequest
} = require("./main.test");

const ALLOWED_TYPES = ["string", "number", "boolean"];
const NON_EXISTENT_ID = 4294967295;

const adminCookie = process.env.TEST_ADMIN_COOKIE;
const citizenCookie = process.env.TEST_CITIZEN_COOKIE;
const officerCookie = process.env.TEST_OFFICER_COOKIE;
const volunteerCookie = process.env.TEST_VOLUNTEER_COOKIE;

const adminOptions = adminCookie ? { headers: { cookie: adminCookie } } : null;

const NON_ADMIN_ROLES = [
    { role: "Citizen", options: citizenCookie ? { headers: { cookie: citizenCookie } } : null, envKey: "TEST_CITIZEN_COOKIE" },
    { role: "Officer", options: officerCookie ? { headers: { cookie: officerCookie } } : null, envKey: "TEST_OFFICER_COOKIE" },
    { role: "Volunteer", options: volunteerCookie ? { headers: { cookie: volunteerCookie } } : null, envKey: "TEST_VOLUNTEER_COOKIE" }
];

function extractLogCategoriesArray(payload) {
    return payload?.data?.logCategories ?? payload?.logCategories ?? [];
}

function extractLogCategoryObject(payload) {
    return payload?.data?.logCategory ?? payload?.logCategory ?? payload?.data ?? payload;
}

test("Log Category Management API", async function(t) {
    await t.test("GET log categories (list, by ID, and 404) are publicly accessible", async function() {
        const listResponse = await getRequest("/api/log-category");
        assert.equal(listResponse.status, 200);

        const categories = extractLogCategoriesArray(await listResponse.json());
        assert.ok(Array.isArray(categories));

        for (const category of categories) {
            assert.ok(category.id != null);
            assert.equal(typeof category.name, "string");
            assert.ok(ALLOWED_TYPES.includes(category.type));
            assert.ok(category.unit == null || typeof category.unit === "string");
        }

        const notFoundResponse = await getRequest(`/api/log-category/${NON_EXISTENT_ID}`);
        assert.equal(notFoundResponse.status, 404);

        if (categories.length > 0) {
            const target = categories[0];
            const singleResponse = await getRequest(`/api/log-category/${target.id}`);
            assert.equal(singleResponse.status, 200);

            const single = extractLogCategoryObject(await singleResponse.json());
            assert.equal(single.id, target.id);
            assert.equal(single.name, target.name);
        }
    });

    await t.test("Unauthenticated users cannot access admin endpoints and page", async function() {
        const unauthPost = await postRequest("/api/log-category", {
            body: { name: "Kategori Tanpa Sesi", type: "number", unit: "kg" }
        });
        assert.equal(unauthPost.status, 403);

        const unauthPatch = await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
            body: { name: "Update Tanpa Sesi" }
        });
        assert.equal(unauthPatch.status, 403);

        const unauthDelete = await deleteRequest(`/api/log-category/${NON_EXISTENT_ID}`);
        assert.equal(unauthDelete.status, 403);

        const unauthPage = await getRequest("/admin/log-categories", { redirect: "manual" });
        assert.equal(unauthPage.status, 302);
    });

    for (const { role, options, envKey } of NON_ADMIN_ROLES) {
        if (options == null) {
            await t.test(`${role} cannot access admin log category endpoints`, {
                skip: `${envKey} belum diisi.`
            }, async function() {});
            continue;
        }

        await t.test(`${role} cannot access admin log category endpoints`, async function() {
            const postRes = await postRequest("/api/log-category", {
                ...options,
                body: { name: `Kategori ${role}`, type: "number", unit: "kg" }
            });
            assert.equal(postRes.status, 403);

            const patchRes = await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                ...options,
                body: { name: `Update ${role}` }
            });
            assert.equal(patchRes.status, 403);

            const deleteRes = await deleteRequest(`/api/log-category/${NON_EXISTENT_ID}`, options);
            assert.equal(deleteRes.status, 403);

            const pageRes = await getRequest("/admin/log-categories", {
                ...options,
                redirect: "manual"
            });
            assert.equal(pageRes.status, 403);
        });
    }

    if (adminOptions == null) {
        await t.test("Admin log category operations", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});
        return;
    }

    await t.test("POST log-category rejects invalid name, type, and unit", async function() {
        const invalidPayloads = [
            { name: "   ", type: "number", unit: "kg" },
            { name: "A".repeat(129), type: "number", unit: "kg" },
            { name: "Kategori Tipe Salah", type: "invalid_type", unit: "kg" },
            { name: "Kategori Unit Bukan String", type: "number", unit: 123 },
            { name: "Kategori Unit Terlalu Panjang", type: "number", unit: "u".repeat(65) }
        ];

        for (const body of invalidPayloads) {
            const response = await postRequest("/api/log-category", {
                ...adminOptions,
                body
            });
            assert.equal(response.status, 400);
        }
    });

    await t.test("PATCH and DELETE validate payload and return 404 for non-existent ID", async function() {
        const emptyPatch = await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
            ...adminOptions,
            body: {}
        });
        assert.equal(emptyPatch.status, 400);

        const invalidPatch = await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
            ...adminOptions,
            body: { type: "invalid_type" }
        });
        assert.equal(invalidPatch.status, 400);

        const notFoundPatch = await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
            ...adminOptions,
            body: { name: "Kategori Tidak Ada" }
        });
        assert.equal(notFoundPatch.status, 404);

        const notFoundDelete = await deleteRequest(
            `/api/log-category/${NON_EXISTENT_ID}`,
            adminOptions
        );
        assert.equal(notFoundDelete.status, 404);
    });

    await t.test("Admin can create, partially/fully update, and delete a log category", async function() {
        let createdId = null;

        try {
            const suffix = Date.now();
            const rawName = `  Kategori Uji ${suffix}  `;

            // Create
            const createRes = await postRequest("/api/log-category", {
                ...adminOptions,
                body: { name: rawName, type: "boolean", unit: null }
            });
            const createBody = await createRes.json();
            assert.equal(createRes.status, 201, createBody.message);

            createdId = createBody.data?.logCategoryId;
            assert.ok(createdId != null);

            const getRes = await getRequest(`/api/log-category/${createdId}`);
            const created = extractLogCategoryObject(await getRes.json());
            assert.equal(created.name, rawName.trim());
            assert.equal(created.type, "boolean");
            assert.equal(created.unit, null);

            // Partial Update
            const partialName = `Kategori Parsial ${suffix}`;
            const partialRes = await patchRequest(`/api/log-category/${createdId}`, {
                ...adminOptions,
                body: { name: partialName, type: null, unit: null }
            });
            assert.equal(partialRes.status, 200);

            const afterPartial = extractLogCategoryObject(
                await (await getRequest(`/api/log-category/${createdId}`)).json()
            );
            assert.equal(afterPartial.name, partialName);
            assert.equal(afterPartial.type, "boolean");
            assert.equal(afterPartial.unit, null);

            // Full Update
            const updatedName = `Kategori Revisi ${suffix}`;
            const fullRes = await patchRequest(`/api/log-category/${createdId}`, {
                ...adminOptions,
                body: { name: updatedName, type: "number", unit: "kg" }
            });
            assert.equal(fullRes.status, 200);

            const afterFull = extractLogCategoryObject(
                await (await getRequest(`/api/log-category/${createdId}`)).json()
            );
            assert.equal(afterFull.name, updatedName);
            assert.equal(afterFull.type, "number");
            assert.equal(afterFull.unit, "kg");

            // Delete
            const deleteRes = await deleteRequest(`/api/log-category/${createdId}`, adminOptions);
            assert.equal(deleteRes.status, 200);

            const deletedId = createdId;
            createdId = null;

            const verifyRes = await getRequest(`/api/log-category/${deletedId}`);
            assert.equal(verifyRes.status, 404);
        } finally {
            if (createdId != null) {
                await deleteRequest(`/api/log-category/${createdId}`, adminOptions);
            }
        }
    });
});