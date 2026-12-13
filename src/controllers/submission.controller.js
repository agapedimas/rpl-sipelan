const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");

const ReportService = require("../services/report.service");
const SubmissionService = require("../services/submission.service");

/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { districtId, query, verificationStatus, disasterTypeId } = req.query;

    const submissions = await SubmissionService.findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(districtId, query, verificationStatus, disasterTypeId);

    return ResponseUtil.sendApiResponse(
        res, 200, null, { submissions: submissions }
    );
}

/** @type {import("express").RequestHandler} */
async function findAllByCitizenId(req, res) {
    const citizenId = req.session.accountId;
    const { query, verificationStatus, disasterTypeId } = req.query;

    const submissions = await SubmissionService.findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(citizenId, query, verificationStatus, disasterTypeId);

    return ResponseUtil.sendApiResponse(
        res, 200, null, { submissions: submissions }
    );
}

/** @type {import("express").RequestHandler} */
async function findAllByReportId(req, res) {
    const { reportId } = req.params;

    const submissions = await SubmissionService.findAllByReportId(reportId);

    return ResponseUtil.sendApiResponse(res, 200, null, { submissions: submissions });
}

/** @type {import("express").RequestHandler} */
async function findAllForConsolidationByDistrictIdAndDisasterTypeId(req, res) {
    const { districtId, disasterTypeId } = req.query;

    const submissions = await SubmissionService.findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId);

    return ResponseUtil.sendApiResponse(res, 200, null, { submissions: submissions });
}

/** @type {import("express").RequestHandler} */
async function findBySubmissionId(req, res) {
    const { submissionId } = req.params;

    const submission = await SubmissionService.findBySubmissionId(submissionId);

    if (submission == null)
        return ResponseUtil.sendApiResponse(res, 404, LanguageUtil.getString(req.session.languageId, "submission.errors.SUBMISSION_NOT_FOUND"));

    return ResponseUtil.sendApiResponse(
        res, 200, null, { submission: submission }
    );
}

/** @type {import("express").RequestHandler} */
async function getPicture(req, res) {
    const { submissionId } = req.params;

    const pictureBuffer = await SubmissionService.getPicture(submissionId);

    if (pictureBuffer != null) {
        res.header("Content-Type", "image/png");
        return ResponseUtil.sendBufferResponse(res, pictureBuffer);
    }
    else {
        return ResponseUtil.sendApiResponse(res, 404, LanguageUtil.getString(req.session.languageId, "submission.errors.SUBMISSION_PICTURE_NOT_FOUND"));
    }
}


/** @type {import("express").RequestHandler} */
async function addSubmissionToReport(req, res) {
    const { submissionId } = req.params;
    const { reportId } = req.body;
    const isSuccess = await SubmissionService.addSubmissionToReport(submissionId, reportId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 201);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function removeSubmissionFromReport(req, res) {
    const { submissionId } = req.params;
    const isSuccess = await SubmissionService.removeSubmissionFromReport(submissionId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const citizenId = req.session.accountId;
    let { description, districtId, disasterTypeId, reportId } = req.body;

    // If user follow up official report,
    // make sure submission's data matches with report
    if (reportId) {
        const report = await ReportService.findByReportId(reportId);
        districtId = report.districtId;
        disasterTypeId = report.disasterTypeId;
    }

    const submissionId = await SubmissionService.add(description, districtId, citizenId, disasterTypeId);

    if (submissionId == null)
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));

    if (reportId) {
        const isSuccess = await SubmissionService.addSubmissionToReport(submissionId, reportId);
        if (isSuccess == false)
            return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.SUBMISSION_ADD_TO_REPORT_FAILED"));
    }

    return ResponseUtil.sendApiResponse(res, 201, null, { submissionId: submissionId });
}


/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    const { submissionId } = req.params;
    let { description, districtId, disasterTypeId } = req.body;

    // Don't update districtId and disasterTypeId if this Submission is already connected to Official Report
    const report = await ReportService.findBySubmissionId(submissionId);
    if (report) {
        districtId = null;
        disasterTypeId = null;
    }

    const isSuccess = await SubmissionService.updateInfo(submissionId, description, districtId, disasterTypeId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function archive(req, res) {
    const { submissionId } = req.params;
    const isSuccess = await SubmissionService.archive(submissionId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function unarchive(req, res) {
    const { submissionId } = req.params;
    const isSuccess = await SubmissionService.unarchive(submissionId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}


/** @type {import("express").RequestHandler} */
async function cancel(req, res) {
    const { submissionId } = req.params;

    const isSuccess = await SubmissionService.cancel(submissionId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}


/** @type {import("express").RequestHandler} */
async function setPicture(req, res) {
    const { submissionId } = req.params;
    const pictureBuffer = req.files?.file?.data;

    // File harus ada
    if (pictureBuffer == null)
        return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "submission.errors.FILE_REQUIRED"));

    const isSuccess = await SubmissionService.setPicture(submissionId, pictureBuffer);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 201);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}


/** @type {import("express").RequestHandler} */
async function removePicture(req, res) {
    const { submissionId } = req.params;
    const isSuccess = await SubmissionService.removePicture(submissionId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "submission.errors.UNKNOWN"));
}

module.exports = {
    find,
    findAllByCitizenId,
    findAllByReportId,
    findAllForConsolidationByDistrictIdAndDisasterTypeId,
    findBySubmissionId,
    getPicture,
    addSubmissionToReport, removeSubmissionFromReport,
    add,
    updateInfo,
    archive, unarchive,
    cancel,
    setPicture, removePicture
};