const {
    test,
    suite,
    after,
    assert,
    getRequest,
    postRequest,
    deleteRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};
// Submission harus belum terhubung ke report agar record sementara bisa dibuat.
const submissionIds = (process.env.TEST_DELETE_SUBMISSION_IDS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .map(Number);
const validSubmissionIds = submissionIds.length > 0 &&
    submissionIds.every(id => Number.isSafeInteger(id) && id > 0);

// Seluruh skenario DELETE memerlukan petugas dan submission.
suite("Test DELETE API reports", {
    skip: !officerCookie
        ? "TEST_OFFICER_COOKIE is required."
        : !validSubmissionIds
            ? "Set TEST_DELETE_SUBMISSION_IDS to unused submission IDs."
            : false
}, () => {
    let reportId;

    after(async () => {
        // Bersihkan report jika test terhenti sebelum langkah delete selesai.
        if (!reportId) return;

        const check = await getRequest(`/api/reports/${reportId}`, officerOptions);
        if (check.status === 404) return;

        const cleanupResponse = await deleteRequest(
            `/api/reports/${reportId}`,
            officerOptions
        );
        assert.equal(cleanupResponse.status, 200, "Failed to clean up test report.");
    });

    test("delete report from database", async t => {
        const disasterTypesResponse = await getRequest("/api/disaster-type/active");
        assert.equal(disasterTypesResponse.status, 200);

        const disasterTypesBody = await disasterTypesResponse.json();
        const disasterTypeId = disasterTypesBody.data?.disasterTypes?.[0]?.id;
        if (disasterTypeId == null) {
            return t.skip("No active disaster type is available.");
        }

        const createResponse = await postRequest("/api/reports", {
            ...officerOptions,
            body: {
                status: "handlingRequired",
                title: "Temporary report for DELETE test",
                description: "Temporary report for DELETE test",
                disasterTypeId,
                submissionArray: submissionIds
            }
        });
        const createBody = await createResponse.json();
        assert.equal(createResponse.status, 200, JSON.stringify(createBody));

        reportId = createBody.data?.reportId;
        assert.ok(reportId, "reportId missing from response");

        const response = await deleteRequest(
            `/api/reports/${reportId}`,
            officerOptions
        );
        assert.equal(response.status, 200);

        const check = await getRequest(`/api/reports/${reportId}`, officerOptions);
        assert.equal(check.status, 404);
    });

    test("reject deletion if report does not exist", async () => {
        const response = await deleteRequest("/api/reports/1000000000", officerOptions);
        assert.equal(response.status, 404);
    });
});