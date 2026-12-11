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
    return payload?.data?.logCategories ?? [];
}

function extractLogCategoryObject(payload) {
    return payload?.data?.logCategory ?? null;
}

test("Log Category Management API", async function(t) {
    await t.test("GET log categories (list, query filter, by ID, and 404) are publicly accessible", async function() {
        const listResponse = await getRequest("/api/log-category");
        assert.equal(listResponse.status, 200);

        const categories = extractLogCategoriesArray(await listResponse.json());
        assert.ok(Array.isArray(categories));

        for (const category of categories) {
            assert.ok(category.id != null);
            assert.equal(typeof category.name, "string");
            assert.ok(ALLOWED_TYPES.includes(category.type));
            assert.ok(category.unit == null || typeof category.unit === "string");
            assert.ok(category.isSummarized != null);
        }

        assert.equal((await getRequest(`/api/log-category/${NON_EXISTENT_ID}`)).status, 404);

        if (categories.length > 0) {
            const target = categories[0];
            const singleResponse = await getRequest(`/api/log-category/${target.id}`);
            assert.equal(singleResponse.status, 200);

            const single = extractLogCategoryObject(await singleResponse.json());
            assert.equal(single.id, target.id);
            assert.equal(single.name, target.name);

            const searchResponse = await getRequest(`/api/log-category?query=${encodeURIComponent(target.name)}`);
            assert.equal(searchResponse.status, 200);

            const searchedCategories = extractLogCategoriesArray(await searchResponse.json());
            assert.ok(searchedCategories.some(item => item.id === target.id));
        }
    });

    await t.test("Unauthenticated users cannot access admin endpoints and page", async function() {
        assert.equal(
            (await postRequest("/api/log-category", {
                body: { name: "Kategori Tanpa Sesi", type: "number", isSummarized: true }
            })).status,
            403
        );
        assert.equal(
            (await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                body: { name: "Update Tanpa Sesi" }
            })).status,
            403
        );
        assert.equal((await deleteRequest(`/api/log-category/${NON_EXISTENT_ID}`)).status, 403);
        assert.equal((await getRequest("/admin/log-categories", { redirect: "manual" })).status, 302);
    });

    for (const { role, options, envKey } of NON_ADMIN_ROLES) {
        if (options == null) {
            await t.test(`${role} cannot access admin log category endpoints`, {
                skip: `${envKey} belum diisi.`
            }, async function() {});
            continue;
        }

        await t.test(`${role} cannot access admin log category endpoints`, async function() {
            assert.equal(
                (await postRequest("/api/log-category", {
                    ...options,
                    body: { name: `Kategori ${role}`, type: "number", isSummarized: true }
                })).status,
                403
            );
            assert.equal(
                (await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                    ...options,
                    body: { name: `Update ${role}` }
                })).status,
                403
            );
            assert.equal((await deleteRequest(`/api/log-category/${NON_EXISTENT_ID}`, options)).status, 403);
            assert.equal(
                (await getRequest("/admin/log-categories", { ...options, redirect: "manual" })).status,
                403
            );
        });
    }

    if (adminOptions == null) {
        await t.test("Admin log category operations", {
            skip: "TEST_ADMIN_COOKIE belum diisi."
        }, async function() {});
        return;
    }

    await t.test("POST log-category rejects missing fields and invalid name, type, or isSummarized", async function() {
        const missingFieldPayloads = [
            {},
            { name: "   ", type: "number", isSummarized: true },
            { name: "Tanpa IsSummarized", type: "number" }
        ];

        for (const body of missingFieldPayloads) {
            const response = await postRequest("/api/log-category", { ...adminOptions, body });
            assert.equal(response.status, 422);
        }

        const invalidValuePayloads = [
            { name: "A".repeat(129), type: "number", isSummarized: true },
            { name: "Kategori Tipe Salah", type: "invalid_type", isSummarized: true },
            { name: "Kategori IsSummarized Salah", type: "number", isSummarized: "bukan-boolean" }
        ];

        for (const body of invalidValuePayloads) {
            const response = await postRequest("/api/log-category", { ...adminOptions, body });
            assert.equal(response.status, 400);
        }
    });

    await t.test("PATCH and DELETE validate payload and return 400 for non-existent ID", async function() {
        assert.equal(
            (await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                ...adminOptions,
                body: { type: "invalid_type" }
            })).status,
            400
        );
        assert.equal(
            (await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                ...adminOptions,
                body: { isSummarized: "bukan-boolean" }
            })).status,
            400
        );
        assert.equal(
            (await patchRequest(`/api/log-category/${NON_EXISTENT_ID}`, {
                ...adminOptions,
                body: { name: "Kategori Tidak Ada" }
            })).status,
            400
        );
        assert.equal((await deleteRequest(`/api/log-category/${NON_EXISTENT_ID}`, adminOptions)).status, 400);
    });

    await t.test("Admin can create, partially/fully update, and delete a log category", async function() {
        let createdId = null;

        try {
            const suffix = Date.now();
            const rawName = `  Kategori Uji ${suffix}  `;

            // Create
            const createRes = await postRequest("/api/log-category", {
                ...adminOptions,
                body: { name: rawName, type: "boolean", unit: null, isSummarized: false }
            });
            const createBody = await createRes.json();
            assert.equal(createRes.status, 201, createBody.message);

            createdId = createBody.data?.logCategoryId;
            assert.ok(createdId != null);

            const created = extractLogCategoryObject(
                await (await getRequest(`/api/log-category/${createdId}`)).json()
            );
            assert.equal(created.name, rawName.trim());
            assert.equal(created.type, "boolean");
            assert.equal(created.unit, null);
            assert.equal(Boolean(created.isSummarized), false);

            // Partial Update
            const partialName = `Kategori Parsial ${suffix}`;
            assert.equal(
                (await patchRequest(`/api/log-category/${createdId}`, {
                    ...adminOptions,
                    body: { name: partialName, type: null, unit: null, isSummarized: null }
                })).status,
                200
            );

            const afterPartial = extractLogCategoryObject(
                await (await getRequest(`/api/log-category/${createdId}`)).json()
            );
            assert.equal(afterPartial.name, partialName);
            assert.equal(afterPartial.type, "boolean");
            assert.equal(afterPartial.unit, null);
            assert.equal(Boolean(afterPartial.isSummarized), false);

            // Full Update
            const updatedName = `Kategori Revisi ${suffix}`;
            assert.equal(
                (await patchRequest(`/api/log-category/${createdId}`, {
                    ...adminOptions,
                    body: { name: updatedName, type: "number", unit: "kg", isSummarized: true }
                })).status,
                200
            );

            const afterFull = extractLogCategoryObject(
                await (await getRequest(`/api/log-category/${createdId}`)).json()
            );
            assert.equal(afterFull.name, updatedName);
            assert.equal(afterFull.type, "number");
            assert.equal(afterFull.unit, "kg");
            assert.equal(Boolean(afterFull.isSummarized), true);

            // Delete
            assert.equal((await deleteRequest(`/api/log-category/${createdId}`, adminOptions)).status, 200);

            const deletedId = createdId;
            createdId = null;

            assert.equal((await getRequest(`/api/log-category/${deletedId}`)).status, 404);
        } finally {
            if (createdId != null) {
                await deleteRequest(`/api/log-category/${createdId}`, adminOptions);
            }
        }
    });
});