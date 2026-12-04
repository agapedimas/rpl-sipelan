const {
    test,
    assert,
    getRequest,
    postRequest,
    putRequest,
    deleteRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;

const officerOptions = officerCookie
    ? { headers: { cookie: officerCookie } }
    : null;

const NON_EXISTENT_LOG_ID = 999999999;

function extractLogsArray(payload) {
    return payload?.data?.logs ?? payload?.logs ?? [];
}

function extractLogObject(payload) {
    return payload?.data?.log ?? payload?.log ?? payload?.data ?? payload;
}

function extractCategoriesArray(payload) {
    return payload?.data?.logCategories ?? payload?.logCategories ?? [];
}

function positiveId(value) {
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function makeValidValue(type, suffix, updated = false) {
    switch (type) {
        case "number":
            return updated ? "123.75" : "42.5";

        case "boolean":
            return updated ? "false" : "true";

        case "string":
        default:
            return updated
                ? `Updated test log ${suffix}`
                : `Test log ${suffix}`;
    }
}

function makeInvalidValue(type) {
    switch (type) {
        case "number":
            return "not-a-number";

        case "boolean":
            return "not-a-boolean";

        case "string":
        default:
            return 123;
    }
}

async function getLogTestReferences(t, existingLogs) {
    if (officerOptions == null) {
        t.skip("TEST_OFFICER_COOKIE belum diisi.");
        return null;
    }

    const seedLog = existingLogs.find(log =>
        positiveId(log.reportId) != null &&
        positiveId(log.reporterId) != null &&
        positiveId(log.logCategoryId) != null
    );

    // Gunakan ID dari .env jika tersedia.
    // Jika tidak, gunakan data Log yang sudah ada.
    const reportId = positiveId(
        process.env.TEST_LOG_REPORT_ID ||
        process.env.TEST_REPORT_ID ||
        seedLog?.reportId
    );

    const reporterIdFromEnv = positiveId(
        process.env.TEST_LOG_REPORTER_ID
    );

    let reporterId = reporterIdFromEnv || positiveId(seedLog?.reporterId);

    const categoriesResponse = await getRequest("/api/log-category");
    assert.equal(categoriesResponse.status, 200);

    const categories = extractCategoriesArray(
        await categoriesResponse.json()
    );

    const configuredCategoryId = positiveId(
        process.env.TEST_LOG_CATEGORY_ID
    );

    const categoryId =
        configuredCategoryId ||
        positiveId(seedLog?.logCategoryId) ||
        positiveId(categories[0]?.id);

    if (reportId == null) {
        t.skip(
            "Set TEST_LOG_REPORT_ID atau TEST_REPORT_ID, atau sediakan Log yang sudah ada."
        );
        return null;
    }

    if (categoryId == null) {
        t.skip("Belum ada LogCategory yang bisa digunakan.");
        return null;
    }

    // Jika belum ada reporter dari data Log atau .env,
    // gunakan Volunteer dari district Officer yang login.
    if (reporterId == null) {
        const volunteerResponse = await getRequest(
            "/api/account/volunteer",
            officerOptions
        );

        assert.equal(volunteerResponse.status, 200);

        const volunteerBody = await volunteerResponse.json();
        const volunteers = volunteerBody.data?.accounts ?? [];

        reporterId = positiveId(volunteers[0]?.id);
    }

    if (reporterId == null) {
        t.skip(
            "Tidak ada Reporter yang bisa digunakan. Set TEST_LOG_REPORTER_ID."
        );
        return null;
    }

    const categoryResponse = await getRequest(
        `/api/log-category/${categoryId}`
    );

    assert.equal(categoryResponse.status, 200);

    const categoryBody = await categoryResponse.json();
    const category = categoryBody.data?.logCategory;

    assert.ok(category);
    assert.ok(["string", "number", "boolean"].includes(category.type));

    return {
        reportId,
        reporterId,
        category
    };
}


test("public users can view all logs and filtered logs", async function() {
const response = await getRequest("/api/log");

    assert.equal(response.status, 200);

    const logs = extractLogsArray(await response.json());

    assert.ok(Array.isArray(logs));

    for (const log of logs) {
        assert.ok(log.id != null);
        assert.equal(typeof log.value, "string");
        assert.ok(Number.isFinite(Number(log.time)));
    }

    // Gunakan data yang sudah ada jika tersedia.
    // Jika database kosong, gunakan ID 0 untuk menguji hasil kosong.
    const sampleLog = logs.find(log =>
        positiveId(log.reportId) != null &&
        positiveId(log.reporterId) != null &&
        positiveId(log.logCategoryId) != null
    );

    const filters = [
        {
            path: `/api/log/report/${sampleLog?.reportId ?? 0}`,
            field: "reportId"
        },
        {
            path: `/api/log/category/${sampleLog?.logCategoryId ?? 0}`,
            field: "logCategoryId"
        },
        {
            path: `/api/log/reporter/${sampleLog?.reporterId ?? 0}`,
            field: "reporterId"
        }
    ];

    for (const filter of filters) {
        const filteredResponse = await getRequest(filter.path);

        assert.equal(filteredResponse.status, 200);

        const filteredLogs = extractLogsArray(
            await filteredResponse.json()
        );

        assert.ok(Array.isArray(filteredLogs));

        if (sampleLog != null) {
            assert.ok(
                filteredLogs.some(log => log.id === sampleLog.id),
                `Log ${sampleLog.id} tidak ditemukan pada ${filter.path}`
            );
        }
    }
});

test("viewing a non-existent log or picture returns 404", async function() {
    const logResponse = await getRequest(`/api/log/${NON_EXISTENT_LOG_ID}`);
    assert.equal(logResponse.status, 404);

    const pictureResponse = await getRequest(`/api/log/${NON_EXISTENT_LOG_ID}/picture`);
    assert.equal(pictureResponse.status, 404);
});

test("creating a log rejects unauthenticated or unauthorized requests", async function() {
    const createResponse = await postRequest("/api/log", {
            body: {}
        });

    assert.equal(createResponse.status, 403);

    const updateResponse = await putRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}/update`,
        {
            body: {
                value: "Updated value"
            }
        }
    );

    assert.equal(updateResponse.status, 403);

    const uploadResponse = await putRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}/picture`
    );

    assert.equal(uploadResponse.status, 403);

    const deletePictureResponse = await deleteRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}/picture`
    );

    assert.equal(deletePictureResponse.status, 403);

    const deleteResponse = await deleteRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}`
    );

    assert.equal(deleteResponse.status, 403);
});

test("creating a log rejects invalid or incomplete payload", async function(t) {
    if (officerOptions == null) {
            return t.skip("TEST_OFFICER_COOKIE belum diisi.");
        }

    // Required fields are missing.
    const missingFieldsResponse = await postRequest("/api/log", {
        ...officerOptions,
        body: {}
    });

    assert.equal(missingFieldsResponse.status, 400);

    // Invalid timestamp during creation.
    const invalidCreateTimeResponse = await postRequest("/api/log", {
        ...officerOptions,
        body: {
            reportId: 1,
            reporterId: 1,
            logCategoryId: 1,
            value: "Test",
            time: "invalid-time"
        }
    });

    assert.equal(invalidCreateTimeResponse.status, 400);

    // Invalid timestamp during update.
    const invalidUpdateTimeResponse = await putRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}/update`,
        {
            ...officerOptions,
            body: {
                time: "invalid-time"
            }
        }
    );

    assert.equal(invalidUpdateTimeResponse.status, 400);

    // Missing image file.
    const missingPictureResponse = await putRequest(
        `/api/log/${NON_EXISTENT_LOG_ID}/picture`,
        officerOptions
    );

    assert.equal(missingPictureResponse.status, 400);
});

// 5. Log value must match its LogCategory type.
test("Officer cannot create a log with a value that does not match category type", async function(t) {
    if (officerOptions == null) {
        return t.skip("TEST_OFFICER_COOKIE belum diisi.");
    }

    const categoriesResponse = await getRequest("/api/log-category");

    assert.equal(categoriesResponse.status, 200);

    const categories = extractCategoriesArray(
        await categoriesResponse.json()
    );

    if (categories.length === 0) {
        return t.skip("Belum ada LogCategory untuk menguji validasi value.");
    }

    const category = categories[0];

    const response = await postRequest("/api/log", {
        ...officerOptions,
        body: {
            reportId: 1,
            reporterId: 1,
            logCategoryId: category.id,
            value: makeInvalidValue(category.type),
            time: Date.now()
        }
    });

    assert.equal(response.status, 400);

    const body = await response.json();

    assert.match(body.message, /does not match/i);
});

test("Officer can create, retrieve, update, and delete a log", async function(t) {
    if (officerOptions == null) {
        return t.skip("TEST_OFFICER_COOKIE belum diisi.");
    }

    let createdId = null;

    try {
        // Retrieve existing logs to find valid reference IDs.
        const logsResponse = await getRequest("/api/log");

        assert.equal(logsResponse.status, 200);

        const existingLogs = extractLogsArray(
            await logsResponse.json()
        );

        const references = await getLogTestReferences(t, existingLogs);

        if (references == null) {
            return;
        }

        const {
            reportId,
            reporterId,
            category
        } = references;

        const uniqueSuffix = Date.now();
        const timestamp = Date.now();

        const initialValue = makeValidValue(
            category.type,
            uniqueSuffix
        );

        // 1. Create log.
        const createResponse = await postRequest("/api/log", {
            ...officerOptions,
            body: {
                reportId,
                reporterId,
                logCategoryId: category.id,
                value: initialValue,
                time: timestamp
            }
        });

        const createBody = await createResponse.json();

        assert.equal(createResponse.status, 201, createBody.message);

        createdId = createBody.data?.logId;

        assert.ok(createdId);

        // 2. Retrieve the created log.
        const getResponse = await getRequest(
            `/api/log/${createdId}`
        );

        assert.equal(getResponse.status, 200);

        const createdLog = extractLogObject(
            await getResponse.json()
        );

        assert.equal(Number(createdLog.id), Number(createdId));
        assert.equal(createdLog.value, initialValue);
        assert.equal(Number(createdLog.time), timestamp);
        assert.equal(Number(createdLog.reportId), reportId);
        assert.equal(Number(createdLog.reporterId), reporterId);
        assert.equal(Number(createdLog.logCategoryId), Number(category.id));

        // 3. Verify the log appears in filtered endpoints.
        const reportLogsResponse = await getRequest(
            `/api/log/report/${reportId}`
        );

        assert.equal(reportLogsResponse.status, 200);

        const reportLogs = extractLogsArray(
            await reportLogsResponse.json()
        );

        assert.ok(reportLogs.some(log => Number(log.id) === Number(createdId)));

        const categoryLogsResponse = await getRequest(
            `/api/log/category/${category.id}`
        );

        assert.equal(categoryLogsResponse.status, 200);

        const categoryLogs = extractLogsArray(
            await categoryLogsResponse.json()
        );

        assert.ok(categoryLogs.some(log => Number(log.id) === Number(createdId)));

        const reporterLogsResponse = await getRequest(
            `/api/log/reporter/${reporterId}`
        );

        assert.equal(reporterLogsResponse.status, 200);

        const reporterLogs = extractLogsArray(
            await reporterLogsResponse.json()
        );

        assert.ok(reporterLogs.some(log => Number(log.id) === Number(createdId)));

        // 4. A newly created log without a picture should return 404.
        const pictureResponse = await getRequest(
            `/api/log/${createdId}/picture`
        );

        assert.equal(pictureResponse.status, 404);

        // 5. Update the log.
        const updatedValue = makeValidValue(
            category.type,
            uniqueSuffix,
            true
        );

        const updatedTime = timestamp + 1000;

        const updateResponse = await putRequest(
            `/api/log/${createdId}/update`,
            {
                ...officerOptions,
                body: {
                    value: updatedValue,
                    time: updatedTime,
                    logCategoryId: category.id
                }
            }
        );

        assert.equal(updateResponse.status, 200);

        // 6. Verify updated information.
        const getUpdatedResponse = await getRequest(
            `/api/log/${createdId}`
        );

        assert.equal(getUpdatedResponse.status, 200);

        const updatedLog = extractLogObject(
            await getUpdatedResponse.json()
        );

        assert.equal(updatedLog.value, updatedValue);
        assert.equal(Number(updatedLog.time), updatedTime);
        assert.equal(Number(updatedLog.logCategoryId), Number(category.id));

        // 7. Delete the created log.
        const deleteResponse = await deleteRequest(
            `/api/log/${createdId}`,
            officerOptions
        );

        assert.equal(deleteResponse.status, 200);

        createdId = null;

        // 8. Verify the deleted log can no longer be retrieved.
        const getDeletedResponse = await getRequest(
            `/api/log/${createBody.data.logId}`
        );

        assert.equal(getDeletedResponse.status, 404);

    } finally {
        // Clean up if an earlier assertion fails.
        if (createdId != null) {
            await deleteRequest(
                `/api/log/${createdId}`,
                officerOptions
            );
        }
    }
});