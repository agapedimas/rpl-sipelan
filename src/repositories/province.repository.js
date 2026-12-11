const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const Province = require("../models/province.model");

/**
 * Return all provinces.
 * Sorted by name.
 * @returns { Promise<Array<Province>> }
 */
async function findAll() {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM ProvinceView
            ORDER BY LOWER(name)
            `
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Province);
    return dataResults || [];
}

/**
 * Return all provinces matching the supplied filters.
 * Sorted by name.
 * @param { string } query
 * @returns { Promise<Array<Province>> }
 */
async function findAllByQuery(query) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM ProvinceView
            WHERE LOWER(name) LIKE LOWER(?)
            ORDER BY LOWER(name)
            `, 
            "%" + query + "%"
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Province);
    return dataResults || [];
}

/**
 * Return the matching province.
 * @param { typeof Province.prototype.id } provinceId
 * @returns { Promise<Province?> }
 */
async function findByProvinceId(provinceId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM Province
            WHERE id = ?
            LIMIT 1
            `, 
            provinceId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Province);
    return dataResults?.at(0) || null;
}

/**
 * Return the matching province.
 * @param { typeof Province.prototype.name } provinceName
 * @returns { Promise<Province?> }
 */
async function findByProvinceName(provinceName) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM Province
            WHERE name = ?
            LIMIT 1
            `, 
            provinceName
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Province);
    return dataResults?.at(0) || null;
}

/**
 * Create a province and return its ID.
 * @param { typeof Province.prototype.name } name
 * @returns { Promise<typeof Province.prototype.id> } Province id
 */
async function add(name) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO Province
                (name)
            VALUES
                (?)
            `, 
            name
        );
    return queryResult.insertId;
}

/**
 * Update the supplied province details.
 * @param { typeof Province.prototype.id } provinceId
 * @param { typeof Province.prototype.name } name
 * @returns { Promise<boolean> } Result of execution
 */
async function updateInfo(provinceId, name) {
    const queryResult =
        await Database.doQuery(
            `
            UPDATE Province
            SET name = COALESCE(?, name)
            WHERE id = ?
            `, 
            [name, provinceId]
        );

    return queryResult.isSuccess;
}

/**
 * Delete the specified province.
 * @param { typeof Province.prototype.id } provinceId
 * @returns { Promise<boolean> }
 */
async function remove(provinceId) {
    const queryResult =
        await Database.doQuery(
            `
            DELETE FROM Province
            WHERE id = ?
            `, 
            provinceId
        );

    return queryResult.isSuccess;
}

module.exports = {
    findAll,
    findAllByQuery,
    findByProvinceId,
    findByProvinceName,
    add,
    updateInfo,
    remove
};