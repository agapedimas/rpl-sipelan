const {
    test,
    suite,
    assert,
    getRequest,
    postRequest,
    createCookieJar,
    before,
    after
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie:officerCookie } } : null;

suite("POST api verification", () => {
    let cookieJar;
    let newVerificationId;

    test("save new verification", async () => {
        // const response = await postRequest("/api/verification", {
        //     cookieJar,
        //     body: { status: "verified", reason: "TESTING AJAAA", submissionId: 11 }
        // });

        // const body = await response.json();
        // console.log("save status", response.status, body);

        // assert.ok([200, 201].includes(response.status), JSON.stringify(body));
        // newVerificationId = body.data?.verificationId;
        // assert.ok(newVerificationId, "verificationId tidak ada di response");
    });

    test("reject verification because empty body or incomplete body", async () => {
        const response = await postRequest("/api/verification", { ...officerOptions, body: {} });
        assert.ok([400, 401, 402, 403, 404].includes(response.status));
    });

    test("reject verification because the submission verification status had the same value", async() => {
        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {
                status: "verified",
                reason: "TEST REJECT",
                submissionId: 9
            }
        });

        assert.ok([400, 401, 402, 403, 404].includes(response.status));
    })
});