const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Report = require("../models/report.model");
const Submission = require("../models/submission.model");
const ReportListItem = require("../models/reportListItem.model");

/**
 * Show all the report records in the database
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictId(districtId){
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportListItem WHERE districtId = ?
        `, districtId); 
    
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given status
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByStatus(status, districtId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * 
            FROM ReportListItem 
            WHERE 
                status = ? AND districtId = ?
            `, [status, districtId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given disaster type id
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDisasterTypeId(disasterTypeId, districtId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportListItem 
            WHERE 
                disasterTypeId = ? AND districtId = ?
        `, [disasterTypeId, districtId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Show a single report record in the database that matched with the given report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Report?> }
 */
async function findByReportId(id) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportView
            WHERE 
                id = ?
            LIMIT 1
        `, id);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults?.at(0) || null;
}

/**
 * Show a single report record in the database that matched with the given submission id
 * @param { typeof Report.prototype.id } id 
 * @returns { Promise<Report?> }
 */
async function findBySubmissionId(submissionId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportView r 
            LEFT JOIN PartOfReport p ON p.reportId = r.id 
            WHERE p.submissionId = ?
            LIMIT 1
        `, [submissionId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);

    return dataResults?.at(0) || null;
}

/**
 * Get submission list from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Submission.prototype.id[]> }
 */
async function getSubmissionIds(reportId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT submissionId
            FROM PartOfReport
            WHERE reportId = ?
        `, [reportId]);

    const dataResults = queryResult.rows ?? [];
    const submissionIds = dataResults.map(o => o.submissionId);
    return submissionIds;
}

// ===================== CREATE QUERIES ============================

/**
 * Insert a brand new Report record
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.title } title
 * @param { typeof Report.prototype.description } description 
 * @param { typeof Report.prototype.time } time 
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, time, disasterTypeId) {
    const queryResult = 
        await Database.doQuery(`
            INSERT INTO Report(isArchived, status, title, description, time, disasterTypeId)
            VALUES(FALSE, ?, ?, ?, ?, ?)
            `, [status, title, description, time, disasterTypeId]);
    
    const reportId = queryResult.insertId;
    return reportId;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function addSubmissionToReport(reportId, submissionIds) {
    const queries = [];
    const values = [];

    for (const submissionId of submissionIds){
        queries.push("(?, ?)");
        values.push(reportId, submissionId);
    }

    const queryResult = 
        await Database.doQuery(
            "INSERT INTO PartOfReport(reportId, submissionId) VALUES " + queries.join(", "),
            [...values]
        );

    return queryResult.isSuccess;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function removeSubmissionFromReport(reportId, submissionIds) {
    const queries = [];
    const values = [];

    for (const submissionId of submissionIds){
        queries.push("(reportId = ? AND submissionId = ?)");
        values.push(reportId, submissionId);
    }

    const queryResult = 
        await Database.doQuery(
            "DELETE FROM PartOfReport WHERE " + queries.join(" OR "),
            [...values]
        );

    return queryResult.isSuccess;
}

// ===================== UPDATE QUERIES ============================
/**
 * Update isArchive status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @returns { Promise<Boolean> }
 */
async function updateIsArchived(id, isArchived) {
    const queryResult = 
        await Database.doQuery(`
            UPDATE Report
            SET
                isArchived = ?
            WHERE
                id = ?
        `, [isArchived, id]);

    return queryResult.isSuccess;
}

/**
 * @param { typeof Report.prototype.id } reportId
 * @param { typeof Report.prototype.title? } title
 * @param { typeof Report.prototype.description? } description
 * @param { typeof Report.prototype.status? } status
 * @returns { Promise<boolean> }
 */
async function updateInfo(reportId, title, description, status) {
    const queryResult = await Database.doQuery(
        `
        UPDATE Report
        SET
            title = COALESCE(?, title),
            description = COALESCE(?, description),
            status = COALESCE(?, status)
        WHERE
            id = ?
        `, [title, description, status, reportId]);

    return queryResult.isSuccess;
}

// ===================== DELETE QUERIES ============================

/**
 * Delete report by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.districtId } disctrictId 
 * @returns { Promise<Boolean> }
 */
async function remove(id) {
    const existing = await findByReportId(id);
    
    if (!existing) {
        return false;
    }
    
    const delPartOfReport = await deletePartOfReport(id);

    if(!delPartOfReport) return false;

    const queryResult = await Database.doQuery(`
        DELETE FROM Report
        WHERE id = ?
    `,id);    

    return Boolean(queryResult?.isSuccess);
}

/**
 * 
 * @param {typeof Report.prototype.id} id 
 * @returns 
 */
async function deletePartOfReport(id) {
    const queryResult = await Database.doQuery(`
        DELETE FROM PartOfReport
        WHERE reportId = ?    
        `, id);
    
    return queryResult?.isSuccess;
}

module.exports = {
    findAllByDistrictId, findAllByStatus, findAllByDisasterTypeId, 
    findByReportId, findBySubmissionId,
    getSubmissionIds,
    add,
    addSubmissionToReport,
    removeSubmissionFromReport,
    updateIsArchived,
    updateInfo,
    remove
};