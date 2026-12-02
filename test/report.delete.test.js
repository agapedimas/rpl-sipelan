const {
    test,
    suite,
    before,
    after,
    assert,
    getRequest,
    postRequest,
    deleteRequest,
    createCookieJar
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie:officerCookie } } : null;

suite("Test DELETE API reports", () => {
    let newReportId;
    let isDeleted = false;

    before(async () => {
        // // create a record that wants to be deleted
        // const res = await postRequest("/api/reports", {
        //     ...officerOptions,
        //     body: {
        //         isArchived: 0,
        //         status: "handlingRequired",
        //         description: "Temporary report for DELETE test",
        //         disasterTypeId: 4,
        //         submissionArray: [11, 12]
        //     }
        // });
        // const body = await res.json();
        // console.log("body: "+ JSON.stringify(body.data));
        
        // newReportId = body.data?.reportId;

        // assert.equal(res.status, 200, JSON.stringify(body));
        // assert.ok(newReportId, "reportId missing from response");
    });

    after(async () => {
        // if (!newReportId || isDeleted) return;

        // const response = await deleteRequest(`/api/reports/${newReportId}`, officerOptions);
        // assert.equal(response.status, 200, `Cleanup failed for report ${newReportId}`);
    });

    test("delete report from database", async () => {
        const response = await deleteRequest(`/api/reports/${newReportId}`, officerOptions);
        const body = await response.json();
        console.log(body);
        assert.equal(response.status, 200);
        isDeleted = true;

        const check = await getRequest(`/api/reports/${newReportId}`, officerOptions);
        assert.equal(check.status, 404);
    });

    test("reject deletion if report does not exist", async () => {
        const response = await deleteRequest("/api/reports/1000000000", officerOptions);
        assert.equal(response.status, 404);
    });
});