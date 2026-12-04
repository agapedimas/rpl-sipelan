const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Report = require("../models/report.model");

// ===================== READ QUERIES ============================

/**
 * Show all the report records in the database
 * @returns { Promise<Array<Report>> }
 */
async function findAll(districtId){
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportView WHERE districtId = ?
        `, districtId); 
    
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given status
 * @param { typeof Report.prototype.status } status 
 * @returns { Promise<Array<Report>> }
 */
async function findAllByStatus(status, districtId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * 
            FROM ReportView 
            WHERE 
                status = ? AND districtId = ?
            `, [status, districtId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given disaster type id
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @returns { Promise<Array<Report>> }
 */
async function findAllByDisasterTypeId(disasterTypeId, districtId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * FROM ReportView 
            WHERE 
                disasterTypeId = ? AND districtId = ?
        `, [disasterTypeId, districtId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given is archived status
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @returns { Promise<Array<Report>> }
 */
async function findAllByIsArchivedStatus(isArchived, districtId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT * 
            FROM ReportView
            WHERE 
                isArchived = ? AND districtId = ?   
        `, [isArchived, districtId]);

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults || [];
}

/**
 * Show all report records in the database that matched with the given is time
 * @param { typeof Report.prototype.time } time 
 * @returns { Promise<Array<Report>> }
 */
async function findAllByTime(time, districtId){
    const queryResult = 
        await Database.doQuery(`
            SELECT * 
            FROM ReportView 
            WHERE 
                time = ? AND districtId = ?
        `, [time, districtId]);
    
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults || [];
}

/**
 * Show a single report record in the database that matched with the given report id
 * @param { typeof Report.prototype.id } id 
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
async function add(isArchived, status, title, description, time, disasterTypeId) {
    const queryResult = 
        await Database.doQuery(`
            INSERT INTO Report(isArchived, status, title, description, time, disasterType)
            VALUES(?, ?, ?, ?, ?, ?)
        `, [isArchived, status, title, description, time, disasterTypeId]);

    return queryResult.insertId;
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
                isArchive = ?
            WHERE
                id = ?    
        `, [isArchived, id]);

    return queryResult.isSuccess;
}

/**
 * Update report status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.status } status 
 * @returns { Promise<Boolean> }
 */
async function updateStatus(id, status) {
    const queryResult = 
        await Database.doQuery(`
            UPDATE Report
            SET
                status = ?
            WHERE 
                id = ?
        `, [status, id]);
    
    return queryResult.isSuccess;
}

/**
 * Update description by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.title } title 
 * @param { typeof Report.prototype.description } description 
 * @returns { Promise<Boolean> }
 */
async function updateTitleAndDescription(id, title, description) {
    const queryResult = 
        await Database.doQuery(`
            UPDATE Report
            SET
                title = COALESCE(?, title),
                description = COALESCE(?, description)
            WHERE
                id = ?
        `, [title, description, id]);

    return queryResult.isSuccess;
}

// ===================== DELETE QUERIES ============================

/**
 * Delete report by report id
 * @param { typeof Report.prototype.id } id 
 * @returns { Promise<Boolean> }
 */
async function removeReport(id) {
    const queryResult = 
        await Database.doQuery(`
            DELETE FROM Report
            WHERE 
                id = ?
        `, id);
    
    return queryResult.isSuccess;
}

module.exports = {
    findAll, findAllByIsArchivedStatus, findAllByStatus, findAllByTime, findAllByDisasterTypeId, 
    findByReportId, findBySubmissionId,
    add,
    updateIsArchived,
    updateStatus,
    updateTitleAndDescription,
    removeReport
};