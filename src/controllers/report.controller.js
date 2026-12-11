const ResponseUtil = require("../utils/response.util");

const ReportService = require("../services/report.service");
const AccountService = require("../services/account.service");
const SubmissionService = require("../services/submission.service");
const VerificationService = require("../services/verification.service");

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const accountId = req.session.accountId;
    const districtId = await AccountService.getDistrictId(accountId);
    const { status, title, description, disasterTypeId, submissionIds } = req.body;

    // get the reportId that is added
    const reportId = await ReportService.add(status, title, description, disasterTypeId, districtId, submissionIds);

    // Jangan kirim respons sukses jika report atau relasi submission gagal disimpan.
    if (reportId == null)
        return ResponseUtil.sendApiResponse(res, 500, "Could not save report.");
    else 
        return ResponseUtil.sendApiResponse(res, 200, null, { reportId: reportId });
}

/** 
 * Bertindak sebagai dispatcher /api/report
 * @type {import("express").RequestHandler} 
 * */
async function find(req, res) {
    const accountId = req.session.accountId;
    const accountRole = await AccountService.getRole(accountId);
    const { districtId, query, status, disasterTypeId } = req.query;

    const reports = 
        await ReportService
            .findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId(
                districtId, query, status, disasterTypeId,
                // Only Officers can view archived reports
                accountRole === "officer" ? true : false
            );
    return ResponseUtil.sendApiResponse(res, 200, null, { reports });
}

/** @type {import("express").RequestHandler} */
async function findByReportId(req, res) {
    const reportId = req.params.reportId;
    const report = await ReportService.findByReportId(reportId);
    return ResponseUtil.sendApiResponse(res, 200, null, { report: report });
}

/** @type {import("express").RequestHandler} */
async function getSuggestion(req, res) {
    const { query, districtId, disasterTypeId } = req.query;
    const report = await ReportService.getSuggestion(query, districtId, disasterTypeId);
    return ResponseUtil.sendApiResponse(res, 200, null, { report: report });
}

/** @type {import("express").RequestHandler} */
async function getPicture(req, res) {
    const { reportId } = req.params;

    // Get picture from first verified and unarchived submission of report
    const submissionIds = await ReportService.getSubmissionIds(reportId);
    for (const submissionId of submissionIds) {
        if (
            await SubmissionService.isSubmissionArchived(submissionId) === true || 
            await VerificationService.isSubmissionVerified(submissionId) === false
        ) {
            continue;
        }

        const pictureBuffer = await SubmissionService.getPicture(submissionId);
    
        if (pictureBuffer != null) {
            res.header("Content-Type", "image/png");
            return ResponseUtil.sendBufferResponse(res, pictureBuffer);
        }
    }
    
    return ResponseUtil.sendApiResponse(res, 404, "Report picture is not found.");
}

/** @type {import("express").RequestHandler} */
async function archive(req, res) {
    const reportId = req.params.reportId;
    const isSuccess = await ReportService.updateArchivedState(reportId, true);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, "Something went wrong");
}
/** @type {import("express").RequestHandler} */
async function unarchive(req, res) {
    const reportId = req.params.reportId;
    const isSuccess = await ReportService.updateArchivedState(reportId, false);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, "Something went wrong");
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    const reportId = req.params.reportId;
    const { title, description, status, submissionIds } = req.body;

    if (submissionIds) {
        const isSubmissionsUpdated = await ReportService.setSubmissionToBePartOfReport(reportId, submissionIds);
        if (isSubmissionsUpdated == false)
            return ResponseUtil.sendApiResponse(res, 500, "Unable to update submission consolidation.");
    }
    const isUpdateSuccess = await ReportService.updateInfo(reportId, { title, description, status });

    if (isUpdateSuccess)
        return ResponseUtil.sendApiResponse(res, 200, "Report updated.");
    else
        return ResponseUtil.sendApiResponse(res, 500, "Something went wrong.");
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const reportId = req.params.reportId;
    const isSuccess = await ReportService.remove(reportId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200, "Report removed");
    else
        return ResponseUtil.sendApiResponse(res, 500, "Something went wrong");
}

module.exports = {
    add,
    getPicture,
    find, findByReportId, 
    getSuggestion,
    archive, unarchive, 
    updateInfo,
    remove
};