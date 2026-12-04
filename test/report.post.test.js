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
// Gunakan submission khusus yang belum dipakai agar test tidak mengubah data lain.
const submissionIds = (process.env.TEST_REPORT_SUBMISSION_IDS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean)
    .map(Number);
const validSubmissionIds = submissionIds.length > 0 &&
    submissionIds.every(id => Number.isSafeInteger(id) && id > 0);

// POST membuat record baru, jadi jalankan hanya dengan cookie dan data khusus.
suite("Test POST API reports", {
    skip: !officerCookie
        ? "TEST_OFFICER_COOKIE is required."
        : !validSubmissionIds
            ? "Set TEST_REPORT_SUBMISSION_IDS to unused submission IDs."
            : false
}, () => {
    let newReportId;

    after(async () => {
        // Hapus report yang dibuat test agar tidak meninggalkan data.
        if (!newReportId) return;

        const response = await deleteRequest(
            `/api/reports/${newReportId}`,
            officerOptions
        );
        assert.equal(response.status, 200, "Failed to clean up test report.");
    });

    test("save new report into db", async t => {
        const disasterTypesResponse = await getRequest("/api/disaster-type/active");
        assert.equal(disasterTypesResponse.status, 200);

        const disasterTypesBody = await disasterTypesResponse.json();
        const disasterTypeId = disasterTypesBody.data?.disasterTypes?.[0]?.id;
        if (disasterTypeId == null) {
            return t.skip("No active disaster type is available.");
        }

        const response = await postRequest("/api/reports", {
            ...officerOptions,
            body: {
                status: "handlingRequired",
                title: "Gempa bumi di Garut",
                description: "Terjadi gempa bumi 5 SR di Garut",
                disasterTypeId,
                submissionArray: submissionIds
            }
        });

        const body = await response.json();
        newReportId = body.data?.reportId;

        assert.equal(response.status, 200, JSON.stringify(body));
        assert.ok(newReportId, "reportId missing from response");

        const reportResponse = await getRequest(`/api/reports/${newReportId}`, officerOptions);
        const reportBody = await reportResponse.json();
        assert.equal(reportResponse.status, 200);
        assert.equal(reportBody.data?.report?.title, "Gempa bumi di Garut");
    });

    test("reject missing report title", async () => {
        const response = await postRequest("/api/reports", {
            ...officerOptions,
            body: {
                status: "handlingRequired",
                description: "Report title is required",
                disasterTypeId: 1,
                submissionArray: [1]
            }
        });

        assert.equal(response.status, 422);
    });
});