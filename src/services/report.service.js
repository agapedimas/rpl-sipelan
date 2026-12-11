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
 * @param { typeof Report.prototype.districtId } districtId 
 * @param { typeof Submission.prototype.id[] } submissionIds 
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, disasterTypeId, districtId, submissionIds) {
    const timeStampMs = Date.now();

    const reportId = await ReportRepository.add(status, title, description, timeStampMs, disasterTypeId, districtId);
    
    if (reportId == null)
        return null;

    if (submissionIds)
        await ReportRepository.setSubmissionToBePartOfReport(reportId, submissionIds);

    return reportId;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function setSubmissionToBePartOfReport(reportId, submissionIds) {
    const isSuccess = await ReportRepository.setSubmissionToBePartOfReport(reportId, submissionIds);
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
 * Get all the report records
 * @param { typeof Report.prototype.districtId } districtId 
 * @param { string? } query 
 * @param { typeof Report.prototype.status? } status 
 * @param { typeof Report.prototype.disasterTypeId? } disasterTypeId 
 * @param { boolean } includesArchived
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId(districtId, query, status, disasterTypeId, includesArchived) {
    const reports = await ReportRepository.findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId(districtId, query, status, disasterTypeId, includesArchived);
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
 * @param { string } submissionId 
 * @param { typeof Report.prototype.districtId } districtId 
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @returns { Promise<Report?> }
 */
async function getSuggestion(query, districtId, disasterTypeId) {
    const report = await ReportRepository.getSuggestion(query, districtId, disasterTypeId);
    return report;
}

/**
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<boolean> }
 */
async function doesReportExist(reportId) {
    const report = await ReportRepository.findByReportId(reportId);
    return report !== null;
}

/**
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<boolean> }
 */
async function doesReportExistOrNotArchived(reportId) {
    const report = await ReportRepository.findByReportId(reportId);
    return report?.isArchived === false;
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
 * Get district ID from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Report.prototype.districtId?> }
 */
async function getDistrictId(reportId) {
    const districtId = await ReportRepository.getDistrictId(reportId);
    return districtId;
}

/**
 * Update isArchived status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.isArchived } isArchived
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Boolean> }
 */
async function updateArchivedState(id, isArchived) {
    const isSuccess = await ReportRepository.updateArchivedState(id, isArchived);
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
    findAllByDistrictId, findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId,
    findByReportId, findBySubmissionId,
    getSuggestion,
    doesReportExist,
    doesReportExistOrNotArchived,
    getSubmissionIds,
    getDistrictId,
    add,
    setSubmissionToBePartOfReport,
    updateArchivedState,
    updateInfo,
    remove
};