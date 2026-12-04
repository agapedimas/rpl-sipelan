const {
    test,
    suite,
    before,
    assert,
    getRequest,
    postRequest
} = require("./main.test");

const officerCookie = process.env.TEST_OFFICER_COOKIE;
const officerOptions = officerCookie ? { headers: { cookie: officerCookie } } : {};

// Pastikan akses anonim ditolak tanpa memerlukan data di database.
test("unauthenticated users cannot create verifications", async () => {
    const response = await postRequest("/api/verification", {
        body: {}
    });

    assert.equal(response.status, 403);
});

suite("POST api verification with officer access", {
    skip: officerCookie ? false : "TEST_OFFICER_COOKIE is required."
}, () => {
    let previouslyVerifiedSubmissionId;

    before(async () => {
        // Ambil submission yang sudah diverifikasi untuk menguji penolakan duplikat.
        const response = await getRequest("/api/verification", officerOptions);
        assert.equal(response.status, 200);

        const body = await response.json();
        previouslyVerifiedSubmissionId =
            body.data?.verifications?.[0]?.submissionId;
    });

    test("reject verification with missing fields", async () => {
        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {}
        });

        assert.equal(response.status, 422);
    });

    test("reject unsupported verification status", async () => {
        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {
                status: "pending",
                reason: "Test reason",
                submissionId: 9
            }
        });

        assert.equal(response.status, 400);
    });

    test("reject empty verification reason", async () => {
        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {
                status: "verified",
                reason: "   ",
                submissionId: 9
            }
        });

        assert.equal(response.status, 422);
    });

    test("reject non-string verification reason", async () => {
        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {
                status: "verified",
                reason: 123,
                submissionId: 9
            }
        });

        assert.equal(response.status, 400);
    });

    test("reject verification of an already reviewed submission", async t => {
        if (previouslyVerifiedSubmissionId == null) {
            return t.skip("No reviewed submission is available for this officer.");
        }

        const response = await postRequest("/api/verification", {
            ...officerOptions,
            body: {
                status: "rejected",
                reason: "Duplicate verification test",
                submissionId: previouslyVerifiedSubmissionId
            }
        });

        assert.equal(response.status, 403);
    });
});
