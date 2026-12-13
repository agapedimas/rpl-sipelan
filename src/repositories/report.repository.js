const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Report = require("../models/report.model");
const Submission = require("../models/submission.model");
const ReportListItem = require("../models/reportListItem.model");

/**
 * Return all reports matching the supplied filters.
 * Archived reports are included.
 * @param { typeof Report.prototype.districtId } districtId
 * @returns { Promise<Array<ReportListItem>> }
 */
async function findAllByDistrictId(districtId){
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM ReportListItem
            WHERE districtId = ?
            ORDER BY time DESC
            `, 
            districtId
        ); 
    
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, ReportListItem);
    return dataResults || [];
}

/**
 * Return all reports matching the supplied filters.
 * Archived reports are optionally included, but it's NOT included by default.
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
 * Return the matching report.
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<Report?> }
 */
async function findByReportId(reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM ReportView
            WHERE id = ?
            LIMIT 1
            `, 
            reportId
        );

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);
    return dataResults?.at(0) || null;
}

/**
 * Return the matching report.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<Report?> }
 */
async function findBySubmissionId(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM 
                ReportView r
            LEFT JOIN 
                PartOfReport p ON p.reportId = r.id
            WHERE
                p.submissionId = ?
            LIMIT 1
            `, 
            submissionId
        );

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Report);

    return dataResults?.at(0) || null;
}

/**
 * Return the report suggestion that best matches the supplied query.
 * Archived reports are NOT included.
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
 * Return the submission IDs associated with the specified report.
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<typeof Submission.prototype.id[]> }
 */
async function getSubmissionIds(reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT submissionId
            FROM PartOfReport
            WHERE reportId = ?
            `, 
            reportId
        );

    const dataResults = queryResult.rows ?? [];
    const submissionIds = dataResults.map(o => o.submissionId);
    return submissionIds;
}

/**
 * Return the district ID for the specified report.
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<typeof Report.prototype.districtId> }
 */
async function getDistrictId(reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT districtId
            FROM ReportView
            WHERE id = ?
            `, 
            reportId
        );
    return queryResult.rows?.at(0)?.districtId;
}

/**
 * Set the submissions associated with a report.
 * @param {typeof Report.prototype.id} reportId
 * @param {Array<typeof Submission.prototype.id>} submissionIds
 * @returns {Promise<boolean>}
 */
async function setSubmissionToBePartOfReport(reportId, submissionIds) {
    const connection = await Database.getPool().promise().getConnection();

    try {
        await connection.beginTransaction();
        await connection.execute(
            `
            DELETE FROM PartOfReport
            WHERE reportId = ?
            `,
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

/**
 * Create a report and return its ID.
 * @param { typeof Report.prototype.status } status
 * @param { typeof Report.prototype.title } title
 * @param { typeof Report.prototype.description } description
 * @param { typeof Report.prototype.time } time
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @param { typeof Report.prototype.districtId } districtId
 * @returns { Promise<typeof Report.prototype.id> }
 */
async function add(status, title, description, time, disasterTypeId, districtId) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Report
                (isArchived, status, title, description, time, disasterTypeId, districtId)
            VALUES
                (FALSE, ?, ?, ?, ?, ?, ?)
            `, 
            [status, title, description, time, disasterTypeId, districtId]
        );
    
    const reportId = queryResult.insertId;
    return reportId;
}

/**
 * Set the archived state for the specified report.
 * @param { typeof Report.prototype.id } reportId
 * @param { typeof Report.prototype.isArchived } isArchived
 * @returns { Promise<boolean> }
 */
async function updateArchivedState(reportId, isArchived) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE Report
            SET isArchived = ?
            WHERE id = ?
            `, 
            [isArchived, reportId]
        );

    return queryResult.isSuccess;
}

/**
 * Update the supplied report details.
 * @param { typeof Report.prototype.id } reportId
 * @param { typeof Report.prototype.title? } title
 * @param { typeof Report.prototype.description? } description
 * @param { typeof Report.prototype.status? } status
 * @returns { Promise<boolean> }
 */
async function updateInfo(reportId, title, description, status) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE Report
            SET
                title = COALESCE(?, title),
                description = COALESCE(?, description),
                status = COALESCE(?, status)
            WHERE 
                id = ?
            `, 
            [title, description, status, reportId]
        );

    return queryResult.isSuccess;
}

module.exports = {
    findAllByDistrictId,
    findAllByDistrictIdAndQueryOrStatusOrDisasterTypeId,
    findByReportId,
    findBySubmissionId,
    getSuggestion,
    getSubmissionIds,
    getDistrictId,
    setSubmissionToBePartOfReport,
    add,
    updateArchivedState,
    updateInfo
};