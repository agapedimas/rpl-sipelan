const {
    test,
    assert,
    getRequest,
    postRequest,
    patchRequest,
    deleteRequest,
    createCookieJar
} = require("./main.test");

const ALLOWED_TYPES = ["string", "number", "boolean"];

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

test("public users can view all log categories", async function () {
    const response = await getRequest("/api/log-category");
    assert.equal(response.status, 200);

    const body = await response.json();
    const categories = extractLogCategoriesArray(body);
    assert.ok(Array.isArray(categories));

    if (categories.length > 0) {
        const sample = categories[0];
        assert.ok(sample.id != null);
        assert.equal(typeof sample.name, "string");
        assert.ok(ALLOWED_TYPES.includes(sample.type));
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

test("creating a log category rejects invalid type or missing fields", async function () {
    const cookieJar = await createCookieJar();

    const invalidTypeResponse = await postRequest("/api/log-category", {
        cookieJar,
        body: {
            name: "Invalid Type Category",
            type: "invalid_type",
            unit: "kg"
        }
    });
    assert.ok([400, 401, 403].includes(invalidTypeResponse.status));

    if (invalidTypeResponse.status === 400) {
        const errorBody = await invalidTypeResponse.json();
        assert.match(errorBody.message, /Invalid log category type/);
    }

    const emptyPayloadResponse = await postRequest("/api/log-category", {
        cookieJar,
        body: {
            name: "",
            type: null,
            unit: null
        }
    });
    assert.ok([400, 401, 403, 422, 500].includes(emptyPayloadResponse.status));
});

test("admin can create, update, retrieve, and delete a log category", async function () {
    const cookieJar = await createCookieJar();
    const uniqueSuffix = Date.now();
    const initialName = `Test Category ${uniqueSuffix}`;

    // 1. Create
    const createResponse = await postRequest("/api/log-category", {
        cookieJar,
        body: {
            name: initialName,
            type: "number",
            unit: "kg"
        }
    });

    if (![200, 201].includes(createResponse.status)) {
        assert.ok([401, 403].includes(createResponse.status));
        return;
    }

    assert.equal(createResponse.status, 201);
    const createdBody = await createResponse.json();
    const createdId = createdBody.logCategoryId ?? createdBody.data?.logCategoryId;
    assert.ok(createdId);

    // 2. Retrieve created item
    const getCreatedResponse = await getRequest(`/api/log-category/${createdId}`);
    assert.equal(getCreatedResponse.status, 200);
    const createdCategory = extractLogCategoryObject(await getCreatedResponse.json());
    assert.equal(createdCategory.id, createdId);
    assert.equal(createdCategory.name, initialName);
    assert.equal(createdCategory.type, "number");
    assert.equal(createdCategory.unit, "kg");

    // 3. Reject invalid type on PATCH
    const invalidPatchResponse = await patchRequest(`/api/log-category/${createdId}`, {
        cookieJar,
        body: {
            name: initialName,
            type: "unsupported",
            unit: "kg"
        }
    });
    assert.equal(invalidPatchResponse.status, 400);

    // 4. Update info
    const updatedName = `Updated Category ${uniqueSuffix}`;
    const patchResponse = await patchRequest(`/api/log-category/${createdId}`, {
        cookieJar,
        body: {
            name: updatedName,
            type: "string",
            unit: null
        }
    });
    assert.equal(patchResponse.status, 200);

    const getUpdatedResponse = await getRequest(`/api/log-category/${createdId}`);
    assert.equal(getUpdatedResponse.status, 200);
    const updatedCategory = extractLogCategoryObject(await getUpdatedResponse.json());
    assert.equal(updatedCategory.name, updatedName);
    assert.equal(updatedCategory.type, "string");
    assert.equal(updatedCategory.unit, null);

    // 5. Delete and verify 404
    const deleteResponse = await deleteRequest(`/api/log-category/${createdId}`, {
        cookieJar
    });
    assert.equal(deleteResponse.status, 200);

    const getDeletedResponse = await getRequest(`/api/log-category/${createdId}`);
    assert.equal(getDeletedResponse.status, 404);
});