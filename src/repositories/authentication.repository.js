const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Account = require("../models/account.model");
const Authentication = require("../models/authentication.model");

/**
 * Check whether the authentication session exists.
 * @param { typeof Authentication.prototype.id } authenticationId
 * @returns { Promise<boolean> }
 */
async function isAuthenticated(authenticationId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT id 
            FROM Authentication 
            WHERE id = ? 
            LIMIT 1
            `,
            authenticationId
        );
    return queryResult.rows?.length > 0;
}

/**
 * Create an authentication session and return its ID.
 * @param { typeof Account.prototype.id } accountId
 * @param { typeof Authentication.prototype.ipAddress } ipAddress
 * @returns { Promise<typeof Authentication.prototype.id> } Authentication ID
 */
async function add(accountId, ipAddress) {
    const currentTime = Date.now();
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Authentication 
                (accountId, ipAddress, time)
            VALUES 
                (?,?,?)
            `, 
            [accountId, ipAddress, currentTime]
        );
    return queryResult.insertId;
}

/**
 * Delete the specified authentication session.
 * @param { typeof Authentication.prototype.id } authenticationId
 * @returns { Promise<boolean> }
 */
async function removeByAuthenticationId(authenticationId) {
    const queryResult = 
        await Database.doQuery(
            `
            DELETE FROM Authentication 
            WHERE id = ?
            `, 
            authenticationId
        );
    return queryResult.isSuccess;
}

/**
 * Delete the specified authentication session.
 * @param { typeof Authentication.prototype.accountId } accountId
 * @returns { Promise<boolean> }
 */
async function removeByAccountId(accountId) {
    const queryResult = 
        await Database.doQuery(
            `
            DELETE FROM Authentication 
            WHERE accountId = ?
            `, 
            accountId
        );
    return queryResult.isSuccess;
}

module.exports = {
    isAuthenticated,
    add,
    removeByAuthenticationId,
    removeByAccountId
};