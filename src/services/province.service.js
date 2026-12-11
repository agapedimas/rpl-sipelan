const { isMissing, trimString } = require("../utils/serviceInput.util");
const ProvinceRepository = require("../repositories/province.repository");

const Province = require("../models/province.model");

/**
 * @param { typeof Province.prototype.name } name 
 * @returns { Promise<typeof Province.prototype.id> }
 */
async function add(name) {
    if (isMissing(name))
        return null;

    return await ProvinceRepository.add(trimString(name));
}

/**
 * @param { typeof Province.prototype.id } provinceId 
 * @param {{
 *      name: typeof Province.prototype.name
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(provinceId, updatedInfo) {
    if (isMissing(provinceId) || isMissing(updatedInfo?.name))
        return false;

    return await ProvinceRepository.updateInfo(provinceId, trimString(updatedInfo.name));
}

/**
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<boolean> }
 */
async function remove(provinceId) {
    if (isMissing(provinceId))
        return false;

    return await ProvinceRepository.remove(provinceId);
}

/**
 * @returns { Promise<Array<Province>> }
 */
async function findAll() {
    const provinces = await ProvinceRepository.findAll();
    return provinces;
}

/**
 * @param { string } query 
 * @returns { Promise<Array<Province>> }
 */
async function findAllByQuery(query) {
    if (isMissing(query))
        return [];

    return await ProvinceRepository.findAllByQuery(trimString(query));
}

/**
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<Province?> }
 */
async function findByProvinceId(provinceId) {
    if (isMissing(provinceId))
        return null;

    return await ProvinceRepository.findByProvinceId(provinceId);
}

/**
 * @param { typeof Province.prototype.name } provinceName 
 * @returns { Promise<Province?> }
 */
async function findByProvinceName(provinceName) {
    if (isMissing(provinceName))
        return null;

    return await ProvinceRepository.findByProvinceName(trimString(provinceName));
}

/**
 * @param { typeof Province.prototype.id } provinceId 
 * @returns { Promise<boolean> }
 */
async function doesProvinceExist(provinceId) {
    if (isMissing(provinceId))
        return false;

    return (await ProvinceRepository.findByProvinceId(provinceId)) != null;
}

module.exports = {
    add, updateInfo, remove,
    findAll, findAllByQuery, findByProvinceId, findByProvinceName,
    doesProvinceExist
}
