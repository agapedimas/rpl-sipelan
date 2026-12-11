const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const ProvinceRepository = require("../repositories/province.repository");
const CityRepository = require("../repositories/city.repository");

const Province = require("../models/province.model");
const City = require("../models/city.model");

/**
 * @param { typeof City.prototype.name } name 
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<typeof City.prototype.id> }
 */
async function add(name, provinceId) {
    if (isMissing(name) || isMissing(provinceId))
        return null;

    return await CityRepository.add(trimString(name), provinceId);
}

/**
 * @param { typeof City.prototype.id } cityId 
 * @param {{
 *      name: typeof City.prototype.name,
 *      provinceId: typeof Province.prototype.id
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(cityId, updatedInfo) {
    if (isMissing(cityId) || !hasProvidedFields(updatedInfo, ["name", "provinceId"]))
        return false;

    if (hasBlankProvidedField(updatedInfo, ["name", "provinceId"]))
        return false;

    return await CityRepository.updateInfo(
        cityId,
        updatedInfo.name == null ? null : trimString(updatedInfo.name),
        updatedInfo.provinceId
    );
}

/**
 * @param { typeof City.prototype.id } cityId 
 * @returns { Promise<boolean> }
 */
async function remove(cityId) {
    if (isMissing(cityId))
        return false;

    return await CityRepository.remove(cityId);
}

/**
 * @param { string } query 
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<Array<City>> }
 */
async function findAllByQueryAndProvinceId(query, provinceId) {
    if (isMissing(query) || isMissing(provinceId))
        return [];

    return await CityRepository.findAllByQueryAndProvinceId(trimString(query), provinceId);
}

/**
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<Array<City>> }
 */
async function findAllByProvinceId(provinceId) {
    if (isMissing(provinceId))
        return [];

    return await CityRepository.findAllByProvinceId(provinceId);
}

/**
 * @param { typeof City.prototype.id } cityId 
 * @returns { Promise<City?> }
 */
async function findByCityId(cityId) {
    if (isMissing(cityId))
        return null;

    return await CityRepository.findByCityId(cityId);
}

/**
 * @param { typeof City.prototype.name } cityName
 * @param { typeof City.prototype.provinceId } provinceId
 * @returns { Promise<City?> }
*/
async function findByCityNameAndProvinceId(cityName, provinceId) {
    if (isMissing(cityName) || isMissing(provinceId))
        return null;

    return await CityRepository.findByCityNameAndProvinceId(trimString(cityName), provinceId);
}

/**
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<boolean> }
 */
async function doesCityExist(cityId) {
    if (isMissing(cityId))
        return false;

    return (await CityRepository.findByCityId(cityId)) != null;
}

/**
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<Province?> }
 */
async function getProvince(cityId) {
    if (isMissing(cityId))
        return null;

    const city = await CityRepository.findByCityId(cityId);
    if (city == null)
        return null;

    return await ProvinceRepository.findByProvinceId(city.provinceId);
}

module.exports = {
    add, updateInfo, remove,
    findAllByQueryAndProvinceId, findAllByProvinceId, findByCityId, findByCityNameAndProvinceId,
    getProvince,
    doesCityExist
}