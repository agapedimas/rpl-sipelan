const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const LogCategoryRepository = require("../repositories/logCategory.repository");
const LogCategory = require("../models/logCategory.model");

/**
 * @returns { Promise<Array<LogCategory>> }
 */
async function findAll() {
    const logCategories = await LogCategoryRepository.findAll();
    return logCategories;
}
/**
 * @param { string } query
 * @returns { Promise<Array<LogCategory>> }
 */
async function findAllByQuery(query) {
    if (isMissing(query))
        return [];

    return await LogCategoryRepository.findAllByQuery(trimString(query));
}

/**
 * @param { typeof LogCategory.prototype.categoryId } categoryId
 * @returns { Promise<LogCategory> }
 */
async function findByLogCategoryId(categoryId) {
    if (isMissing(categoryId))
        return null;

    return await LogCategoryRepository.findByLogCategoryId(categoryId);
}
/**
 * @param { typeof LogCategory.prototype.id } logCategoryId 
 * @returns { Promise<boolean> }
 */
async function doesLogCategoryExist(logCategoryId) {
    if (isMissing(logCategoryId))
        return false;

    return (await LogCategoryRepository.findByLogCategoryId(logCategoryId)) != null;
}

/**
 * @param { typeof LogCategory.prototype.name } name
 * @param { typeof LogCategory.prototype.type } type
 * @param { typeof LogCategory.prototype.unit } unit
 * @param { typeof LogCategory.prototype.isSummarized } isSummarized
 * @returns { typeof LogCategory.prototype.id } 
 */
async function add(name, type, unit, isSummarized) {
    if (isMissing(name) || isMissing(type))
        return null;

    return await LogCategoryRepository.add(
        trimString(name),
        trimString(type),
        unit == null ? null : trimString(unit),
        isSummarized == null ? false : isSummarized
    );
}

/**
 * @param { typeof LogCategory.prototype.categoryId } categoryId
 * @param {{ 
 *      name: LogCategory.prototype.name, 
 *      type: LogCategory.prototype.type, 
 *      unit: LogCategory.prototype.unit,
 *      isSummarized: LogCategory.prototype.isSummarized
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(categoryId, updatedInfo) {
    if (isMissing(categoryId) || !hasProvidedFields(updatedInfo, ["name", "type", "unit", "isSummarized"]))
        return false;

    if (hasBlankProvidedField(updatedInfo, ["name", "type", "isSummarized"]))
        return false;

    return await LogCategoryRepository.updateInfo(
        categoryId,
        updatedInfo.name == null ? null : trimString(updatedInfo.name),
        updatedInfo.type == null ? null : trimString(updatedInfo.type),
        updatedInfo.unit == null ? updatedInfo.unit : trimString(updatedInfo.unit),
        updatedInfo.isSummarized
    );
}

/**
 * @param { number } categoryId
 * @returns { Promise<boolean> }
 */
async function remove(categoryId) {
    if (isMissing(categoryId))
        return false;

    return await LogCategoryRepository.remove(categoryId);
}

module.exports = {
    findAll, findAllByQuery, findByLogCategoryId,
    doesLogCategoryExist,
    add,
    updateInfo,
    remove
};