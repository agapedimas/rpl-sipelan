const ImageUtil = require("../utils/image.util");
const Submission = require("../models/submission.model");
const Report = require("../models/report.model");
const SubmissionRepository = require("../repositories/submission.repository");

/**
 * @param { typeof Submission.prototype.citizenId } citizenId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByCitizenId(citizenId) {
    const submissions = await SubmissionRepository.findAllByCitizenId(citizenId);
    return submissions;
}

/**
 * @param { typeof SubmissionListItem.prototype.citizenId } citizenId 
 * @param { string? } query 
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus 
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId 
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(citizenId, query, verificationStatus, disasterTypeId){
    const submissions = await SubmissionRepository.findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(citizenId, query, verificationStatus, disasterTypeId);
    return submissions;
}

/**
 * @param { typeof Submission.prototype.districtId } districtId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByDistrictId(districtId) {
    const submissions = await SubmissionRepository.findAllByDistrictId(districtId);
    return submissions;
}

/**
 * @param { typeof SubmissionListItem.prototype.districtId } districtId 
 * @param { string? } query 
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus 
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId 
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(districtId, query, verificationStatus, disasterTypeId){
    const submissions = await SubmissionRepository.findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(districtId, query, verificationStatus, disasterTypeId);
    return submissions;
}

/**
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<Array<Submission>> }
 */
async function findAllByReportId(reportId) {
    const submissions = await SubmissionRepository.findAllByReportId(reportId);
    return submissions;
}

/**
 * @param { typeof Report.prototype.districtId } districtId
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<Array<SubmissionConsolidationListItem>> }
 */
async function findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId) {
    const submissions = await SubmissionRepository.findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId);
    return submissions;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<Submission?> }
 */
async function findBySubmissionId(submissionId) {
    const submission = await SubmissionRepository.findBySubmissionId(submissionId);
    return submission;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function doesSubmissionExist(submissionId) {
    const submission = await SubmissionRepository.findBySubmissionId(submissionId);
    return submission !== null;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function doesSubmissionExistOrNotArchived(submissionId) {
    const submission = await SubmissionRepository.findBySubmissionId(submissionId);
    return submission?.isArchived !== true;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function isSubmissionArchived(submissionId) {
    const submission = await SubmissionRepository.findBySubmissionId(submissionId);
    return submission.isArchived;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.districtId?> }
 */
async function getDistrictId(submissionId) {
    const submission = await SubmissionRepository.getDistrictId(submissionId);
    return submission;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.citizenId?> }
 */
async function getCitizenId(submissionId) {
    const submission = await SubmissionRepository.getCitizenId(submissionId);
    return submission;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.picture> }
 */
async function getPicture(submissionId) {
    const picture = await SubmissionRepository.getPicture(submissionId);
    return picture;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<boolean> }
 */
async function isSubmissionAlreadyAddedToReport(submissionId, reportId) {
    const result = await SubmissionRepository.getSubmissionIdAndReportIdPair(submissionId, reportId);
    return result != null;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<boolean> }
 */
async function addSubmissionToReport(submissionId, reportId) {
    const isSuccess = await SubmissionRepository.addSubmissionToReport(submissionId, reportId);
    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function removeSubmissionFromReport(submissionId) {
    const isSuccess = await SubmissionRepository.removeSubmissionFromReport(submissionId);
    return isSuccess;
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
    let processedPictureBuffer = null;

    if (pictureBuffer)
        processedPictureBuffer = await ImageUtil.resizeBuffer(pictureBuffer);

    const time = Date.now();

    const submissionId = await SubmissionRepository.add(
        description, time, processedPictureBuffer,
        districtId, citizenId, disasterTypeId);

    return submissionId;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Submission.prototype.description } description
 * @param { typeof Submission.prototype.districtId } districtId
 * @param { typeof Submission.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function updateInfo(submissionId, description, districtId, disasterTypeId) {
    const isSuccess = await SubmissionRepository.updateInfo(
        submissionId, description,
        districtId, disasterTypeId);

    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function archive(submissionId) {
    const isSuccess = await SubmissionRepository.updateArchivedState(submissionId, true);
    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function unarchive(submissionId) {
    const isSuccess = await SubmissionRepository.updateArchivedState(submissionId, false);
    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @param { Buffer } pictureBuffer
 * @returns { Promise<boolean> }
 */
async function setPicture(submissionId, pictureBuffer) {
    const processedPictureBuffer = await ImageUtil.resizeBuffer(pictureBuffer);

    const isSuccess = await SubmissionRepository.updatePicture(
        submissionId, processedPictureBuffer);

    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function removePicture(submissionId) {
    const isSuccess = await SubmissionRepository.updatePicture(
        submissionId, null);

    return isSuccess;
}

/**
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function cancel(submissionId) {
    const isSuccess = await SubmissionRepository.remove(submissionId);
    return isSuccess;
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
