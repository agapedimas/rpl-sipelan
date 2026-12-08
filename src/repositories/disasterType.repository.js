const Database = require("../database");
const DisasterType = require("../models/disasterType.model");
const SqlUtil = require("../utils/sql.util");

/**
 * @returns {Promise<Array<DisasterType>>}
 */
async function findAll() {
    const queryResult = await Database.doQuery(
        "SELECT * FROM DisasterTypeView ORDER BY LOWER(name)"
    );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        DisasterType
    );

    return dataResults || [];
}

/**
 * @param { string } query 
 * @returns {Promise<Array<DisasterType>>}
 */
async function findAllByQuery(query) {
    const queryResult = await Database.doQuery(
        "SELECT * FROM DisasterTypeView WHERE LOWER(name) LIKE LOWER(?) ORDER BY LOWER(name)",
        "%" + query + "%"
    );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        DisasterType
    );

    return dataResults || [];
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<DisasterType?> }
 */
async function findByDisasterTypeId(disasterTypeId) {
    const queryResult = await Database.doQuery(
        "SELECT * FROM DisasterTypeView WHERE id = ? LIMIT 1",
        disasterTypeId
    );

    const dataResults = SqlUtil.convertRowToClass(
        queryResult.rows,
        DisasterType
    );

    return dataResults?.at(0) || null;
}

/**
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function add(name) {
    const queryResult = await Database.doQuery(
    `INSERT INTO DisasterType
    (name)
    VALUES(?)`,name);

    return queryResult.insertId;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function updateName(disasterTypeId, name) {
    const queryResult = await Database.doQuery(`
        UPDATE DisasterType 
        SET name = COALESCE(?, name)
        WHERE id = ?`,
        [name, disasterTypeId]
    );

    return queryResult.isSuccess;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function remove(disasterTypeId) {
    const queryResult = await Database.doQuery(
    `DELETE FROM DisasterType
    WHERE
        id = ?`,disasterTypeId);

    return queryResult.isSuccess;
}

module.exports = {
    findAll,
    findAllByQuery,
    findByDisasterTypeId,
    add,
    updateName,
    remove
};