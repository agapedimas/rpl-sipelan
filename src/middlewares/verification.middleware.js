const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const VerificationService = require("../services/verification.service");
const AccountService = require("../services/account.service");
const SubmissionService = require("../services/submission.service");

/**
 * Validate verification fields before district and duplicate checks query the database.
 * @type {import("express").RequestHandler}
 */
function validateVerificationInput(req, res, next) {
    const { submissionId } = req.params;
    const { status, reason } = req.body;

    // Validasi lebih awal agar request tidak valid tidak memicu query lanjutan.
    if (ValidatorUtil.areFieldsEmpty([status, submissionId])) {
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "verification.errors.required_fields"));
    }

    if (!["verified", "rejected"].includes(status)) {
        return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "verification.errors.invalid_status"));
    }

    if (status === "rejected") {
        if (typeof reason !== "string") {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "verification.errors.reason_must_be_text"));
        }
    }

    return next();
}
/**
 * check akses ke lokasi district
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const { submissionId } = req.params;
    // ambil account id dari session
    const accountId = req.session.accountId;
    // asumsikan district id diambli dari session, karena akan kepakai di banyak page contoh: submission, report, verification
    // sehingga butuh simpan data waktu satu kali sesi jabat tangan, supaya tidak selalu hit db
    const accountDistrictId = await AccountService.getDistrictId(accountId);
    const submission = await SubmissionService.findBySubmissionId(submissionId);

    if (submission.districtId !== accountDistrictId)
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "general.errors.district_access_denied"));
    
    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDistrictOrOwnerAccess(req, res, next) {
    const { submissionId } = req.params;
    const accountId = req.session.accountId;
    const accountDistrictId = await AccountService.getDistrictId(accountId);
    const submission = await SubmissionService.findBySubmissionId(submissionId);

    // Give access for Report Submission's owner
    if (submission.citizenId == accountId)
        return next();

    // Make sure that Officers and Volunteers are only allowed to access submission on their district
    if (submission.districtId !== accountDistrictId)
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "general.errors.district_access_denied"));
    
    return next();
}

/**
 * check apakah sudah pernah diverifikasi submission ini sebelumnya
 * @type {import("express").RequestHandler}
 * @returns 
 */
async function checkIsVerifiedBefore(req, res, next) {
    // ambil submissionId
    const { submissionId } = req.params;
    const verification = await VerificationService.findBySubmissionId(submissionId);

    if (verification != null)
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "verification.errors.already_verified"));
    
    return next();
}

module.exports = {
    validateVerificationInput,
    checkDistrictAccess, 
    checkDistrictOrOwnerAccess,
    checkIsVerifiedBefore
};