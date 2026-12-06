const formatterUtil = require("../utils/formatter.util");

const Report = require("../models/report.model");
const Submission = require("../models/submission.model");
const ReportListItem = require("../models/reportListItem.model");
const ReportRepository = require("../repositories/report.repository");

/**
 * Insert a brand new Report
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.title } title 
 * @param { typeof Report.prototype.description } description 
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @param { typeof Submission.prototype.id[] } submissionIds 
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, disasterTypeId, submissionIds) {
    const timeStampMs = Date.now();

    const reportId = await ReportRepository.add(status, title, description, timeStampMs, disasterTypeId);
    
    if (reportId == null)
        return null;

    await ReportRepository.addSubmissionToReport(reportId, submissionIds);
    return reportId;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function addSubmissionToReport(reportId, submissionIds) {
    const isSuccess = await ReportRepository.addSubmissionToReport(reportId, submissionIds);
    return isSuccess;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function removeSubmissionFromReport(reportId, submissionIds) {
    const isSuccess = await ReportRepository.removeSubmissionFromReport(reportId, submissionIds);
    return isSuccess;
}

/**
 * Get all the report records
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictId(districtId) {
    const reports = await ReportRepository.findAllByDistrictId(districtId);
    return reports;
}

/**
 * Get all report records that matched with the given status
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByStatus(status, districtId){
    const reports = await ReportRepository.findAllByStatus(status, districtId);
    return reports;
}

/**
 * Get all report records that matched with the given disaster type id
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDisasterTypeId(disasterTypeId, districtId) {
    const reports = await ReportRepository.findAllByDisasterTypeId(disasterTypeId, districtId);
    return reports;
}

/**
 * Get all report records that matched with the given is archived status
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByIsArchivedStatus(isArchived, districtId) {
    const reports = await ReportRepository.findAllByIsArchivedStatus(isArchived, districtId);
    return reports;
}

/**
 * Get all report records that matched with the given is time
 * @param { typeof Report.prototype.time } time 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByTime(time, districtId){
    const reports = await ReportRepository.findAllByTime(time, districtId);
    return reports;
}

/**
 * Get a single report record that matched with the given report id
 * @param { typeof Report.prototype.id } id 
 * @returns { Promise<ReportListItem?> }
 */
async function findByReportId(id) {
    const report = await ReportRepository.findByReportId(id);
    return report;
}

/**
 * Get a single report record that matched with the given submission id
 * @param { typeof Submission.prototype.id } submissionId 
 * @returns { Promise<Report?> }
 */
async function findBySubmissionId(submissionId) {
    const report = await ReportRepository.findBySubmissionId(submissionId);
    return report;
}
/**
 * Get a single report record that matched with the given submission id
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<boolean> }
 */
async function doesReportExist(reportId) {
    const report = await ReportRepository.findByReportId(reportId);
    return report !== null;
}
/**
 * Get submission list from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Submission.prototype.id[]> }
 */
async function getSubmissionIds(reportId) {
    const submissionIds = await ReportRepository.getSubmissionIds(reportId);
    return submissionIds;
}

/**
 * Update isArchived status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.isArchived } isArchived
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Boolean> }
 */
async function updateIsArchived(id, isArchived) {
    const isSuccess = await ReportRepository.updateIsArchived(id, isArchived);
    return isSuccess;
}

/**
 * Update title, description, or status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { {
 *      title: typeof Report.prototype.title,
 *      description: typeof Report.prototype.description,
 *      status: typeof Report.prototype.status
 * }} updatedInfo
 * @returns { Promise<Boolean> }
 */
async function updateInfo(id, updatedInfo) {
    const isSuccess = await ReportRepository.updateInfo(id, updatedInfo.title, updatedInfo.description, updatedInfo.status);
    return isSuccess;
}

/**
 * Delete report by report id
 * @param { typeof Report.prototype.id } id
 * @returns { Promise<Boolean> }
 */
async function remove(id) {
    const isSuccess = await ReportRepository.remove(id);
    return isSuccess;
}

module.exports = {
    findAllByDistrictId, findAllByIsArchivedStatus, findAllByStatus, findAllByTime, findAllByDisasterTypeId, 
    findByReportId, findBySubmissionId,
    doesReportExist,
    getSubmissionIds,
    add,
    addSubmissionToReport, removeSubmissionFromReport,
    updateIsArchived,
    updateInfo,
    remove
};