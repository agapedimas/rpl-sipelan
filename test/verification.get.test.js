const {
    test,
    suite,
    before,
    assert,
    getRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

// Endpoint verification hanya bisa diuji dengan sesi petugas yang valid.
suite("GET api verification", {
    skip: officerCookie ? false : "TEST_OFFICER_COOKIE is required."
}, () => {
    let knownVerification;

    before(async () => {
        // Pakai verification yang benar-benar dimiliki sesi petugas ini.
        const response = await getRequest("/api/verification", officerOptions);
        assert.equal(response.status, 200);

        const body = await response.json();
        knownVerification = body.data?.verifications?.[0];
    });

    suite("Should be accepted", () => {
        test("list all verification that verifed by this verifier", async() => {
            const response = await getRequest("/api/verification", officerOptions);
            assert.equal(response.status, 200);
        })
        
        test("list all verification filtered by status verified", async() => {
            const response = await getRequest("/api/verification?status=verified", officerOptions);
            assert.equal(response.status, 200);
        })

        test("list all verification filtered by status rejected", async(t) => {
            const response = await getRequest("/api/verification?status=rejected", officerOptions);
            if (response.status === 404) {
                // API memakai 404 untuk filter tanpa hasil; itu bukan kegagalan test.
                const body = await response.json();
                assert.equal(body.message, "Couldnt load the data");
                return t.skip("No rejected verifications are available.");
            }

            assert.equal(response.status, 200);
        })
        
        test("list all verification by submission id", async(t) => {
            if (!knownVerification) {
                return t.skip("No verification is available for this officer.");
            }

            const response = await getRequest(
                `/api/verification/submission/${knownVerification.submissionId}`,
                officerOptions
            );
            assert.equal(response.status, 200);
        })
        
        test("find verification by verification id", async(t) => {
            if (!knownVerification) {
                return t.skip("No verification is available for this officer.");
            }

            const response = await getRequest(
                `/api/verification/${knownVerification.id}`,
                officerOptions
            );
            assert.equal(response.status, 200);
        })
    })

    suite("Should be rejected", () => {
        test("reject filter status that is not compatible", async() => {
            const response = await getRequest("/api/verification?status=asdfasdfasdf", officerOptions);
            assert.equal(response.status, 400);
        })
        
        test("reject verification by submission id that is not compatible", async() => {
            const response = await getRequest("/api/verification/submission/123123123123", officerOptions);
            const body = await response.json();

            assert.equal(response.status, 404);
            assert.equal(body.message, "Couldnt load the data");
        })
        
        test("reject verification by verification id that is not present in db", async() => {
            const response = await getRequest("/api/verification/999999999999", officerOptions);
            const body = await response.json();

            assert.equal(response.status, 404);
            assert.equal(body.message, "Couldnt load the data");
        })
    })
})