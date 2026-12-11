const { isMissing, trimString } = require("../utils/serviceInput.util");
const Verification = require("../models/verification.model");
const VerificationRepository = require("../repositories/verification.repository");

/**
 * Insert a brand new verification record
 * @param { typeof Verification.prototype.status } status 
 * @param { typeof Verification.prototype.time } time 
 * @param { typeof Verification.prototype.reason } reason 
 * @param { typeof Verification.prototype.submissionId } submissionId 
 * @param { typeof Verification.prototype.verifierId } verifierId 
 * @returns { Promise<typeof Verification.prototype.id> }
 */
async function add(status, time, reason, submissionId, verifierId) {
    if (isMissing(status) || isMissing(time) || isMissing(submissionId) || isMissing(verifierId))
        return null;

    return await VerificationRepository.add(trimString(status), time, isMissing(reason) ? null : trimString(reason), submissionId, verifierId);
}

/**
 * Get all of the verification records that matched with the given submission id
 * @param { typeof Verification.prototype.submissionId } submissionId 
 * @returns { Promise<Verification?> }
 */
async function findBySubmissionId(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await VerificationRepository.findBySubmissionId(submissionId);
}

/**
 * @param { typeof Verification.prototype.submissionId } submissionId 
 * @returns { Promise<boolean> }
 */
async function isSubmissionVerifiedOrRejected(submissionId) {
    if (isMissing(submissionId))
        return false;

    return (await VerificationRepository.findBySubmissionId(submissionId)) != null;
}

/**
 * @param { typeof Verification.prototype.submissionId } submissionId 
 * @returns { Promise<boolean> }
 */
async function isSubmissionVerified(submissionId) {
    if (isMissing(submissionId))
        return false;

    return (await VerificationRepository.findBySubmissionId(submissionId))?.status === "verified";
}

module.exports = {
    findBySubmissionId,
    isSubmissionVerifiedOrRejected, isSubmissionVerified,
    add
};
