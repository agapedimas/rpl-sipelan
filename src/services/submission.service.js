const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const ImageUtil = require("../utils/image.util");
const Submission = require("../models/submission.model");
const Report = require("../models/report.model");
const SubmissionRepository = require("../repositories/submission.repository");

/**
 * @param { typeof Submission.prototype.citizenId } citizenId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByCitizenId(citizenId) {
    if (isMissing(citizenId))
        return [];

    return await SubmissionRepository.findAllByCitizenId(citizenId);
}

/**
 * @param { typeof SubmissionListItem.prototype.citizenId } citizenId 
 * @param { string? } query 
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus 
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId 
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(citizenId, query, verificationStatus, disasterTypeId){
    if (isMissing(citizenId))
        return [];

    return await SubmissionRepository.findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(
        citizenId, isMissing(query) ? null : trimString(query), verificationStatus, disasterTypeId
    );
}

/**
 * @param { typeof Submission.prototype.districtId } districtId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByDistrictId(districtId) {
    if (isMissing(districtId))
        return [];

    return await SubmissionRepository.findAllByDistrictId(districtId);
}

/**
 * @param { typeof SubmissionListItem.prototype.districtId } districtId 
 * @param { string? } query 
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus 
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId 
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(districtId, query, verificationStatus, disasterTypeId){
    if (isMissing(districtId))
        return [];

    return await SubmissionRepository.findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(
        districtId, isMissing(query) ? null : trimString(query), verificationStatus, disasterTypeId
    );
}

/**
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByReportId(reportId) {
    if (isMissing(reportId))
        return [];

    return await SubmissionRepository.findAllByReportId(reportId);
}

/**
 * @param { typeof Report.prototype.districtId } districtId
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<Array<SubmissionConsolidationListItem>> }
 */
async function findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId) {
    if (isMissing(districtId) || isMissing(disasterTypeId))
        return [];

    return await SubmissionRepository.findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<Submission?> }
 */
async function findBySubmissionId(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await SubmissionRepository.findBySubmissionId(submissionId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function doesSubmissionExist(submissionId) {
    if (isMissing(submissionId))
        return false;

    return (await SubmissionRepository.findBySubmissionId(submissionId)) != null;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function doesSubmissionExistOrNotArchived(submissionId) {
    if (isMissing(submissionId))
        return false;

    const submission = await SubmissionRepository.findBySubmissionId(submissionId);
    return submission != null && submission.isArchived !== true;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function isSubmissionArchived(submissionId) {
    if (isMissing(submissionId))
        return false;

    return (await SubmissionRepository.findBySubmissionId(submissionId))?.isArchived === true;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.districtId?> }
 */
async function getDistrictId(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await SubmissionRepository.getDistrictId(submissionId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.citizenId?> }
 */
async function getCitizenId(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await SubmissionRepository.getCitizenId(submissionId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.picture> }
 */
async function getPicture(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await SubmissionRepository.getPicture(submissionId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<boolean> }
 */
async function isSubmissionAlreadyAddedToReport(submissionId, reportId) {
    if (isMissing(submissionId) || isMissing(reportId))
        return false;

    return (await SubmissionRepository.getSubmissionIdAndReportIdPair(submissionId, reportId)) != null;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<boolean> }
 */
async function addSubmissionToReport(submissionId, reportId) {
    if (isMissing(submissionId) || isMissing(reportId))
        return false;

    return await SubmissionRepository.addSubmissionToReport(submissionId, reportId);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function removeSubmissionFromReport(submissionId) {
    if (isMissing(submissionId))
        return false;

    return await SubmissionRepository.removeSubmissionFromReport(submissionId);
}

/**
 * @param { typeof Submission.prototype.description } description
 * @param { typeof Submission.prototype.districtId } districtId
 * @param { typeof Submission.prototype.citizenId } citizenId
 * @param { typeof Submission.prototype.disasterTypeId } disasterTypeId
 * @param { Buffer | null } pictureBuffer
 * @returns { Promise<typeof Submission.prototype.id> }
 */
async function add(description, districtId, citizenId, disasterTypeId, pictureBuffer = null) {
    if ([description, districtId, citizenId, disasterTypeId].some(isMissing))
        return null;

    description = trimString(description);
    const processedPictureBuffer = pictureBuffer == null ? null : await ImageUtil.resizeBuffer(pictureBuffer);
    return await SubmissionRepository.add(
        description, Date.now(), processedPictureBuffer,
        districtId, citizenId, disasterTypeId
    );
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Submission.prototype.description } description
 * @param { typeof Submission.prototype.districtId } districtId
 * @param { typeof Submission.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function updateInfo(submissionId, description, districtId, disasterTypeId) {
    if (isMissing(submissionId) || !hasProvidedFields({ description, districtId, disasterTypeId }, ["description", "districtId", "disasterTypeId"]))
        return false;
    if (hasBlankProvidedField({ description, districtId, disasterTypeId }, ["description", "districtId", "disasterTypeId"]))
        return false;

    return await SubmissionRepository.updateInfo(
        submissionId, description == null ? null : trimString(description), districtId, disasterTypeId
    );
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function archive(submissionId) {
    if (isMissing(submissionId))
        return false;

    return await SubmissionRepository.updateArchivedState(submissionId, true);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function unarchive(submissionId) {
    if (isMissing(submissionId))
        return false;

    return await SubmissionRepository.updateArchivedState(submissionId, false);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { Buffer } pictureBuffer
 * @returns { Promise<boolean> }
 */
async function setPicture(submissionId, pictureBuffer) {
    if (isMissing(submissionId) || pictureBuffer == null)
        return false;

    const processedPictureBuffer = await ImageUtil.resizeBuffer(pictureBuffer);
    return await SubmissionRepository.updatePicture(submissionId, processedPictureBuffer);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function removePicture(submissionId) {
    if (isMissing(submissionId))
        return false;

    return await SubmissionRepository.updatePicture(submissionId, null);
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function cancel(submissionId) {
    if (isMissing(submissionId))
        return false;

    return await SubmissionRepository.remove(submissionId);
}

module.exports = {
    findAllByCitizenId,
    findAllByDistrictId,
    findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId,
    findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId,
    findAllByReportId,
    findAllForConsolidationByDistrictIdAndDisasterTypeId,
    findBySubmissionId,
    doesSubmissionExist, doesSubmissionExistOrNotArchived, isSubmissionArchived,
    getDistrictId,
    getCitizenId,
    getPicture,
    isSubmissionAlreadyAddedToReport,
    addSubmissionToReport, removeSubmissionFromReport,
    add,
    updateInfo,
    archive, unarchive,
    setPicture,
    removePicture,
    cancel
};
