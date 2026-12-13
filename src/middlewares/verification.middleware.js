const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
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
        return ResponseUtil.sendApiResponse(
            res, 422, LanguageUtil.getString(req.session.languageId, "verification.errors.VERIFICATION_FIELDS_REQUIRED")
        );
    }

    if (!["verified", "rejected"].includes(status)) {
        return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "verification.errors.INVALID_VERIFICATION_STATUS"));
    }

    if (status === "rejected") {
        if (typeof reason !== "string") {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "verification.errors.REASON_MUST_BE_STRING"));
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

    if(!submission) return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "verification.errors.BAD_REQUEST"));

    if (submission.districtId !== accountDistrictId)
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "verification.errors.DISTRICT_ACCESS_FORBIDDEN"));
    
    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDistrictOrOwnerAccess(req, res, next) {
    const { submissionId } = req.params;
    const accountId = req.session.accountId;
    const accountDistrictId = await AccountService.getDistrictId(accountId);
    const submission = await SubmissionService.findBySubmissionId(submissionId);

    // Give access for Report Submission's owner
    if(!submission) return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "verification.errors.BAD_REQUEST"));

    if (submission.citizenId == accountId)
        return next();

    // Make sure that Officers and Volunteers are only allowed to access submission on their district
    if (submission.districtId !== accountDistrictId)
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "verification.errors.DISTRICT_ACCESS_FORBIDDEN"));
    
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
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "verification.errors.SUBMISSION_ALREADY_VERIFIED"));
    
    return next();
}

module.exports = {
    validateVerificationInput,
    checkDistrictAccess, 
    checkDistrictOrOwnerAccess,
    checkIsVerifiedBefore
};