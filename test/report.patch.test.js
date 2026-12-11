const {
    test,
    suite,
    before,
    afterEach,
    assert,
    getRequest,
    patchRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

const reportId = process.env.TEST_PATCH_REPORT_ID;
const validReportId = /^\d+$/.test(reportId || "") &&
    Number.isSafeInteger(Number(reportId)) &&
    Number(reportId) > 0;

const submissionIds = (process.env.TEST_PATCH_SUBMISSION_IDS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .map(Number);

suite("Test PATCH API reports", {
    skip: !officerCookie
        ? "TEST_OFFICER_COOKIE is required."
        : !validReportId
            ? "Set TEST_PATCH_REPORT_ID to a report in the officer's district."
            : false
}, () => {
    let originalReport;

    before(async () => {
        const response = await getRequest(`/api/report/${reportId}`, officerOptions);
        const result = await response.json();

        assert.equal(response.status, 200);
        originalReport = result.data?.report;
        assert.ok(originalReport, "Report missing from response.");
    });

    afterEach(async () => {
        if (!originalReport)
            return;

        const response = await getRequest(`/api/report/${reportId}`, officerOptions);
        const result = await response.json();

        assert.equal(response.status, 200);
        const currentReport = result.data?.report;
        assert.ok(currentReport, "Report missing from response.");

        if (currentReport.isArchived !== originalReport.isArchived) {
            const restorePath = originalReport.isArchived
                ? `/api/report/${reportId}/archive`
                : `/api/report/${reportId}/unarchive`;
            const restoreResponse = await patchRequest(restorePath, officerOptions);

            assert.equal(restoreResponse.status, 200);
        }

        const originalSubmissionIds = originalReport.submissionIds ?? [];
        const currentSubmissionIds = currentReport.submissionIds ?? [];
        const sameSubmissionIds =
            originalSubmissionIds.length === currentSubmissionIds.length &&
            originalSubmissionIds.every(id => currentSubmissionIds.includes(id)) &&
            currentSubmissionIds.every(id => originalSubmissionIds.includes(id));
        const restoreBody = {};

        if (currentReport.title !== originalReport.title)
            restoreBody.title = originalReport.title;
        if (currentReport.description !== originalReport.description)
            restoreBody.description = originalReport.description;
        if (currentReport.status !== originalReport.status)
            restoreBody.status = originalReport.status;
        if (!sameSubmissionIds)
            restoreBody.submissionIds = originalSubmissionIds;

        if (Object.keys(restoreBody).length > 0) {
            const restoreResponse = await patchRequest(`/api/report/${reportId}`,
                {
                    ...officerOptions,
                    body: restoreBody
                }
            );

            assert.equal(restoreResponse.status, 200);
        }
    });

    suite("Should be accepted", () => {
        test("archive report", async () => {
            const response = await patchRequest(`/api/report/${reportId}/archive`, officerOptions);

            assert.equal(response.status, 200);
        });

        test("unarchive report", async () => {
            const response = await patchRequest(`/api/report/${reportId}/unarchive`, officerOptions);

            assert.equal(response.status, 200);
        });

        test("update report title", async () => {
            const response = await patchRequest(`/api/report/${reportId}`,
                {
                    ...officerOptions,
                    body: {
                        title: "BENCANA UPDATE TEST"
                    }
                }
            );

            assert.equal(response.status, 200);
        });

        test("update report status", async () => {
            const response = await patchRequest(`/api/report/${reportId}`,
                {
                    ...officerOptions,
                    body: {
                        status: "noHandlingRequired"
                    }
                }
            );

            assert.equal(response.status, 200);
        });

        test("update report description", async () => {
            const response = await patchRequest(`/api/report/${reportId}`,
                {
                    ...officerOptions,
                    body: {
                        description: "Test Update report description"
                    }
                }
            );

            assert.equal(response.status, 200);
        });

        test("update report submissions", async t => {
            const response = await getRequest(`/api/report/${reportId}`,
                {
                    ...officerOptions,
                    query: {
                        submissionIds
                    }
                }
            );
            assert.equal(response.status, 200);
        });
    });

    suite("Should be rejected", () => {
        test("reject invalid report id", async () => {
            const response = await patchRequest("/api/report/agape-dimas-ganteng-banget", officerOptions);

            assert.equal(response.status, 400);
        });

        test("reject invalid report id when archiving", async () => {
            const response = await patchRequest("/api/report/agape-dimas-ganteng-banget/archive", officerOptions);

            assert.equal(response.status, 403);
        });

        test("reject invalid report id when unarchiving", async () => {
            const response = await patchRequest("/api/report/agape-dimas-ganteng-banget/unarchive", officerOptions);

            assert.equal(response.status, 403);
        });
    });
});
