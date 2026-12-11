const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const ProvinceRepository = require("../repositories/province.repository");
const CityRepository = require("../repositories/city.repository");
const DistrictRepository = require("../repositories/district.repository");

const Province = require("../models/province.model");
const City = require("../models/city.model");
const District = require("../models/district.model");

/**
 * @param { typeof District.prototype.name } name 
 * @param { typeof District.prototype.postalCode } postalCode
 * @param { typeof District.prototype.cityId } cityId
 * @returns { Promise<typeof District.prototype.id> }
 */
async function add(name, postalCode, cityId) {
    if ([name, postalCode, cityId].some(isMissing))
        return null;

    return await DistrictRepository.add(trimString(name), trimString(postalCode), cityId);
}

/**
 * @param { typeof District.prototype.id } districtId 
 * @param {{
 *      name: typeof District.prototype.name,
 *      postalCode: typeof District.prototype.postalCode,
 *      cityId: typeof City.prototype.id
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(districtId, updatedInfo) {
    if (isMissing(districtId) || !hasProvidedFields(updatedInfo, ["name", "postalCode", "cityId"]))
        return false;

    if (hasBlankProvidedField(updatedInfo, ["name", "postalCode", "cityId"]))
        return false;

    return await DistrictRepository.updateInfo(
        districtId,
        updatedInfo.name == null ? null : trimString(updatedInfo.name),
        updatedInfo.postalCode == null ? null : trimString(updatedInfo.postalCode),
        updatedInfo.cityId
    );
}

/**
 * @param { typeof District.prototype.id } districtId 
 * @returns { Promise<boolean> }
 */
async function remove(districtId) {
    if (isMissing(districtId))
        return false;

    return await DistrictRepository.remove(districtId);
}

/**
 * @param { string } query 
 * @param { typeof City.prototype.id } cityId
 * @returns { Promise<Array<District>> }
 */
async function findAllByQueryAndCityId(query, cityId) {
    if (isMissing(query) || isMissing(cityId))
        return [];

    return await DistrictRepository.findAllByQueryAndCityId(trimString(query), cityId);
}

/**
 * @param { typeof City.prototype.id } cityId 
 * @returns { Promise<Array<District>> }
 */
async function findAllByCityId(cityId) {
    if (isMissing(cityId))
        return [];

    return await DistrictRepository.findAllByCityId(cityId);
}

/**
 * @param { typeof District.prototype.id } districtId 
 * @returns { Promise<District?> }
 */
async function findByDistrictId(districtId) {
    if (isMissing(districtId))
        return null;

    return await DistrictRepository.findByDistrictId(districtId);
}

/**
 * @param { typeof District.prototype.name } districtName 
 * @param { typeof District.prototype.cityId } cityId
 * @returns { Promise<District?> }
 */
async function findByDistrictNameAndCityId(districtName, cityId) {
    if (isMissing(districtName) || isMissing(cityId))
        return null;

    return await DistrictRepository.findByDistrictNameAndCityId(trimString(districtName), cityId);
}

/**
 * @param { typeof District.prototype.postalCode } postalCode 
 * @returns { Promise<District?> }
 */
async function findByPostalCode(postalCode) {
    if (isMissing(postalCode))
        return null;

    return await DistrictRepository.findByPostalCode(trimString(postalCode));
}

/**
 * @param { typeof District.prototype.id } districtId
 * @returns { Promise<boolean> }
 */
async function doesDistrictExist(districtId) {
    if (isMissing(districtId))
        return false;

    return (await DistrictRepository.findByDistrictId(districtId)) != null;
}

/**
 * @param { typeof District.prototype.id } districtId
 * @returns { Promise<City?> }
 */
async function getCity(districtId) {
    if (isMissing(districtId))
        return null;

    const district = await DistrictRepository.findByDistrictId(districtId);
    if (district == null)
        return null;

    return await CityRepository.findByCityId(district.cityId);
}

module.exports = {
    add, updateInfo, remove,
    findAllByQueryAndCityId, findAllByCityId, findByPostalCode, findByDistrictNameAndCityId, findByDistrictId,
    getCity,
    doesDistrictExist
}