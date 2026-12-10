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
            SELECT * FROM ReportListItem WHERE districtId = ? ORDER BY time DESC
        `, districtId); 
    
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Show all the report records in the database
 * @param { typeof Report.prototype.districtId } districtId 
 * @param { string? } query 
 * @param { typeof Report.prototype.status? } status 
 * @param { typeof Report.prototype.disasterTypeId? } disasterTypeId 
 * @param { boolean } includesArchived 
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId(districtId, query, status, disasterTypeId, includesArchived = false){
    const queries = ["districtId = ?"]
    const values = [districtId];

    if (query) {
        queries.push("(LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?))");
        values.push("%" + query + "%");
        values.push("%" + query + "%");
    }
    if (status) {
        queries.push("status = ?");
        values.push(status);
    }
    if (disasterTypeId) {
        queries.push("disasterTypeId = ?");
        values.push(disasterTypeId);
    }
    if (includesArchived !== true) {
        queries.push("isArchived = FALSE");
    }

    const queryResult = 
        await Database.doQuery(
            "SELECT * FROM ReportListItem WHERE " + queries.join(" AND ") + " ORDER BY time DESC", 
            values
        ); 
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Find the most relevant Report based on the given query.
 * @param { string } query
 * @param { typeof Report.prototype.districtId } districtId
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<ReportListItem?> }
 */
async function getSuggestion(query, districtId, disasterTypeId) {
    const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, " ");
    const keywords = [...new Set(normalizedQuery.match(/[\p{L}\p{N}]+/gu) || [])];

    if (keywords.length < 5)
        return null;

    const scoreQueries = [];
    const scoreValues = [];

    // Exact phrase matching
    scoreQueries.push("(CASE WHEN LOWER(R.title) LIKE ? THEN 10 ELSE 0 END)");
    scoreQueries.push("(CASE WHEN LOWER(R.description) LIKE ? THEN 8 ELSE 0 END)");
    scoreQueries.push(`
        (CASE WHEN EXISTS (
            SELECT 1
            FROM PartOfReport
            INNER JOIN Submission
                ON Submission.id = PartOfReport.submissionId
            WHERE
                PartOfReport.reportId = R.id
                AND Submission.isArchived = FALSE
                AND LOWER(Submission.description) LIKE ?
        ) THEN 6 ELSE 0 END)
    `);

    const phrasePattern = "%" + normalizedQuery + "%";
    scoreValues.push(phrasePattern, phrasePattern, phrasePattern);

    // Individual keyword matching
    for (const keyword of keywords) {
        const pattern = "%" + keyword + "%";

        scoreQueries.push("(CASE WHEN LOWER(R.title) LIKE ? THEN 5 ELSE 0 END)");
        scoreQueries.push("(CASE WHEN LOWER(R.description) LIKE ? THEN 3 ELSE 0 END)");
        scoreQueries.push(`
            (CASE WHEN EXISTS (
                SELECT 1
                FROM PartOfReport
                INNER JOIN Submission
                    ON Submission.id = PartOfReport.submissionId
                WHERE
                    PartOfReport.reportId = R.id
                    AND Submission.isArchived = FALSE
                    AND LOWER(Submission.description) LIKE ?
            ) THEN 2 ELSE 0 END)
        `);

        scoreValues.push(pattern, pattern, pattern);
    }

    // Only consider Reports created within the last month
    const minimumTime = new Date();
    minimumTime.setMonth(minimumTime.getMonth() - 1);

    const minimumTimeValue = minimumTime.getTime();

    const values = [
        ...scoreValues,
        districtId,
        disasterTypeId,
        minimumTimeValue
    ];

    const queryResult = await Database.doQuery(
        `
            SELECT *
            FROM (
                SELECT
                    R.*,
                    (${scoreQueries.join(" + ")}) AS relevanceScore
                FROM
                    ReportListItem R
                WHERE
                    R.districtId = ?
                    AND R.disasterTypeId = ?
                    AND R.isArchived = FALSE
                    AND R.time >= ?
            ) AS Suggestions
            WHERE
                relevanceScore > 0
            ORDER BY
                relevanceScore DESC,
                time DESC
            LIMIT 1
        `,
        values
    );

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults?.at(0) || null;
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
/**
 * Get district ID from a single report.
 * @param { typeof Report.prototype.id } reportId 
 * @returns { Promise<typeof Report.prototype.districtId> }
 */
async function getDistrictId(reportId) {
    const queryResult = 
        await Database.doQuery(`
            SELECT districtId
            FROM ReportView
            WHERE id = ?
        `, [reportId]);
    return queryResult.rows?.at(0)?.districtId;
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
 * @param { typeof Report.prototype.districtId } disadistrictIdsterTypeId
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, time, disasterTypeId, districtId) {
    const queryResult = 
        await Database.doQuery(`
            INSERT INTO Report(isArchived, status, title, description, time, disasterTypeId, districtId)
            VALUES(FALSE, ?, ?, ?, ?, ?, ?)
            `, [status, title, description, time, disasterTypeId, districtId]);
    
    const reportId = queryResult.insertId;
    return reportId;
}

/**
 * @param {typeof Report.prototype.id} reportId 
 * @param {Array<typeof Submission.prototype.id>} submissionIds 
 * @returns {Promise<boolean>}
 */
async function setSubmissionToBePartOfReport(reportId, submissionIds) {
    const connection = await Database.getPool().promise().getConnection();

    try {
        await connection.beginTransaction();
        await connection.execute(
            "DELETE FROM PartOfReport WHERE reportId = ?",
            [reportId]
        );

        if (submissionIds?.length > 0) {
            const placeholders = submissionIds
                .map(() => "(?, ?)")
                .join(", ");

            const values = submissionIds.flatMap(submissionId => [reportId, submissionId]);

            await connection.execute(
                "INSERT INTO PartOfReport(reportId, submissionId) VALUES " + placeholders,
                values
            );
        }

        await connection.commit();
        return true;
    }
    catch (error) {
        await connection.rollback();
        console.error(error);
        return false;
    }
    finally {
        connection.release();
    }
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
    findAllByDistrictId, findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId, 
    findByReportId, findBySubmissionId, getSuggestion,
    getSubmissionIds,
    getDistrictId,
    add,
    setSubmissionToBePartOfReport,
    updateIsArchived,
    updateInfo,
    remove
};