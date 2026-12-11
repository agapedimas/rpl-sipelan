const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Report = require("../models/report.model");

// ===================== READ QUERIES ============================

/**
 * Show all the report records in the database
 * @param { typeof Report.prototype.districtId } districtId 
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
 * @param { typeof Report.prototype.districtId } districtId 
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
 * @param { typeof Report.prototype.districtId } districtId 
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
 * @param { typeof Report.prototype.districtId } districtId 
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
 * @param { typeof Report.prototype.districtId } districtId 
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

// ===================== CREATE QUERIES ============================

/**
 * Insert a brand new Report record
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.title } title
 * @param { typeof Report.prototype.description } description 
 * @param { typeof Report.prototype.time } time 
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId 
 * @param { typeof Array<Submission> } submissionArray 
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, time, disasterTypeId, submissionArray) {
    const queryResult = 
        await Database.doQuery(`
            INSERT INTO Report(isArchived, status, title, description, time, disasterTypeId)
            VALUES(FALSE, ?, ?, ?, ?, ?)
            `, [status, title, description, time, disasterTypeId]);
    
    const reportId = queryResult.insertId;
    if(!reportId) return null; 

    const isSuccess = await addPartOfReport(reportId, submissionArray);

    if (!isSuccess) {
        // Hapus report parsial agar kegagalan relasi tidak meninggalkan data.
        await Database.doQuery(
            "DELETE FROM PartOfReport WHERE reportId = ?",
            reportId
        );
        await Database.doQuery(
            "DELETE FROM Report WHERE id = ?",
            reportId
        );
        return null;
    }
    
    return reportId;
}

/**
 * 
 * @param {typeof Report.prototype.id} reportId 
 * @param {typeof Array<Submission>} submissionArray 
 * @returns {Promise<boolean>}
 */
async function addPartOfReport(reportId, submissionArray) {
    for(const submissionId of submissionArray){
        const qs = await Database.doQuery(`
            INSERT INTO PartOfReport(reportId, submissionId)
            VALUES(?, ?)    
        `, [reportId, submissionId]);

        if (!qs?.isSuccess) {
            return false;
        }
    }

    return true;
}

// ===================== UPDATE QUERIES ============================
/**
 * Update isArchive status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.isArchived } isArchived 
 * @param { typeof Report.prototype.districtId } districtId 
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

    return queryResult?.isSuccess;
}

/**
 * Update report status by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.status } status 
 * @param { typeof Report.prototype.districtId } districtId 
 * @returns { Promise<Boolean> }
 */
async function updateStatus(id, status, districtId) {
    const existing = await findByReportId(id, districtId);

    if(!existing){
        return false;
    }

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
 * @param { typeof Report.prototype.districtId } districtId 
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

    return queryResult?.isSuccess;
}

// ===================== DELETE QUERIES ============================

/**
 * Delete report by report id
 * @param { typeof Report.prototype.id } id 
 * @param { typeof Report.prototype.districtId } disctrictId 
 * @returns { Promise<Boolean> }
 */
async function removeReport(id, disctrictId) {
    const existing = await findByReportId(id, disctrictId);
    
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
    findAll, findAllByIsArchivedStatus, findAllByStatus, findAllByTime, findAllByDisasterTypeId, 
    findByReportId, findBySubmissionId,
    add,
    updateIsArchived,
    updateStatus,
    updateTitleAndDescription,
    removeReport
};