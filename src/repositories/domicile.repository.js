const Database = require("../database");
const SqlUtil = require("../utils/sql.util");

const District = require("../models/district.model");
const Domicile = require("../models/domicile.model");

/**
 * Return all domiciles.
 * Sorted by District name.
 * @returns { Promise<Array<Domicile>> }
 */
async function findAll() {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM Domicile
            ORDER BY LOWER(districtName)
            `
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Domicile);
    return dataResults || [];
}

/**
 * Return all domiciles matching the supplied filters.
 * Sorted by District name.
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<Array<Domicile>> }
 */
async function findAllByCityId(cityId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM Domicile
            WHERE cityId = ?
            ORDER BY LOWER(districtName)
            `, 
            cityId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Domicile);
    return dataResults || [];
}

/**
 * Return the matching domicile.
 * @param { typeof District.prototype.id } districtId
 * @returns { Promise<Domicile?> }
 */
async function findByDistrictId(districtId) {
    const queryResult = 
        await Database.doQuery(
            `
            SELECT *
            FROM DomicileStats
            WHERE districtId = ?
            LIMIT 1
            `, 
            districtId
        );
    const dataResults = SqlUtil.convertRowToClass(queryResult.rows, Domicile);
    return dataResults?.at(0) || null;
}

module.exports = {
    findAll,
    findAllByCityId,
    findByDistrictId
};