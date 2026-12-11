const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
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
    if ([status, title, description, disasterTypeId, districtId].some(isMissing))
        return null;

    status = trimString(status);
    title = trimString(title);
    description = trimString(description);
    if (Array.isArray(submissionIds) === false && submissionIds != null)
        return null;

    const reportId = await ReportRepository.add(status, title, description, Date.now(), disasterTypeId, districtId);
    if (reportId == null)
        return null;
    if (Array.isArray(submissionIds))
        await ReportRepository.setSubmissionToBePartOfReport(reportId, submissionIds);
    return reportId;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function setSubmissionToBePartOfReport(reportId, submissionIds) {
    if (isMissing(reportId) || !Array.isArray(submissionIds))
        return false;

    return await ReportRepository.setSubmissionToBePartOfReport(reportId, submissionIds);
}

/**
 * Get all the report records
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictId(districtId) {
    if (isMissing(districtId))
        return [];

    return await ReportRepository.findAllByDistrictId(districtId);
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
    if (isMissing(districtId))
        return [];

    return await ReportRepository.findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId(
        districtId, isMissing(query) ? null : trimString(query), status, disasterTypeId, includesArchived
    );
}

/**
 * Get a single report record that matched with the given report id
 * @param { typeof Report.prototype.id } id 
 * @returns { Promise<ReportListItem?> }
 */
async function findByReportId(id) {
    if (isMissing(id))
        return null;

    return await ReportRepository.findByReportId(id);
}

/**
 * Get a single report record that matched with the given submission id
 * @param { typeof Submission.prototype.id } submissionId 
 * @returns { Promise<Report?> }
 */
async function findBySubmissionId(submissionId) {
    if (isMissing(submissionId))
        return null;

    return await ReportRepository.findBySubmissionId(submissionId);
}

/**
 * Get a single report record that matched with the given submission id
 * @param { string } submissionId 
 * @param { typeof Report.prototype.districtId } districtId 
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @returns { Promise<Report?> }
 */
async function getSuggestion(query, districtId, disasterTypeId) {
    if ([query, districtId, disasterTypeId].some(isMissing))
        return null;

    return await ReportRepository.getSuggestion(trimString(query), districtId, disasterTypeId);
}

/**
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<boolean> }
 */
async function doesReportExist(reportId) {
    if (isMissing(reportId))
        return false;

    return (await ReportRepository.findByReportId(reportId)) != null;
}

/**
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<boolean> }
 */
async function doesReportExistOrNotArchived(reportId) {
    if (isMissing(reportId))
        return false;

    return (await ReportRepository.findByReportId(reportId))?.isArchived === false;
}

/**
 * Get submission list from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Submission.prototype.id[]> }
 */
async function getSubmissionIds(reportId) {
    if (isMissing(reportId))
        return [];

    return await ReportRepository.getSubmissionIds(reportId);
}

/**
 * Get district ID from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Report.prototype.districtId?> }
 */
async function getDistrictId(reportId) {
    if (isMissing(reportId))
        return null;

    return await ReportRepository.getDistrictId(reportId);
}

/**
 * Update isArchived status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.isArchived } isArchived
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Boolean> }
 */
async function updateArchivedState(id, isArchived) {
    if (isMissing(id) || typeof isArchived !== "boolean")
        return false;

    return await ReportRepository.updateArchivedState(id, isArchived);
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
    if (isMissing(id) || !hasProvidedFields(updatedInfo, ["title", "description", "status"]))
        return false;

    if (["title", "description", "status"].some(key => updatedInfo[key] != null && isMissing(updatedInfo[key])))
        return false;

    return await ReportRepository.updateInfo(
        id,
        updatedInfo.title == null ? null : trimString(updatedInfo.title),
        updatedInfo.description == null ? null : trimString(updatedInfo.description),
        updatedInfo.status == null ? null : trimString(updatedInfo.status)
    );
}

/**
 * Delete report by report id
 * @param { typeof Report.prototype.id } id
 * @returns { Promise<Boolean> }
 */
async function remove(id) {
    if (isMissing(id))
        return false;

    return await ReportRepository.remove(id);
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