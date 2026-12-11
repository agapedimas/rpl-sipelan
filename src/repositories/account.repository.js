const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Account = require("../models/account.model");

/**
 * Return all accounts. 
 * Sorted by name.
 * @returns { Promise<Array<Account>> }
 */
async function findAll() {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            ORDER BY LOWER(name)
            `
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults || [];
}

/**
 * Return all accounts with the specified role. 
 * Sorted by name.
 * @param { typeof Account.prototype.role } role
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRole(role) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE role = ? 
            ORDER BY LOWER(name)
            `, 
            role
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults || [];
}

/**
 * Return accounts with the specified role whose names match the query. 
 * Sorted by name.
 * @param { typeof Account.prototype.role } role
 * @param { string } query
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRoleAndQuery(role, query) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE 
                role = ? AND 
                LOWER(name) LIKE ? 
            ORDER BY 
                LOWER(name)
            `, 
            [role, "%" + query + "%"]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults || [];
}

/**
 * Return accounts with the specified role in the district.
 * Sorted by name.
 * @param { typeof Account.prototype.role } role
 * @param { typeof Account.prototype.districtId } districtId
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRoleAndDistrictId(role, districtId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE 
                role = ? AND 
                districtId = ? 
            ORDER BY 
                LOWER(name)
            `, 
            [role, districtId]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults || [];
}

/**
 * Return accounts with the specified role in the district whose names match the query.
 * Sorted by name.
 * @param { typeof Account.prototype.role } role
 * @param { typeof Account.prototype.districtId } districtId
 * @param { string } query
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRoleAndDistrictIdAndQuery(role, districtId, query) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE 
                role = ? AND 
                districtId = ? AND 
                LOWER(name) LIKE ? 
            ORDER BY 
                LOWER(name)
            `, 
            [role, districtId, "%" + query + "%"]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults || [];
}

/**
 * Return the account with the specified Account ID.
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<Account?> }
 */
async function findByAccountId(accountId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE id = ? 
            LIMIT 1
            `, 
            accountId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults?.at(0) || null;
}

/**
 * Return the account with the specified NIK.
 * @param { typeof Account.prototype.nik } nik
 * @returns { Promise<Account?> }
 */
async function findByNik(nik) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE nik = ? 
            LIMIT 1
            `, 
            nik
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults?.at(0) || null;
}

/**
 * Return the account with the specified phone number.
 * @param { typeof Account.prototype.phone } phone
 * @returns { Promise<Account?> }
 */
async function findByPhone(phone) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT * 
            FROM AccountView 
            WHERE phone = ? 
            LIMIT 1
            `, 
            phone
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Account);
    return dataResults?.at(0) || null;
}

/**
 * Return the picture for the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<typeof Account.prototype.picture?> } pictureBuffer
 */
async function getPicture(accountId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT picture
            FROM Account
            WHERE id = ?
            LIMIT 1
            `,
            accountId
        );
    return queryResult.rows?.at(0)?.picture;
}

/**
 * Return the role for the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<typeof Account.prototype.role?> }
 */
async function getRole(accountId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT role
            FROM AccountView
            WHERE id = ?
            LIMIT 1
            `,
            accountId
        );
    return queryResult.rows?.at(0)?.role;
}

/**
 * Return the district ID for the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<typeof Account.prototype.districtId?> }
 */
async function getDistrictId(accountId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT districtId 
            FROM AccountView 
            WHERE id = ? 
            LIMIT 1
            `,
            accountId
        );
    return queryResult.rows?.at(0)?.districtId;
}

/**
 * Create an account and return its ID.
 * @param { typeof Account.prototype.phone } phone
 * @param { typeof Account.prototype.name } name
 * @param { typeof Account.prototype.districtId } districtId
 * @param { typeof Account.prototype.role } role
 * @param { typeof Account.prototype.nik } nik
 * @returns { Promise<typeof Account.prototype.id> } Account ID
 */
async function add(phone, name, districtId, role, nik) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Account 
                (name, nik, phone, role, districtId)
            VALUES 
                (?, ?, ?, ?, ?)
            `, 
            [name, nik, phone, role, districtId]
        );
    return queryResult.insertId;
}

/**
 * Update the supplied account details.
 * @param { typeof Account.prototype.id } accountId
 * @param { typeof Account.prototype.phone? } phone
 * @param { typeof Account.prototype.name? } name
 * @param { typeof Account.prototype.districtId? } districtId
 * @param { typeof Account.prototype.nik? } nik
 * @returns { Promise<boolean> } Result of execution
 */
async function updateInfo(accountId, phone, name, districtId, nik) {
    const queryResult =
        await Database.doQuery(
            `
            UPDATE Account
            SET
                phone = COALESCE(?, phone),
                name = COALESCE(?, name),
                districtId = COALESCE(?, districtId),
                nik = COALESCE(?, nik) 
            WHERE
                id = ?
            `, 
            [phone, name, districtId, nik, accountId]
        );

    return queryResult.isSuccess;
}

/**
 * Update the picture for the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @param { typeof Account.prototype.picture? } pictureBuffer
 * @returns { Promise<boolean> } Result of execution
 */
async function updatePicture(accountId, pictureBuffer) {
    const queryResult =
        await Database.doQuery(
            `
            UPDATE Account
            SET picture = ? 
            WHERE id = ?
            `, 
            [pictureBuffer, accountId]
        );

    return queryResult.isSuccess;
}

/**
 * Set the active state for the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @param { typeof Account.prototype.isActive } isActive
 * @returns { Promise<boolean> }
 */
async function updateActiveState(accountId, isActive = false) {
    const queryResult =
        await Database.doQuery(
            `
            UPDATE Account
            SET isActive = ? 
            WHERE id = ?
            `, 
            [isActive, accountId]
        );

    return queryResult.isSuccess;
}

/**
 * Delete the specified account.
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<boolean> }
 */
async function remove(accountId) {
    const queryResult =
        await Database.doQuery(
            `
            DELETE FROM Account
            WHERE id = ?
            `, 
            accountId
        );

    return queryResult.isSuccess;
}

module.exports = {
    findAll,
    findAllByRole,
    findAllByRoleAndQuery,
    findAllByRoleAndDistrictId,
    findAllByRoleAndDistrictIdAndQuery,
    findByAccountId,
    findByNik,
    findByPhone,
    getPicture,
    getRole,
    getDistrictId,
    add,
    updateInfo,
    updatePicture,
    updateActiveState,
    remove
};