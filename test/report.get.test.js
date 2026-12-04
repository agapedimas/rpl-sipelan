const {
    test,
    suite,
    assert,
    getRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

// Lewati API report yang terlindungi jika sesi petugas tidak tersedia.
suite("Test GET API reports", {
    skip: officerCookie ? false : "TEST_OFFICER_COOKIE is required."
}, () => {

    suite("should be accepted", () => {
        test("list report", async() => {
            const response = await getRequest("/api/reports", officerOptions);
            assert.equal(response.status, 200);

            const body = await response.json();
            assert.ok(Array.isArray(body.data?.data));
            assert.ok(body.data.data.every(report => typeof report.title === "string"));
        })

        test("list reports with status closed", async() => {
            const response = await getRequest("/api/reports?status=closed", officerOptions);
            assert.equal(response.status, 200);
        })

        test("list reports with status handlingRequired", async() => {
            const response = await getRequest("/api/reports?status=handlingRequired", officerOptions);
            assert.equal(response.status, 200);
        })
    
        test("list report by disaster type id", async() => {
            const disasterTypeId = 5;
            const response = await getRequest(`/api/reports/disaster/${disasterTypeId}`, officerOptions);
            assert.equal(response.status, 200);
        })
    
        test("list report by isArchived status false", async() => {
            const response = await getRequest("/api/reports/archive?status=false", officerOptions);
            assert.equal(response.status, 200);
        })
    
        test("list report by archived status true", async() => {
            const response = await getRequest("/api/reports/archive?status=true", officerOptions);
            assert.equal(response.status, 200);
        })
    
        test("list report by time in milis", async() => {
            const ms = 1795100000;
            const response = await getRequest(`/api/reports/time?milis=${ms}`, officerOptions);
            assert.equal(response.status, 200);
        })
    
        test("get report by report id", async(t) => {
            // Ambil ID dari district petugas, bukan mengasumsikan ID tertentu.
            const listResponse = await getRequest("/api/reports", officerOptions);
            assert.equal(listResponse.status, 200);

            const listBody = await listResponse.json();
            const report = listBody.data?.data?.[0];
            if (!report) {
                return t.skip("No report is available in the officer's district.");
            }

            const reportId = report.id;
            const response = await getRequest(`/api/reports/${reportId}`, officerOptions);
            assert.equal(response.status, 200);

            const body = await response.json();
            assert.equal(typeof body.data?.report?.title, "string");
        })
    })

    suite("should be OK, but display nothing on the screen", async() => {
        test("list reports by time in milis should be ok, if the data is not in the db", async () => {
            const ms = 1123;

            const response = await getRequest(`/api/reports/time?milis=${ms}`,officerOptions);
            const body = await response.json();

            assert.equal(response.status, 200);
            assert.equal(body.message, "No reports found");
        });
        
        test("get report by report id, but the id is not in the database or id missmatch", async() => {
            const reportId = 1000000000;
            const response = await getRequest(`/api/reports/${reportId}`, officerOptions);
            
            const body = await response.json();
            
            assert.equal(response.status, 404);
            assert.equal(body.message, "No reports found");
        })
    })

    suite("should be rejected", async() => {
        test("list reports should be rejected if archive status is blank", async () => {
            const response = await getRequest("/api/reports/archive", officerOptions);

            assert.equal(response.status, 400);
        });
    
        test("list reports should be rejecet if the isArhchive status is not compatible", async() => {
            const response = await getRequest("/api/reports/archive?status=12341243234asdfasdf", officerOptions);

            assert.equal(response.status, 400);
        })
    })
});