const {
    suite,
    test,
    after,
    assert,
    getRequest,
    postRequest,
    deleteRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};
const testDistrictId = Number(process.env.TEST_REPORT_DISTRICT_ID);

// Gunakan submission khusus yang belum dipakai agar test tidak mengubah data lain.
const submissionIds = (process.env.TEST_POST_REPORT_SUBMISSION_IDS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .map(Number);

const validSubmissionIds = submissionIds.length > 0 &&
    submissionIds.every(id => Number.isSafeInteger(id) && id > 0);

const validDistrictId = Number.isSafeInteger(testDistrictId) && testDistrictId > 0;

// POST membuat record baru, jadi jalankan hanya dengan cookie dan data khusus.
suite("Test POST API reports", {
    skip: !officerCookie ? "TEST_OFFICER_COOKIE is required." : !validSubmissionIds ? 
        "Set TEST_REPORT_SUBMISSION_IDS to unused submission IDs." : !validDistrictId ?
            "Set TEST_REPORT_DISTRICT_ID to the officer's district ID." : false
}, () => {
    suite("should be accepted", () => {
        test("save new report into database", async(t) => {
            const disasterTypeId = process.env.TEST_DISASTER_TYPE_ID;

            if (!disasterTypeId) {
                return t.skip("Disaster type id nya isi dulu bro");
            }
    
            const response = await postRequest("/api/report", {
                ...officerOptions,
                body: {
                    status: "handlingRequired",
                    title: "Waduh gawat banget nih si testing",
                    description: "Testing petaka 😿 T_T",
                    districtId: testDistrictId,
                    disasterTypeId: disasterTypeId,
                    submissionIds
                }
            });
    
            const body = await response.json();
            const newReportId = body.data?.reportId;
    
            assert.equal(response.status, 200, JSON.stringify(body));
            assert.ok(newReportId, "Report nya gagal brokk");
    
            const reportResponse = await getRequest(`/api/report/${newReportId}`, officerOptions);
            const reportBody = await reportResponse.json();

            assert.equal(reportResponse.status, 200);
            assert.equal(reportBody.data?.report?.title, "Waduh gawat banget nih si testing");
        });
    })

    suite("should be rejected", () => {
        test("reject missing fields", async () => {
            const response = await postRequest("/api/report", {
                ...officerOptions,
                body: {
                    status: "handlingRequired",
                    description: "Aduh ada field yang gk terisi"
                }
            });

            assert.notEqual(response.status, 200);
        });

        test("reject if officer and submission had different district", async(t) => {
            const disasterTypeId = process.env.TEST_DISASTER_TYPE_ID;
    
            const response = await postRequest("/api/report", {
                ...officerOptions,
                body: {
                    status: "handlingRequired",
                    title: "Waduh gawat banget nih si testing",
                    description: "Testing petaka 😿 T_T",
                    disasterTypeId: disasterTypeId,
                    submissionIds: [11]
                }
            });
    
            assert.equal(response.status, 403);
        });
    })  
});