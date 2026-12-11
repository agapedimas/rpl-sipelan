const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Report = require("../models/report.model");
const Submission = require("../models/submission.model");
const SubmissionListItem = require("../models/submissionListItem.model");
const SubmissionConsolidationListItem = require("../models/submissionConsolidationListItem.model");

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are included.
 * Sorted by newest.
 * @param { typeof Submission.prototype.citizenId } citizenId
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByCitizenId(citizenId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM SubmissionListItem
            WHERE citizenId = ?
            ORDER BY time DESC
            `,
            citizenId
        );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        SubmissionListItem
    );

    return dataResults || [];
}

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are included.
 * Sorted by newest.
 * @param { typeof SubmissionListItem.prototype.citizenId } citizenId
 * @param { string? } query
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId(citizenId, query, verificationStatus, disasterTypeId){
    const queries = ["citizenId = ?"]
    const values = [citizenId];

    if (query) {
        queries.push("LOWER(description) LIKE LOWER(?)");
        values.push("%" + query + "%");
    }
    if (verificationStatus) {
        queries.push("verificationStatus = ?");
        values.push(verificationStatus);
    }
    if (disasterTypeId) {
        queries.push("disasterTypeId = ?");
        values.push(disasterTypeId);
    }

    const queryResult = 
        await Database.doQuery(
            "SELECT * FROM SubmissionListItem WHERE " + queries.join(" AND ") + " ORDER BY time DESC", 
            values
        ); 
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, SubmissionListItem);
    return dataResults || [];
}

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are included.
 * Sorted by newest.
 * @param { typeof Submission.prototype.districtId } districtId
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByDistrictId(districtId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM SubmissionListItem
            WHERE districtId = ?
            ORDER BY time DESC
            `,
            districtId
        );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        SubmissionListItem
    );

    return dataResults || [];
}

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are included.
 * Sorted by newest.
 * @param { typeof SubmissionListItem.prototype.districtId } districtId
 * @param { string? } query
 * @param { typeof SubmissionListItem.prototype.verificationStatus? } verificationStatus
 * @param { typeof SubmissionListItem.prototype.disasterTypeId? } disasterTypeId
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId(districtId, query, verificationStatus, disasterTypeId){
    const queries = ["districtId = ?"]
    const values = [districtId];

    if (query) {
        queries.push("LOWER(description) LIKE LOWER(?)");
        values.push("%" + query + "%");
        values.push("%" + query + "%");
    }
    if (verificationStatus) {
        queries.push("verificationStatus = ?");
        values.push(verificationStatus);
    }
    if (disasterTypeId) {
        queries.push("disasterTypeId = ?");
        values.push(disasterTypeId);
    }

    const queryResult = 
        await Database.doQuery(
            "SELECT * FROM SubmissionListItem WHERE " + queries.join(" AND ") + " ORDER BY time DESC", 
            values
        ); 
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, SubmissionListItem);
    return dataResults || [];
}

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are NOT included.
 * Sorted by newest.
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<Array<SubmissionListItem>> }
 */
async function findAllByReportId(reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM SubmissionListItem
            WHERE
                reportId = ? AND
                isArchived = FALSE AND
                verificationStatus = 'verified'
            ORDER BY time DESC
            `,
            reportId
        );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        SubmissionListItem
    );

    return dataResults || [];
}

/**
 * Return all submissions matching the supplied filters.
 * Archived and unverified submissions are NOT included.
 * Sorted by newest.
 * @param { typeof Report.prototype.districtId } districtId
 * @param { typeof Report.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<Array<SubmissionConsolidationListItem>> }
 */
async function findAllForConsolidationByDistrictIdAndDisasterTypeId(districtId, disasterTypeId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM SubmissionConsolidationListItem
            WHERE
                districtId = ? AND
                disasterTypeId = ? AND
                verificationStatus = 'verified' AND
                isArchived = FALSE
            ORDER BY time DESC
            `,
            [districtId, disasterTypeId]
        );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        SubmissionConsolidationListItem
    );

    return dataResults || [];
}

/**
 * Return the matching submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<Submission?> }
 */
async function findBySubmissionId(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM SubmissionListItem
            WHERE id = ?
            LIMIT 1
            `,
            submissionId
        );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        Submission
    );

    return dataResults?.at(0) || null;
}

/**
 * Return the district ID for the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.districtId?> }
 */
async function getDistrictId(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT districtId
            FROM Submission
            WHERE id = ?
            LIMIT 1
            `,
            submissionId
        );

    return queryResult?.rows?.at(0)?.districtId || null;
}

/**
 * Return the citizen ID for the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.citizenId?> }
 */
async function getCitizenId(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT citizenId
            FROM Submission
            WHERE id = ?
            LIMIT 1
            `,
            submissionId
        );

    return queryResult?.rows?.at(0)?.citizenId || null;
}

/**
 * Return the picture for the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<typeof Submission.prototype.picture> }
 */
async function getPicture(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT picture
            FROM Submission
            WHERE id = ?
            LIMIT 1
            `,
            submissionId
        );

    return queryResult.rows?.at(0)?.picture ?? null;
}

/**
 * Return the report and submission IDs if the association exists.
 * @param { typeof SubmissionListItem.prototype.id } submissionId
 * @param { typeof SubmissionListItem.prototype.reportId } reportId
 * @returns { Promise<{submissionId: number, reportId: number}> }
 */
async function getSubmissionIdAndReportIdPair(submissionId, reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM PartOfReport
            WHERE
                reportId = ? AND
                submissionId = ?
            `,
            [reportId, submissionId]
        );
    return queryResult.rows?.at(0) || null;
}

/**
 * Add a submission to a report.
 * @param { typeof SubmissionListItem.prototype.id } submissionId
 * @param { typeof SubmissionListItem.prototype.reportId } reportId
 * @returns { Promise<boolean> }
 */
async function addSubmissionToReport(submissionId, reportId) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO PartOfReport
                (reportId, submissionId)
            VALUES
                (?, ?)
            `,
            [reportId, submissionId]
        );
    return queryResult.isSuccess;
}

/**
 * Remove a submission from its report.
 * @param { typeof SubmissionListItem.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function removeSubmissionFromReport(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            DELETE FROM PartOfReport
            WHERE submissionId = ?
            `,
            [submissionId]
        );
    return queryResult.isSuccess;
}

/**
 * Create a submission and return its ID.
 * @param { typeof Submission.prototype.description } description
 * @param { typeof Submission.prototype.time } time
 * @param { typeof Submission.prototype.picture } pictureBuffer
 * @param { typeof Submission.prototype.districtId } districtId
 * @param { typeof Submission.prototype.citizenId } citizenId
 * @param { typeof Submission.prototype.disasterTypeId } disasterTypeId
 * @returns { Promise<typeof Submission.prototype.id> }
 */
async function add(description, time, pictureBuffer, districtId, citizenId, disasterTypeId) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Submission
                (description, time, picture, districtId, citizenId, disasterTypeId)
            VALUES
                (?, ?, ?, ?, ?, ?)
            `,
            [description, time, pictureBuffer, districtId, citizenId, disasterTypeId]
        );

    return queryResult.insertId;
}

/**
 * Update the supplied submission details.
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Submission.prototype.description? } description
 * @param { typeof Submission.prototype.districtId? } districtId
 * @param { typeof Submission.prototype.disasterTypeId? } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function updateInfo(submissionId, description, districtId, disasterTypeId) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE Submission
            SET
                description = COALESCE(?, description),
                districtId = COALESCE(?, districtId),
                disasterTypeId = COALESCE(?, disasterTypeId)
            WHERE
                id = ?
            `, 
            [description, districtId, disasterTypeId, submissionId]
        );

    return queryResult.isSuccess;
}

/**
 * Update the picture for the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Submission.prototype.picture } pictureBuffer
 * @returns { Promise<boolean> }
 */
async function updatePicture(submissionId, pictureBuffer) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE Submission
            SET
                picture = ?
            WHERE
                id = ?
            `, 
            [pictureBuffer, submissionId]
        );

    return queryResult.isSuccess;
}

/**
 * Set the archived state for the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @param { typeof Submission.prototype.isArchived } isArchived
 * @returns { Promise<boolean> }
 */
async function updateArchivedState(submissionId, isArchived = true) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE Submission
            SET
                isArchived = ?
            WHERE id = ?
            `, 
            [isArchived, submissionId]
        );

    return queryResult.isSuccess;
}

/**
 * Delete the specified submission.
 * @param { typeof Submission.prototype.id } submissionId
 * @returns { Promise<boolean> }
 */
async function remove(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            DELETE FROM Submission
            WHERE id = ?
            `, [submissionId]
        );

    return queryResult.isSuccess;
}

module.exports = {
    findAllByCitizenId,
    findAllByDistrictId,
    findAllByCitizenIdAndQueryOrVerificationStatusOrDisasterTypeId,
    findAllByDistrictIdAndQueryOrVerificationStatusOrDisasterTypeId,
    findAllByReportId,
    findAllForConsolidationByDistrictIdAndDisasterTypeId,
    findBySubmissionId,
    getDistrictId,
    getCitizenId,
    getPicture,
    getSubmissionIdAndReportIdPair,
    addSubmissionToReport,
    removeSubmissionFromReport,
    add,
    updateInfo,
    updatePicture,
    updateArchivedState,
    remove
};