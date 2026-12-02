const {
    test,
    suite,
    before,
    afterEach,
    assert,
    getRequest,
    postRequest,
    putRequest,
    createofficerOptions
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie:officerCookie } } : null;

suite("Test PUT API reports", () => {
    const reportId = 1;
    let originalReport;

    before(async () => {
        // simpan state databse sebelum di update
        const res = await getRequest(`/api/reports/${reportId}`, officerOptions);

        const result = await res.json();
        console.log("before ", result);

        assert.equal(res.status, 200);

        originalReport = result.data;
    });

    afterEach(async () => {
        if (!originalReport) return;

        const response = await getRequest(`/api/reports/${reportId}`, officerOptions);

        assert.equal(response.status, 200);

        const result = await response.json();
        console.log("after ", result);
        
        const currentReport = result.data;

        // Restore archive status
        if (currentReport.isArchived !== originalReport.isArchived) {
            const restoreResponse = await putRequest(`/api/reports/${reportId}/archive`,
                {
                    ...officerOptions,
                    body: {
                        isArchived: originalReport.isArchived
                    }
                }
            );

            assert.equal(restoreResponse.status, 200);
        }

        // Restore report status
        if (currentReport.status !== originalReport.status) {
            const restoreResponse = await putRequest(`/api/reports/${reportId}/status`,
                {
                    ...officerOptions,
                    body: {
                        status: originalReport.status
                    }
                }
            );

            assert.equal(restoreResponse.status, 200);
        }

        // Restore description
        if (currentReport.description !== originalReport.description) {
            const restoreResponse = await putRequest(`/api/reports/${reportId}/description`,
                {
                    ...officerOptions,
                    body: {
                        description: originalReport.description
                    }
                }
            );

            assert.equal(restoreResponse.status, 200);
        }
    });

    suite("Should be accepted", () => {
        test("update report archived status", async () => {
            const response = await putRequest(`/api/reports/${reportId}/archive`,
                {
                    ...officerOptions,
                    body: {
                        isArchived: 1
                    }
                }
            );
            console.log(JSON.stringify(response.body));
            assert.equal(response.status, 200);
        });

        test("update report status", async () => {
            const response = await putRequest(`/api/reports/${reportId}/status`,
                {
                    ...officerOptions,
                    body: {
                        status: "closed"
                    }
                }
            );

            assert.equal(response.status, 200);
        });

        test("update report description", async () => {
            const response = await putRequest(`/api/reports/${reportId}/description`,
                {
                    ...officerOptions,
                    body: {
                        description: "Updated report description"
                    }
                }
            );

            assert.equal(response.status, 200);
        });
    });

    suite("Should be rejected", () => {
        test("reject invalid archive status", async () => {
            const response = await putRequest(`/api/reports/${reportId}/archive`,
                {
                    ...officerOptions,
                    body: {
                        isArchived: 5
                    }
                }
            );

            assert.equal(response.status, 400);
        });

        test("reject missing archive status", async () => {
            const response = await putRequest(`/api/reports/${reportId}/archive`,
                {
                    ...officerOptions,
                    body: {}
                }
            );

            assert.equal(response.status, 400);
        });

        test("reject archive update if report does not exist", async () => {
            const response = await putRequest("/api/reports/1000000000/archive",
                {
                    ...officerOptions,
                    body: {
                        isArchived: 1
                    }
                }
            );

            assert.equal(response.status, 404);
        });

        test("reject empty description", async () => {
            const response = await putRequest(`/api/reports/${reportId}/description`,
                {
                    ...officerOptions,
                    body: {
                        description: "   "
                    }
                }
            );

            assert.equal(response.status, 400);
        });

        test("reject non-string description", async () => {
            const response = await putRequest(`/api/reports/${reportId}/description`,
                {
                    ...officerOptions,
                    body: {
                        description: 123
                    }
                }
            );

            assert.equal(response.status, 400);
        });

        test("reject update if report does not exist", async () => {
            const response = await putRequest("/api/reports/1000000000/status",
                {
                    ...officerOptions,
                    body: {
                        status: "closed"
                    }
                }
            );

            assert.equal(response.status, 404);
        });
    });
});