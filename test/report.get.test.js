const {
    test,
    suite,
    assert,
    getRequest
} = require("./main.test");

const citizenCookie = process.env.TEST_CITIZEN_COOKIE;
const citizenOptions = citizenCookie ? { headers: { cookie:citizenCookie } } : {};

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

const volunteerCookie = process.env.TEST_VOLUNTEER_COOKIE;
const volunteerOptions = volunteerCookie ? { headers: { cookie: volunteerCookie } } : {};

const adminCookie = process.env.TEST_ADMIN_COOKIE;
const adminOptions = adminCookie ? { headers: { cookie: adminCookie } } : {};

const debug = false;

// Lewati API report yang terlindungi jika sesi petugas tidak tersedia.
suite("Test GET API reports", {
    skip: officerCookie ? false : "TEST_OFFICER_COOKIE is required."
}, () => {
    const reportId = process.env.TEST_GET_REPORT_ID;
    suite("should be accepted", () => {
        test("list report", async() => {
            const response = await getRequest("/api/report", officerOptions);
            assert.equal(response.status, 200);

            await logging("LIST REPORT", response);
        })

        test("get report by id from citizen", async() => {
            const response = await getRequest(`/api/report/${reportId}`, citizenOptions);
            assert.equal(response.status, 200);

            await logging("REPORT BODY FROM CITIZEN", response);
        })

        test("get report by id from officer", async() => {
            const response = await getRequest(`/api/report/${reportId}`, officerOptions);
            assert.equal(response.status, 200);

            await logging("REPORT BODY FROM OFFICER", response);
        })

        test("get report by id from volunteer", async() => {
            const response = await getRequest(`/api/report/${reportId}`, volunteerOptions);
            assert.equal(response.status, 200);

            await logging("REPORT BODY FROM VOLUNTEER", response);
        })

        test("retrive submission from report", async() => {
            const response = await getRequest(`/api/report/${reportId}/submission`, officerOptions);
            assert.equal(response.status, 200);

            await logging("SUBMISSION THAT CREATE REPORT BODY", response);
        })

        test("retruve report picture", async() => {
            const response = await getRequest(`/api/report/${reportId}/picture`, officerOptions);
            assert.equal(response.status, 200);
        })
    })

    suite("should be rejected", async() => {
        test("reject unauthorized user", async() => {
            const response = await getRequest(`/api/report/${reportId}`, {});
            assert.equal(response.status, 403);

            await logging("UNAUTHORIZED USER", response);
        })

        test("reject invalid report id", async() => {
            const response = await getRequest("/api/report/agape-dimans-ganteng123", officerOptions);
            assert.equal(response.status, 400);

            await logging("REJECT BODY", response);
        })
        
        test("reject retriving submission from invalid report id", async() => {
            const response = await getRequest(`/api/report/agape-dimans-ganteng123/submission`, officerOptions);
            assert.equal(response.status, 400);

            await logging("REJECT BODY", response);
        })
    })
});

async function logging(message, response){
    if(debug){
        const body = await response.json();
        console.log(`\n==== ${message} ==== \n`, body?.data);
    }
}