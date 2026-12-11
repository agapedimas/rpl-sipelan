const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Verification = require("../models/verification.model");

/**
 * Return the matching verification record.
 * @param { typeof Verification.prototype.submissionId } submissionId
 * @returns { Promise<Verification?> }
 */
async function findBySubmissionId(submissionId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM VerificationView
            WHERE submissionId = ?
            LIMIT 1
            `,
            submissionId
        );

    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Verification);
    return dataResults?.at(0) || null;
}

/**
 * Create a verification record and return its ID.
 * @param { typeof Verification.prototype.status } status
 * @param { typeof Verification.prototype.time } time
 * @param { typeof Verification.prototype.reason } reason
 * @param { typeof Verification.prototype.submissionId } submissionId
 * @param { typeof Verification.prototype.verifierId } verifierId
 * @returns { Promise<typeof Verification.prototype.id> }
 */
async function add(status, time, reason, submissionId, verifierId) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Verification
                (status, time, reason, submissionId, verifierId)
            VALUES
                (?, ?, ?, ?, ?)
            `, 
            [status, time, reason, submissionId, verifierId]
        );

    return queryResult.insertId;
}

module.exports = {
    findBySubmissionId,
    add
};