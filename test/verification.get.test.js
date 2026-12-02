const {
    test,
    suite,
    assert,
    getRequest,
    postRequest,
    createCookieJar,
    before,
    after,
    deleteRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie:officerCookie } } : null;

suite("GET api verification", () => {
    suite("Should be accepted", () => {
        test("list all verification that verifed by this verifier", async() => {
            const response = await getRequest("/api/verification", officerOptions);
            assert.equal(response.status, 200);
        })
        
        test("list all verification filtered by status verified", async() => {
            const response = await getRequest("/api/verification?status=verified", officerOptions);
            assert.equal(response.status, 200);
        })

        test("list all verification filtered by status rejected", async() => {
            const response = await getRequest("/api/verification?status=rejected", officerOptions);
            assert.equal(response.status, 200);
        })
        
        test("list all verification by submission id", async() => {
            const response = await getRequest("/api/verification/submission/9", officerOptions);
            assert.equal(response.status, 200);
        })
        
        test("find verification by verification id", async() => {
            const response = await getRequest("/api/verification/9", officerOptions);
            assert.equal(response.status, 200);
        })
    })

    suite("Should be rejected", () => {
        test("reject filter status that is not compatible", async() => {
            const response = await getRequest("/api/verification?status=asdfasdfasdf", officerOptions);
            console.log(await response.json());
            assert.ok([400, 401, 402, 403, 404].includes(response.status));
        })
        
        test("reject verification by submission id that is not compatible", async() => {
            const response = await getRequest("/api/verification/submission/123123123123", officerOptions);
            const body = await response.json();

            console.log(body);

            assert.equal(response.status, 404);
            assert.equal(body.message, "Couldnt load the data");
        })
        
        test("reject verification by verification id that is not present in db", async() => {
            const response = await getRequest("/api/verification/999999999999", officerOptions);
            const body = await response.json();

            console.log(body);

            assert.equal(response.status, 404);
            assert.equal(body.message, "Couldnt load the data");
        })
    })
})