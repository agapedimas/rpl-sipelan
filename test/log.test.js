const {
    test,
    assert,
    getRequest,
    postRequest,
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
const MAX_FILE_SIZE = 3_000_000;

// Gambar PNG 1x1 piksel valid
const VALID_PNG_BUFFER = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
);

function extractLogsArray(payload) {
    return payload?.data?.logs ?? [];
}

function extractLogSummariesArray(payload) {
    return payload?.data?.logSummaries ?? [];
}

function getValidValueByType(type) {
    if (type === "number") return "42.5";
    if (type === "boolean") return "true";
    return "Log Uji Otomatis";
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

test("Log API", async function(t) {
    const references = {
        reportId: process.env.TEST_REPORT_ID ?? 1,
        otherDistrictReportId: process.env.TEST_OTHER_DISTRICT_REPORT_ID ?? null,
        categoryId: process.env.TEST_LOG_CATEGORY_ID ?? 1,
        validValue: "Log Uji Otomatis"
    };

    await t.test("GET logs by report and 404 responses are publicly accessible", async function() {
        const categoryRes = await getRequest(`/api/log-category/${references.categoryId}`);
        if (categoryRes.status === 200) {
            const categoryType = (await categoryRes.json())?.data?.logCategory?.type;
            references.validValue = getValidValueByType(categoryType);
        }

        const response = await getRequest(`/api/log/report/${references.reportId}`);
        assert.equal(response.status, 200);

        const body = await response.json();
        const existingLogs = extractLogsArray(body);
        const logSummaries = extractLogSummariesArray(body);

        assert.ok(Array.isArray(existingLogs));
        assert.ok(Array.isArray(logSummaries));

        for (const log of existingLogs) {
            assert.ok(log.id != null);
            assert.equal(typeof log.value, "string");
            assert.ok(Number.isFinite(Number(log.time)));
        }

        assert.equal((await getRequest(`/api/log/${NON_EXISTENT_ID}/picture`)).status, 404);
    });

    await t.test("Unauthenticated users cannot access mutating log endpoints", async function() {
        assert.equal(
            (await postRequest(`/api/log/report/${NON_EXISTENT_ID}`, { body: {} })).status,
            403
        );
        assert.equal(
            (await deleteRequest(`/api/log/${NON_EXISTENT_ID}`)).status,
            403
        );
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
            assert.equal(
                (await postRequest(`/api/log/report/${references.reportId}`, {
                    ...options,
                    body: {
                        logCategoryId: references.categoryId,
                        value: references.validValue,
                        time: Date.now()
                    }
                })).status,
                403
            );

            assert.equal(
                (await deleteRequest(`/api/log/${NON_EXISTENT_ID}`, options)).status,
                403
            );
        });
    }

    if (actorOptions == null) {
        await t.test("Officer/Volunteer Log validation and CRUD operations", {
            skip: "TEST_OFFICER_COOKIE dan TEST_VOLUNTEER_COOKIE belum diisi."
        }, async function() {});
        return;
    }

    await t.test("POST log validates district access, required fields, time, and file size", async function() {
        const defaultReportId = references.reportId;
        const defaultCategoryId = references.categoryId;

        // Report harus di distrik yang sama
        if (references.otherDistrictReportId != null) {
            const wrongDistrictRes = await postRequest(
                `/api/log/report/${references.otherDistrictReportId}`,
                {
                    ...actorOptions,
                    body: {
                        logCategoryId: defaultCategoryId,
                        value: references.validValue,
                        time: Date.now()
                    }
                }
            );
            assert.equal(wrongDistrictRes.status, 403);
        }

        // Field wajib kosong atau tanpa time
        assert.equal(
            (await postRequest(`/api/log/report/${defaultReportId}`, { ...actorOptions, body: {} })).status,
            422
        );

        assert.equal(
            (await postRequest(`/api/log/report/${defaultReportId}`, {
                ...actorOptions,
                body: {
                    logCategoryId: defaultCategoryId,
                    value: references.validValue
                }
            })).status,
            422
        );

        // Format time tidak valid
        for (const badTime of ["waktu-salah", 0, -100]) {
            assert.equal(
                (await postRequest(`/api/log/report/${defaultReportId}`, {
                    ...actorOptions,
                    body: {
                        logCategoryId: defaultCategoryId,
                        value: references.validValue,
                        time: badTime
                    }
                })).status,
                400
            );
        }

        // Ukuran gambar > 3 MB
        const oversizedForm = createPictureFormData(
            {
                logCategoryId: defaultCategoryId,
                value: references.validValue,
                time: Date.now()
            },
            Buffer.alloc(MAX_FILE_SIZE + 1),
            "oversized.png"
        );
        assert.equal(
            (await postRequest(`/api/log/report/${defaultReportId}`, { ...actorOptions, body: oversizedForm })).status,
            400
        );
    });

    const actorRoles = [
        { role: "Officer", options: officerOptions, envKey: "TEST_OFFICER_COOKIE" },
        { role: "Volunteer", options: volunteerOptions, envKey: "TEST_VOLUNTEER_COOKIE" }
    ];

    for (const { role, options, envKey } of actorRoles) {
        if (options == null) {
            await t.test(`${role} Log CRUD operations`, {
                skip: `${envKey} belum diisi.`
            }, async function() {});
            continue;
        }

        await t.test(`${role} can create, view, and delete a Log without picture`, async function() {
            const { reportId, categoryId, validValue } = references;
            let createdId = null;

            try {
                const logTime = Date.now();

                const createRes = await postRequest(`/api/log/report/${reportId}`, {
                    ...options,
                    body: {
                        logCategoryId: categoryId,
                        value: validValue,
                        time: logTime
                    }
                });
                const createBody = await createRes.json();
                assert.equal(createRes.status, 201, createBody.message);

                createdId = createBody.data?.logId;
                assert.ok(createdId != null);

                // Gambar belum ada
                assert.equal((await getRequest(`/api/log/${createdId}/picture`)).status, 404);

                // Verifikasi log
                const reportLogs = extractLogsArray(
                    await (await getRequest(`/api/log/report/${reportId}`)).json()
                );
                const createdLog = reportLogs.find(log => Number(log.id) === Number(createdId));
                assert.ok(createdLog != null);
                assert.equal(createdLog.value, validValue);
                assert.equal(Number(createdLog.time), logTime);

                // Delete
                assert.equal(
                    (await deleteRequest(`/api/log/${createdId}`, options)).status,
                    200
                );
                const deletedId = createdId;
                createdId = null;

                const afterDeleteLogs = extractLogsArray(
                    await (await getRequest(`/api/log/report/${reportId}`)).json()
                );
                assert.ok(!afterDeleteLogs.some(log => Number(log.id) === Number(deletedId)));
            } finally {
                if (createdId != null) {
                    await deleteRequest(`/api/log/${createdId}`, options);
                }
            }
        });

        await t.test(`${role} can create and delete a Log with picture`, async function() {
            const { reportId, categoryId, validValue } = references;
            let createdId = null;

            try {
                const formData = createPictureFormData(
                    {
                        logCategoryId: categoryId,
                        value: validValue,
                        time: Date.now()
                    },
                    VALID_PNG_BUFFER,
                    "initial.png"
                );

                const createRes = await postRequest(`/api/log/report/${reportId}`, {
                    ...options,
                    body: formData
                });
                const createBody = await createRes.json();
                assert.equal(createRes.status, 201, createBody.message);

                createdId = createBody.data?.logId;
                assert.ok(createdId != null);

                // Pastikan gambar awal tersimpan sebagai image/webp
                const initialPicRes = await getRequest(`/api/log/${createdId}/picture`);
                assert.equal(initialPicRes.status, 200);
                assert.match(initialPicRes.headers.get("content-type") ?? "", /image\/webp/i);
                assert.ok((await initialPicRes.arrayBuffer()).byteLength > 0);

                // Delete
                assert.equal(
                    (await deleteRequest(`/api/log/${createdId}`, options)).status,
                    200
                );
                const deletedId = createdId;
                createdId = null;

                assert.equal((await getRequest(`/api/log/${deletedId}/picture`)).status, 404);
            } finally {
                if (createdId != null) {
                    await deleteRequest(`/api/log/${createdId}`, options);
                }
            }
        });
    }
});