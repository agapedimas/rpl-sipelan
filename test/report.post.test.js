const {
    suite,
    test,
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

suite("Test POST API reports", () => {
    let newReportId;

    // teardown
    after(async () => {
        // if (!newReportId) return;

        // const url = `/api/reports/${newReportId}`;
        // const response = await deleteRequest(url, officerOptions);
        // const text = await response.text();

        // console.log("DELETE", url, response.status, text);
        // assert.equal(response.status, 200, `Cleanup failed: ${text}`);
    });

    // BISA DIPASTIKAN INI BERJALAN NORMAL
    test("save new report into db", async () => {
        const response = await postRequest("/api/reports", {
            ...officerOptions,
            body: {
                status: "handlingRequired",
                description: "Terjadi gempa bumi 5 SR di Garut",
                disasterTypeId: 4,
                submissionArray: [1, 2]
            }
        });

        const body = await response.json();
        console.log(body);
        newReportId = body.data?.reportId; // simpan dulu supaya bisa di-cleanup

        assert.equal(response.status, 200, JSON.stringify(body));
        assert.ok(newReportId, "reportId missing from response");
    });
});