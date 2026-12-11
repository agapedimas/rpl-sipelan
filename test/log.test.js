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
const officerCookie = process.env.TEST_OFFICER_COOKIE;
const volunteerCookie = process.env.TEST_VOLUNTEER_COOKIE;

const adminOptions = adminCookie ? { headers: { cookie: adminCookie } } : null;
const citizenOptions = citizenCookie ? { headers: { cookie: citizenCookie } } : null;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : null;
const volunteerOptions = volunteerCookie ? { headers: { cookie: volunteerCookie } } : null;

const actorOptions = officerOptions ?? volunteerOptions;

const NON_EXISTENT_ID = 4294967295;
const MAX_FILE_SIZE = 10_000_000;

// Gambar PNG 1x1 piksel valid
const VALID_PNG_BUFFER = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
);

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
            return updated ? `Log Uji Revisi ${suffix}` : `Log Uji Otomatis ${suffix}`;
    }
}

function makeInvalidValue(type) {
    switch (type) {
        case "number":
            return "bukan-angka";
        case "boolean":
            return "bukan-boolean";
        case "string":
        default:
            return 12345;
    }
}

function createPictureFormData(fields = {}, fileBuffer = null, filename = "test.png") {
    const formData = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined && value !== null) {
            formData.append(key, String(value));
        }
    }

    if (fileBuffer != null) {
        formData.append("file", new Blob([fileBuffer], { type: "image/png" }), filename);
    }

    return formData;
}

async function resolveLogReferences(existingLogs) {
    const seedLog = existingLogs.find(log =>
        positiveId(log.reportId) != null &&
        positiveId(log.reporterId) != null &&
        positiveId(log.logCategoryId) != null
    );

    let reportId = positiveId(
        process.env.TEST_LOG_REPORT_ID ||
        process.env.TEST_REPORT_ID ||
        seedLog?.reportId
    );

    if (reportId == null) {
        const reportRes = await getRequest("/api/report");
        if (reportRes.status === 200) {
            const body = await reportRes.json();
            const reports = body?.data?.reports ?? body?.reports ?? [];
            reportId = positiveId(reports[0]?.id);
        }
    }

    let reporterId = positiveId(process.env.TEST_LOG_REPORTER_ID || seedLog?.reporterId);

    if (reporterId == null && officerOptions != null) {
        const res = await getRequest("/api/account/volunteer/district", officerOptions);
        if (res.status === 200) {
            const accounts = (await res.json())?.data?.accounts ?? [];
            reporterId = positiveId(accounts[0]?.id);
        }
    }

    if (reporterId == null && adminOptions != null) {
        const res = await getRequest("/api/account/volunteer", adminOptions);
        if (res.status === 200) {
            const accounts = (await res.json())?.data?.accounts ?? [];
            reporterId = positiveId(accounts[0]?.id);
        }
    }

    const categoriesRes = await getRequest("/api/log-category");
    assert.equal(categoriesRes.status, 200);

    const categories = extractCategoriesArray(await categoriesRes.json());
    const primaryCategoryId =
        positiveId(process.env.TEST_LOG_CATEGORY_ID) ||
        positiveId(seedLog?.logCategoryId) ||
        positiveId(categories[0]?.id);

    let primaryCategory = null;
    if (primaryCategoryId != null) {
        const categoryRes = await getRequest(`/api/log-category/${primaryCategoryId}`);
        if (categoryRes.status === 200) {
            primaryCategory = (await categoryRes.json())?.data?.logCategory ?? null;
        }
    }

    return { reportId, reporterId, categories, primaryCategory };
}

test("Log Management API", async function(t) {

    let references = {
        reportId: null,
        reporterId: null,
        categories: [],
        primaryCategory: null
    };

    await t.test("GET logs, filtered logs, and 404 responses are publicly accessible", async function() {
        const response = await getRequest("/api/log");
        assert.equal(response.status, 200);

        const existingLogs = extractLogsArray(await response.json());
        assert.ok(Array.isArray(existingLogs));

        for (const log of existingLogs) {
            assert.ok(log.id != null);
            assert.equal(typeof log.value, "string");
            assert.ok(Number.isFinite(Number(log.time)));
        }

        const sampleLog = existingLogs.find(log =>
            positiveId(log.reportId) != null &&
            positiveId(log.reporterId) != null &&
            positiveId(log.logCategoryId) != null
        );

        const filterPaths = [
            `/api/log/report/${sampleLog?.reportId ?? NON_EXISTENT_ID}`,
            `/api/log/category/${sampleLog?.logCategoryId ?? NON_EXISTENT_ID}`,
            `/api/log/reporter/${sampleLog?.reporterId ?? NON_EXISTENT_ID}`
        ];

        for (const path of filterPaths) {
            const filteredRes = await getRequest(path);
            assert.equal(filteredRes.status, 200);

            const filteredLogs = extractLogsArray(await filteredRes.json());
            assert.ok(Array.isArray(filteredLogs));

            if (sampleLog != null) {
                assert.ok(filteredLogs.some(log => Number(log.id) === Number(sampleLog.id)));
            }
        }

        assert.equal((await getRequest(`/api/log/${NON_EXISTENT_ID}`)).status, 404);
        assert.equal((await getRequest(`/api/log/${NON_EXISTENT_ID}/picture`)).status, 404);

        references = await resolveLogReferences(existingLogs);
    });

    await t.test("Unauthenticated users cannot access mutating log endpoints", async function() {
        assert.equal((await postRequest("/api/log", { body: {} })).status, 403);
        assert.equal((await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, { body: { value: "X" } })).status, 403);
        assert.equal((await putRequest(`/api/log/${NON_EXISTENT_ID}/picture`)).status, 403);
        assert.equal((await deleteRequest(`/api/log/${NON_EXISTENT_ID}/picture`)).status, 403);
        assert.equal((await deleteRequest(`/api/log/${NON_EXISTENT_ID}`)).status, 403);
    });

    const blockedRoles = [
        { role: "Citizen", options: citizenOptions, envKey: "TEST_CITIZEN_COOKIE" },
        { role: "Admin", options: adminOptions, envKey: "TEST_ADMIN_COOKIE" }
    ];

    for (const { role, options, envKey } of blockedRoles) {
        if (options == null) {
            await t.test(`${role} cannot access log mutating endpoints`, {
                skip: `${envKey} belum diisi.`
            }, async function() {});
            continue;
        }

        await t.test(`${role} cannot access log mutating endpoints`, async function() {
            const createRes = await postRequest("/api/log", {
                ...options,
                body: { reportId: 1, reporterId: 1, logCategoryId: 1, value: `Akses ${role}` }
            });
            assert.equal(createRes.status, 403);

            const updateRes = await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, {
                ...options,
                body: { value: `Update ${role}` }
            });
            assert.equal(updateRes.status, 403);

            assert.equal((await putRequest(`/api/log/${NON_EXISTENT_ID}/picture`, options)).status, 403);
            assert.equal((await deleteRequest(`/api/log/${NON_EXISTENT_ID}/picture`, options)).status, 403);
            assert.equal((await deleteRequest(`/api/log/${NON_EXISTENT_ID}`, options)).status, 403);
        });
    }

    if (actorOptions == null) {
        await t.test("Officer/Volunteer Log validation and CRUD operations", {
            skip: "TEST_OFFICER_COOKIE dan TEST_VOLUNTEER_COOKIE belum diisi."
        }, async function() {});
        return;
    }

    await t.test("POST log validates required fields, time, file size, category, value type, and foreign keys", async function() {
        const defaultReportId = references.reportId ?? 1;
        const defaultReporterId = references.reporterId ?? 1;
        const defaultCategoryId = references.primaryCategory?.id ?? 1;

        assert.equal((await postRequest("/api/log", { ...actorOptions, body: {} })).status, 400);

        const invalidTimeRes = await postRequest("/api/log", {
            ...actorOptions,
            body: {
                reportId: defaultReportId,
                reporterId: defaultReporterId,
                logCategoryId: defaultCategoryId,
                value: "Waktu salah",
                time: "waktu-salah"
            }
        });
        assert.equal(invalidTimeRes.status, 400);

        const oversizedForm = createPictureFormData(
            {
                reportId: defaultReportId,
                reporterId: defaultReporterId,
                logCategoryId: defaultCategoryId,
                value: "File terlalu besar"
            },
            Buffer.alloc(MAX_FILE_SIZE + 1),
            "oversized.png"
        );
        assert.equal((await postRequest("/api/log", { ...actorOptions, body: oversizedForm })).status, 400);

        const missingCatRes = await postRequest("/api/log", {
            ...actorOptions,
            body: {
                reportId: defaultReportId,
                reporterId: defaultReporterId,
                logCategoryId: NON_EXISTENT_ID,
                value: "Kategori tidak ada"
            }
        });
        assert.equal(missingCatRes.status, 400);

        const testedTypes = new Set();
        for (const category of references.categories) {
            if (testedTypes.has(category.type)) continue;
            testedTypes.add(category.type);

            const mismatchRes = await postRequest("/api/log", {
                ...actorOptions,
                body: {
                    reportId: defaultReportId,
                    reporterId: defaultReporterId,
                    logCategoryId: category.id,
                    value: makeInvalidValue(category.type)
                }
            });
            assert.equal(mismatchRes.status, 400);
            assert.match((await mismatchRes.json()).message, /does not match/i);
        }

        if (references.primaryCategory != null) {
            const invalidFkRes = await postRequest("/api/log", {
                ...actorOptions,
                body: {
                    reportId: NON_EXISTENT_ID,
                    reporterId: NON_EXISTENT_ID,
                    logCategoryId: references.primaryCategory.id,
                    value: makeValidValue(references.primaryCategory.type, Date.now())
                }
            });
            assert.equal(invalidFkRes.status, 500);
        }
    });

    await t.test("PUT and DELETE validate payload and handle non-existent IDs", async function() {
        assert.equal(
            (await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, {
                ...actorOptions,
                body: { time: "waktu-salah" }
            })).status,
            400
        );

        assert.equal(
            (await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, {
                ...actorOptions,
                body: { logCategoryId: NON_EXISTENT_ID, value: "Nilai baru" }
            })).status,
            400
        );

        if (references.primaryCategory != null) {
            assert.equal(
                (await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, {
                    ...actorOptions,
                    body: {
                        logCategoryId: references.primaryCategory.id,
                        value: makeInvalidValue(references.primaryCategory.type)
                    }
                })).status,
                400
            );
        }

        assert.equal((await putRequest(`/api/log/${NON_EXISTENT_ID}/picture`, actorOptions)).status, 400);

        const oversizedPic = createPictureFormData({}, Buffer.alloc(MAX_FILE_SIZE + 1), "oversized.png");
        assert.equal(
            (await putRequest(`/api/log/${NON_EXISTENT_ID}/picture`, { ...actorOptions, body: oversizedPic })).status,
            400
        );

        // ID tidak ada
        assert.equal(
            (await putRequest(`/api/log/${NON_EXISTENT_ID}/update`, {
                ...actorOptions,
                body: { time: Date.now() }
            })).status,
            200
        );

        const validPic = createPictureFormData({}, VALID_PNG_BUFFER, "valid.png");
        assert.equal(
            (await putRequest(`/api/log/${NON_EXISTENT_ID}/picture`, { ...actorOptions, body: validPic })).status,
            200
        );
        assert.equal((await deleteRequest(`/api/log/${NON_EXISTENT_ID}/picture`, actorOptions)).status, 200);
        assert.ok([200, 404].includes((await deleteRequest(`/api/log/${NON_EXISTENT_ID}`, actorOptions)).status));
    });

    if (
        references.reportId == null ||
        references.reporterId == null ||
        references.primaryCategory == null
    ) {
        await t.test("Log CRUD and picture lifecycle", {
            skip: "Referensi reportId, reporterId, atau logCategoryId belum tersedia."
        }, async function() {});
        return;
    }

    const { reportId, reporterId, primaryCategory } = references;

    await t.test("Actor can create, filter, update, and delete a Log without picture", async function() {
        let createdId = null;

        try {
            const suffix = Date.now();
            const initialValue = makeValidValue(primaryCategory.type, suffix);
            const beforeCreate = Date.now();

            const createRes = await postRequest("/api/log", {
                ...actorOptions,
                body: { reportId, reporterId, logCategoryId: primaryCategory.id, value: initialValue }
            });
            const createBody = await createRes.json();
            assert.equal(createRes.status, 201, createBody.message);

            createdId = createBody.data?.logId;
            assert.ok(createdId != null);

            // Verifikasi detail log & gambar belum ada
            const createdLog = extractLogObject(await (await getRequest(`/api/log/${createdId}`)).json());
            assert.equal(createdLog.value, initialValue);
            assert.ok(Number(createdLog.time) >= beforeCreate - 5000);
            assert.equal((await getRequest(`/api/log/${createdId}/picture`)).status, 404);

            for (const path of [
                `/api/log/report/${reportId}`,
                `/api/log/category/${primaryCategory.id}`,
                `/api/log/reporter/${reporterId}`
            ]) {
                const logs = extractLogsArray(await (await getRequest(path)).json());
                assert.ok(logs.some(log => Number(log.id) === Number(createdId)));
            }

            // Update info log
            const updatedValue = makeValidValue(primaryCategory.type, suffix, true);
            const updatedTime = Date.now() + 1000;
            const updateRes = await putRequest(`/api/log/${createdId}/update`, {
                ...actorOptions,
                body: { value: updatedValue, time: updatedTime, logCategoryId: primaryCategory.id }
            });
            assert.equal(updateRes.status, 200);

            const updatedLog = extractLogObject(await (await getRequest(`/api/log/${createdId}`)).json());
            assert.equal(updatedLog.value, updatedValue);
            assert.equal(Number(updatedLog.time), updatedTime);

            // Delete
            assert.equal((await deleteRequest(`/api/log/${createdId}`, actorOptions)).status, 200);
            const deletedId = createdId;
            createdId = null;

            assert.equal((await getRequest(`/api/log/${deletedId}`)).status, 404);
        } finally {
            if (createdId != null) {
                await deleteRequest(`/api/log/${createdId}`, actorOptions);
            }
        }
    });

    await t.test("Actor can create a Log with picture, replace picture as webp, and remove picture", async function() {
        let createdId = null;

        try {
            const formData = createPictureFormData(
                {
                    reportId,
                    reporterId,
                    logCategoryId: primaryCategory.id,
                    value: makeValidValue(primaryCategory.type, `${Date.now()}-pic`),
                    time: Date.now()
                },
                VALID_PNG_BUFFER,
                "initial.png"
            );

            const createRes = await postRequest("/api/log", { ...actorOptions, body: formData });
            const createBody = await createRes.json();
            assert.equal(createRes.status, 201, createBody.message);

            createdId = createBody.data?.logId;
            assert.ok(createdId != null);

            // Pastikan gambar awal tersimpan sebagai image/webp
            const initialPicRes = await getRequest(`/api/log/${createdId}/picture`);
            assert.equal(initialPicRes.status, 200);
            assert.match(initialPicRes.headers.get("content-type") ?? "", /image\/webp/i);

            // Gambar korup
            const corruptForm = createPictureFormData({}, Buffer.from("bukan-gambar"), "corrupt.png");
            assert.equal(
                (await putRequest(`/api/log/${createdId}/picture`, { ...actorOptions, body: corruptForm })).status,
                400
            );

            // Ganti gambar dengan PNG valid
            const validForm = createPictureFormData({}, VALID_PNG_BUFFER, "updated.png");
            assert.equal(
                (await putRequest(`/api/log/${createdId}/picture`, { ...actorOptions, body: validForm })).status,
                200
            );

            const updatedPicRes = await getRequest(`/api/log/${createdId}/picture`);
            assert.equal(updatedPicRes.status, 200);
            assert.match(updatedPicRes.headers.get("content-type") ?? "", /image\/webp/i);
            assert.ok((await updatedPicRes.arrayBuffer()).byteLength > 0);

            // Hapus gambar
            assert.equal((await deleteRequest(`/api/log/${createdId}/picture`, actorOptions)).status, 200);
            assert.equal((await getRequest(`/api/log/${createdId}/picture`)).status, 404);

            assert.equal((await deleteRequest(`/api/log/${createdId}`, actorOptions)).status, 200);
            createdId = null;
        } finally {
            if (createdId != null) {
                await deleteRequest(`/api/log/${createdId}`, actorOptions);
            }
        }
    });
});