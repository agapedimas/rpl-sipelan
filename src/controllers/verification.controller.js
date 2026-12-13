const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");

const SubmissionService = require("../services/submission.service");
const VerificationService = require("../services/verification.service");
const Verification = require("../models/verification.model");

/** @type {import("express").RequestHandler} */
async function add(req, res){
    // id petugas / officer yang lagi login
    const verifierId = req.session.accountId;
    // waktu verifikasi dalam ms (unix time stamp)
    const time = Date.now();
    // ketiga hal ini akan diberikan lewat input box dari form
    const { submissionId } = req.params;
    const { status, reason } = req.body;

    // periksa apakah submission id ada atau tidak
    const submission = await SubmissionService.findBySubmissionId(submissionId);

    if (submission == null) { // undifiend or null
        return ResponseUtil.sendApiResponse(res, 404, LanguageUtil.getString(req.session.languageId, "verification.errors.SUBMISSION_NOT_FOUND"));
    }

    const verificationId = await VerificationService.add(status, time, reason, submissionId, verifierId);
    if(verificationId !== null){
        return ResponseUtil.sendApiResponse(res, 201, LanguageUtil.getString(req.session.languageId, "verification.errors.VERIFICATION_SAVED"), { verificationId: verificationId });
    } else {
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "verification.errors.VERIFICATION_SAVE_FAILED"));
    }
}

/** @type {import("express").RequestHandler} */
async function findBySubmissionId(req, res) {
    const { submissionId } = req.params;
    const verification = await VerificationService.findBySubmissionId(submissionId);

    if (verification)
        return ResponseUtil.sendApiResponse(res, 200, null, { verification: verification });
    else
        return ResponseUtil.sendApiResponse(res, 200);
}

module.exports = {
    add,
    findBySubmissionId,
};


// TODO: 
// Note: Saat ini si verification tidak di handle berdasarkann dictrict di query nya, apakah saya harus memperbaikinya mas agape ?