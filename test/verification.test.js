const {
    test,
    suite,
    before,
    assert,
    getRequest,
    postRequest
} = require("./main.test");

const volunteerCookie = process.env.TEST_VOLUNTEER_COOKIE;
const volunteerOptions = volunteerCookie ? { headers: { cookie: volunteerCookie } } : {};

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

const submissionId = process.env.TEST_GET_VERIFICATION_SUBMISSION_ID;

// Endpoint verification hanya bisa diuji dengan sesi petugas yang valid.
suite("GET api verification", {
    skip: officerCookie ? false : "TEST_OFFICER_COOKIE is required."
}, () => {

    suite("Should be accepted", () => {
        test("get verification status for submission by its id from officer", async() => {
            const response = await getRequest(`/api/verification/${submissionId}`, officerOptions);
            assert.ok(response.status)
        })

        test("get verification status for submission by its id from volunteer", async() => {
            const response = await getRequest(`/api/verification/${submissionId}`, volunteerOptions);
            assert.ok(response.status);
        })

        test("verify submission id from officer", async() => {
            const submissionId = process.env.TEST_POST_VERIFICATION_SUBMISSION_ID_OFFICER;

            const response = await postRequest(`/api/verification/${submissionId}`,
                {
                    ...officerOptions,
                    body: {
                        status: "rejected",
                        reason: "Terlalu nyawit mas nya"
                    }
                }
            );

            assert.ok(response.status);
        })

        test("verify submission id from volunteer", async() => {
            const submissionId = process.env.TEST_POST_VERIFICATION_SUBMISSION_ID_VOLUNTEER;
            const response = await postRequest(`/api/verification/${submissionId}`,
                {
                    ...volunteerOptions,
                    body: {
                        status: "rejected",
                        reason: "Terlalu nyawit mas nya"
                    }
                }
            );

            assert.ok(response.status);
        })
    })

    suite("Should be rejected", () => {
        test("reject unauthorized user", async() => {
            const response = await getRequest(`/api/verification/${submissionId}`, {});
            assert.notEqual(response.status, 200);
        })

        test("reject invalid submission id when retriving", async() => {
            const response = await getRequest("/api/verification/agape-dimas-ganteng-banget", officerOptions);
            assert.notEqual(response.status, 200);
        })

        test("reject invalid id for verification", async() => {
            const response = await postRequest(`/api/verification/kamu-gila`,
                {
                    ...officerOptions,
                    body: {
                        status: "rejected",
                        reason: "Terlalu nyawit mas nya"
                    }
                }
            );
            assert.notEqual(response.status, 200);
        })
    })
})