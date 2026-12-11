const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const City = require("../models/city.model");
const District = require("../models/district.model");

/**
 * Return all districts matching the supplied filters.
 * Sorted by name.
 * @param { string } query
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<Array<District>> }
 */
async function findAllByQueryAndCityId(query, cityId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM DistrictView
            WHERE
                LOWER(name) LIKE LOWER(?) AND
                cityId = ?
            ORDER BY LOWER(name)
            `, 
            ["%" + query + "%", cityId]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, District);
    return dataResults || [];
}

/**
 * Return all districts matching the supplied filters.
 * Sorted by name.
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<Array<District>> }
 */
async function findAllByCityId(cityId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM DistrictView
            WHERE cityId = ?
            ORDER BY LOWER(name)
            `, 
            cityId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, District);
    return dataResults || [];
}

/**
 * Return the matching district.
 * @param { typeof District.prototype.id } districtId
 * @returns { Promise<District?> }
 */
async function findByDistrictId(districtId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM District
            WHERE id = ?
            LIMIT 1
            `, 
            districtId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, District);
    return dataResults?.at(0) || null;
}

/**
 * Return the matching district.
 * @param { typeof District.prototype.name } districtName
 * @param { typeof District.prototype.cityId } cityId
 * @returns { Promise<District?> }
 */
async function findByDistrictNameAndCityId(districtName, cityId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM District
            WHERE
                name = ? AND
                cityId = ?
            LIMIT 1
            `, 
            [districtName, cityId]
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, District);
    return dataResults?.at(0) || null;
}

/**
 * Return the matching district.
 * @param { typeof District.prototype.postalCode } postalCode
 * @returns { Promise<District?> }
 */
async function findByPostalCode(postalCode) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM District
            WHERE postalCode = ?
            LIMIT 1
            `, 
            postalCode
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, District);
    return dataResults?.at(0) || null;
}

/**
 * Create a district and return its ID.
 * @param { typeof District.prototype.name } name
 * @param { typeof District.prototype.postalCode } postalCode
 * @param { typeof District.prototype.cityId } cityId
 * @returns { Promise<typeof District.prototype.id> } District id
 */
async function add(name, postalCode, cityId) {
    const queryResult = 
        await Database.doQuery(
            `
            INSERT INTO District
                (name, postalCode, cityId)
            VALUES
                (?, ?, ?)
            `, 
            [name, postalCode, cityId]
        );
    return queryResult.insertId;
}

/**
 * Update the supplied district details.
 * @param { typeof District.prototype.id } districtId
 * @param { typeof District.prototype.name } name
 * @param { typeof District.prototype.postalCode } postalCode
 * @param { typeof District.prototype.cityId } cityId
 * @returns { Promise<boolean> } Result of execution
 */
async function updateInfo(districtId, name, postalCode, cityId) {
    const queryResult =
        await Database.doQuery(
            `
            UPDATE District
            SET
                name = COALESCE(?, name), 
                postalCode = COALESCE(?, postalCode), 
                cityId = COALESCE(?, cityId)
            WHERE 
                id = ?
            `, 
            [name, postalCode, cityId, districtId]
        );

    return queryResult.isSuccess;
}

/**
 * Delete the specified district.
 * @param { typeof District.prototype.id } districtId
 * @returns { Promise<boolean> }
 */
async function remove(districtId) {
    const queryResult =
        await Database.doQuery(
            `
            DELETE FROM District
            WHERE id = ?
            `, 
            districtId
        );

    return queryResult.isSuccess;
}

module.exports = {
    findAllByQueryAndCityId,
    findAllByCityId,
    findByDistrictId,
    findByDistrictNameAndCityId,
    findByPostalCode,
    add,
    updateInfo,
    remove
};