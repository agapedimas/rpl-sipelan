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
    const logCategories = await LogCategoryRepository.findAllByQuery(query);
    return logCategories;
}

/**
 * @param { typeof LogCategory.prototype.categoryId } categoryId
 * @returns { Promise<LogCategory> }
 */
async function findById(categoryId) {
    const logCategory = await LogCategoryRepository.findByLogCategoryId(categoryId);
    return logCategory;
}
/**
 * @param { typeof LogCategory.prototype.id } logCategoryId 
 * @returns { Promise<boolean> }
 */
async function doesLogCategoryExist(logCategoryId) {
    const logCategory = await LogCategoryRepository.findByLogCategoryId(logCategoryId);
    return logCategory !== null;
}

/**
 * @param { typeof LogCategory.prototype.name } name
 * @param { typeof LogCategory.prototype.type } type
 * @param { typeof LogCategory.prototype.unit } unit
 * @param { typeof LogCategory.prototype.isSummarized } isSummarized
 * @returns { typeof LogCategory.prototype.id } 
 */
async function add(name, type, unit, isSummarized) {
    const logCategoryId = await LogCategoryRepository.add(name, type, unit, isSummarized);
    return logCategoryId;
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
    const isSuccess = await LogCategoryRepository.updateInfo(
        categoryId,
        updatedInfo.name,
        updatedInfo.type,
        updatedInfo.unit,
        updatedInfo.isSummarized
    );
    return isSuccess;
}

/**
 * @param { number } categoryId
 * @returns { Promise<boolean> }
 */
async function remove(categoryId) {
    const isSuccess = await LogCategoryRepository.remove(categoryId);
    return isSuccess
}

module.exports = {
    findAll, findAllByQuery, findById,
    doesLogCategoryExist,
    add,
    updateInfo,
    remove
};