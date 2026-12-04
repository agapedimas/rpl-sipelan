const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
    deleteRequest
} = require("./main.test");

const ALLOWED_TYPES = ["string", "number", "boolean"];

const adminCookie = process.env.TEST_ADMIN_COOKIE;

const adminOptions = adminCookie
    ? { headers: { cookie: adminCookie } }
    : null;

function extractLogCategoriesArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.logCategories)) return payload.logCategories;
    if (Array.isArray(payload?.data?.logCategories)) return payload.data.logCategories;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
}

function extractLogCategoryObject(payload) {
    return payload?.logCategory ?? payload?.data?.logCategory ?? payload?.data ?? payload;
}

async function createTestLogCategory(name, type, unit) {
    const response = await postRequest("/api/log-category", {
        ...adminOptions,
        body: { name, type, unit }
    });

    assert.equal(response.status, 201);

    const body = await response.json();
    const id = body.data?.logCategoryId;

    assert.ok(id);

    return id;
}

async function cleanupTestLogCategory(id) {
    if (id != null) {
        await deleteRequest(
            `/api/log-category/${id}`,
            adminOptions
        );
    }
}

test("public users can view all log categories", async function () {
    const response = await getRequest("/api/log-category");
    assert.equal(response.status, 200);

    const body = await response.json();
    const categories = extractLogCategoriesArray(body);
    assert.ok(Array.isArray(categories));

    for (const category of categories) {
        assert.ok(category.id != null);
        assert.equal(typeof category.name, "string");
        assert.ok(ALLOWED_TYPES.includes(category.type));

        assert.ok(
            category.unit == null ||
            typeof category.unit === "string"
        );
    }
});

test("public users can view an existing log category by id and get 404 for non-existent id", async function () {
    const notFoundResponse = await getRequest("/api/log-category/999999999");
    assert.equal(notFoundResponse.status, 404);
    const notFoundBody = await notFoundResponse.json();
    assert.equal(notFoundBody.message, "Log category not found.");

    const listResponse = await getRequest("/api/log-category");
    assert.equal(listResponse.status, 200);
    const categories = extractLogCategoriesArray(await listResponse.json());

    if (categories.length > 0) {
        const target = categories[0];
        const singleResponse = await getRequest(`/api/log-category/${target.id}`);
        assert.equal(singleResponse.status, 200);

        const singleCategory = extractLogCategoryObject(await singleResponse.json());
        assert.equal(singleCategory.id, target.id);
        assert.equal(singleCategory.name, target.name);
        assert.equal(singleCategory.type, target.type);
    }
});

test("mutating endpoints and admin page reject unauthenticated requests", async function () {
    const createResponse = await postRequest("/api/log-category", {
        body: {
            name: "Unauthorized Category",
            type: "number",
            unit: "unit"
        }
    });
    assert.ok([401, 403].includes(createResponse.status));

    const updateResponse = await patchRequest("/api/log-category/1", {
        body: {
            name: "Updated Name",
            type: "string",
            unit: null
        }
    });
    assert.ok([401, 403].includes(updateResponse.status));

    const deleteResponse = await deleteRequest("/api/log-category/1");
    assert.ok([401, 403].includes(deleteResponse.status));

    const pageResponse = await getRequest("/admin/log-categories", {
        redirect: "manual"
    });
    assert.ok([302, 401, 403].includes(pageResponse.status));
});

test("creating a log category rejects invalid type", async function (t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    const response = await postRequest("/api/log-category", {
        ...adminOptions,
        body: {
            name: "Invalid Type Category",
            type: "invalid_type",
            unit: "kg"
        }
    });

    assert.equal(response.status, 400);

    const result = await response.json();

    assert.match(result.message, /Invalid log category type/);
});

test("admin can create, update, retrieve, and delete a log category", async function (t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    const uniqueSuffix = Date.now();
    const initialName = `Test Category ${uniqueSuffix}`;

    let createdId = null;
    let deletedId = null;

    try {
        // 1. Create
        const createResponse = await postRequest("/api/log-category", {
            ...adminOptions,
            body: {
                name: initialName,
                type: "number",
                unit: "kg"
            }
        });

        assert.equal(createResponse.status, 201);

        const createdBody = await createResponse.json();
        createdId = createdBody.data?.logCategoryId;

        assert.ok(createdId);

        // 2. Retrieve created item
        const getCreatedResponse = await getRequest(
            `/api/log-category/${createdId}`
        );

        assert.equal(getCreatedResponse.status, 200);

        const createdCategory = extractLogCategoryObject(
            await getCreatedResponse.json()
        );

        assert.equal(createdCategory.id, createdId);
        assert.equal(createdCategory.name, initialName);
        assert.equal(createdCategory.type, "number");
        assert.equal(createdCategory.unit, "kg");

        // 3. Verify created item appears in public list
        const listResponse = await getRequest("/api/log-category");

        assert.equal(listResponse.status, 200);

        const categories = extractLogCategoriesArray(
            await listResponse.json()
        );

        assert.ok(
            categories.some(category => category.id === createdId)
        );

        // 4. Reject invalid type on PATCH
        const invalidPatchResponse = await patchRequest(
            `/api/log-category/${createdId}`,
            {
                ...adminOptions,
                body: {
                    name: initialName,
                    type: "unsupported",
                    unit: "kg"
                }
            }
        );

        assert.equal(invalidPatchResponse.status, 400);

        // 5. Update information
        const updatedName = `Updated Category ${uniqueSuffix}`;

        const patchResponse = await patchRequest(
            `/api/log-category/${createdId}`,
            {
                ...adminOptions,
                body: {
                    name: updatedName,
                    type: "string",
                    unit: "pcs"
                }
            }
        );

        assert.equal(patchResponse.status, 200);

        // 6. Verify updated information
        const getUpdatedResponse = await getRequest(
            `/api/log-category/${createdId}`
        );

        assert.equal(getUpdatedResponse.status, 200);

        const updatedCategory = extractLogCategoryObject(
            await getUpdatedResponse.json()
        );

        assert.equal(updatedCategory.name, updatedName);
        assert.equal(updatedCategory.type, "string");
        assert.equal(updatedCategory.unit, "pcs");

        // 7. Delete
        const deleteResponse = await deleteRequest(
            `/api/log-category/${createdId}`,
            adminOptions
        );

        assert.equal(deleteResponse.status, 200);

        deletedId = createdId;
        createdId = null;

        // 8. Verify deleted category cannot be retrieved
        const getDeletedResponse = await getRequest(
            `/api/log-category/${deletedId}`
        );

        assert.equal(getDeletedResponse.status, 404);
    } finally {
        await cleanupTestLogCategory(createdId);
    }
});

test("admin can create a boolean category without a unit", async function(t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    let createdId = null;

    try {
        createdId = await createTestLogCategory(
            `Boolean Category ${Date.now()}`,
            "boolean",
            null
        );

        const response = await getRequest(
            `/api/log-category/${createdId}`
        );

        assert.equal(response.status, 200);

        const category = extractLogCategoryObject(
            await response.json()
        );

        assert.equal(category.type, "boolean");
        assert.equal(category.unit, null);
    } finally {
        await cleanupTestLogCategory(createdId);
    }
});

test("admin can update only specified log category fields", async function(t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    let createdId = null;

    try {
        createdId = await createTestLogCategory(
            `Partial Update ${Date.now()}`,
            "number",
            "kg"
        );

        const updatedName = `Partial Updated ${Date.now()}`;

        const patchResponse = await patchRequest(
            `/api/log-category/${createdId}`,
            {
                ...adminOptions,
                body: {
                    name: updatedName,
                    type: null,
                    unit: null
                }
            }
        );

        assert.equal(patchResponse.status, 200);

        const getResponse = await getRequest(
            `/api/log-category/${createdId}`
        );

        assert.equal(getResponse.status, 200);

        const category = extractLogCategoryObject(
            await getResponse.json()
        );

        assert.equal(category.name, updatedName);
        assert.equal(category.type, "number");
        assert.equal(category.unit, "kg");
    } finally {
        await cleanupTestLogCategory(createdId);
    }
});

test("admin cannot create a log category with invalid name or unit", async function(t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    const invalidPayloads = [
        { type: "number", unit: "kg" },
        { name: null, type: "number", unit: "kg" },
        { name: "", type: "number", unit: "kg" },
        { name: "   ", type: "number", unit: "kg" },
        { name: "A".repeat(129), type: "number", unit: "kg" },
        { name: "Valid Category", type: "number", unit: "u".repeat(65) }
    ];

    for (const payload of invalidPayloads) {
        const response = await postRequest("/api/log-category", {
            ...adminOptions,
            body: payload
        });

        assert.equal(response.status, 400);

        const result = await response.json();
        assert.match(result.message, /name|unit/i);
    }
});

test("admin cannot update a category with invalid name or empty payload", async function(t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    let createdId = null;

    try {
        const originalName = `Original Category ${Date.now()}`;

        createdId = await createTestLogCategory(
            originalName,
            "number",
            "kg"
        );

        const invalidNames = [
            "",
            "   ",
            "A".repeat(129)
        ];

        for (const name of invalidNames) {
            const response = await patchRequest(
                `/api/log-category/${createdId}`,
                {
                    ...adminOptions,
                    body: { name }
                }
            );

            assert.equal(response.status, 400);
        }

        const emptyPatchResponse = await patchRequest(
            `/api/log-category/${createdId}`,
            {
                ...adminOptions,
                body: {}
            }
        );

        assert.equal(emptyPatchResponse.status, 400);

        const getResponse = await getRequest(
            `/api/log-category/${createdId}`
        );

        const category = extractLogCategoryObject(
            await getResponse.json()
        );

        assert.equal(category.name, originalName);
        assert.equal(category.type, "number");
        assert.equal(category.unit, "kg");
    } finally {
        await cleanupTestLogCategory(createdId);
    }
});

test("admin receives 404 when updating or deleting a non-existent category", async function(t) {
    if (adminOptions == null) {
        return t.skip("TEST_ADMIN_COOKIE belum diisi.");
    }

    const missingId = 999999999;

    const patchResponse = await patchRequest(
        `/api/log-category/${missingId}`,
        {
            ...adminOptions,
            body: {
                name: "Category That Does Not Exist"
            }
        }
    );

    assert.equal(patchResponse.status, 404);

    const deleteResponse = await deleteRequest(
        `/api/log-category/${missingId}`,
        adminOptions
    );

    assert.equal(deleteResponse.status, 404);
});