const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const LogCategory = require("../models/logCategory.model")

/**
 * Return all log categories.
 * Sorted by name.
 * @returns { Promise<Array<LogCategory>> }
 */
async function findAll() {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM LogCategoryView
            ORDER BY LOWER(name)
            `
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, LogCategory);
    return dataResults || [];
}

/**
 * Return all log categories matching the supplied filters.
 * Sorted by name.
 * @param { string } query
 * @returns { Promise<Array<LogCategory>> }
 */
async function findAllByQuery(query) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM LogCategoryView
            WHERE
                LOWER(name) LIKE LOWER(?) OR
                LOWER(unit) LIKE LOWER(?)
            ORDER BY LOWER(name)
            `,
            ["%" + query + "%", "%" + query + "%"]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, LogCategory);
    return dataResults || [];
}

/**
 * Return the matching log category.
 * @param { typeof LogCategory.prototype.id } logCategoryId
 * @returns { Promise<LogCategory?> }
 */
async function findByLogCategoryId(logCategoryId) {
    const queryResult =
        await Database.doQuery(
            `
            SELECT *
            FROM LogCategoryView
            WHERE id = ?
            `,
            [logCategoryId]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, LogCategory);
    return dataResults?.at(0) || null;
}

/**
 * Create a log category and return its ID.
 * @param { typeof LogCategory.prototype.name } name
 * @param { typeof LogCategory.prototype.type } type
 * @param { typeof LogCategory.prototype.unit } unit
 * @param { typeof LogCategory.prototype.isSummarized } isSummarized
 * @returns { Promise<typeof LogCategory.prototype.id> } LogCategory id
 */
async function add(name, type, unit, isSummarized) {
    const queryResult =
        await Database.doQuery(
            `
            INSERT INTO LogCategory
                (name, type, unit, isSummarized)
            VALUES
                (?, ?, ?, ?)
            `,
            [name, type, unit, isSummarized]
        );
    return queryResult.insertId;
}

/**
 * Update the supplied log category details.
 * @param { typeof LogCategory.prototype.id } logCategoryId
 * @param { typeof LogCategory.prototype.name? } name
 * @param { typeof LogCategory.prototype.type? } type
 * @param { typeof LogCategory.prototype.unit? } unit
 * @param { boolean? } isSummarized
 * @returns { Promise<boolean> } Result of execution
 */
async function updateInfo(logCategoryId, name, type, unit, isSummarized) {
    const queryResult = 
        await Database.doQuery(
            `
            UPDATE LogCategory
            SET
                name = COALESCE(?, name),
                type = COALESCE(?, type),
                unit = COALESCE(?, unit),
                isSummarized = COALESCE(?, isSummarized)
            WHERE
                id = ?
            `, 
            [name, type, unit, isSummarized, logCategoryId]
        );
    return queryResult.isSuccess;
}

/**
 * Delete the specified log category.
 * @param { typeof LogCategory.prototype.id } logCategoryId
 * @returns { Promise<boolean> } Result of execution
 */
async function remove(logCategoryId) {
    const queryResult =
        await Database.doQuery(
            `
            DELETE FROM LogCategory
            WHERE id = ?
            `,
            logCategoryId
        );
    return queryResult.isSuccess;
}

module.exports = {
    findAll,
    findAllByQuery,
    findByLogCategoryId,
    add,
    updateInfo,
    remove
};