const LogCategoryRepository = require("../repositories/logCategory.repository");
const LogCategory = require("../models/logCategory.model");

/**
 * @returns { Promise<Array<LogCategory>> }
 */
async function findAll() {
    return await LogCategoryRepository.findAll();
}

/**
 * @param { typeof LogCategory.prototype.categoryId } categoryId
 * @returns { Promise<LogCategory> }
 */
async function findById(categoryId) {
    return await LogCategoryRepository.findById(categoryId);
}
/**
 * @param { typeof LogCategory.prototype.id } logCategoryId 
 * @returns { Promise<boolean> }
 */
async function doesLogCategoryExist(logCategoryId) {
    const logCategory = await LogCategoryRepository.findById(logCategoryId);
    return logCategory !== null;
}

/**
 * @param { typeof LogCategory.prototype.name } name
 * @param { typeof LogCategory.prototype.type } type
 * @param { typeof LogCategory.prototype.unit } unit
 * @returns { typeof LogCategory.prototype.id } 
 */
async function add(name, type, unit) {
    const logCategoryId = await LogCategoryRepository.add(name, type, unit);
    return logCategoryId;
}

/**
 * @param { typeof LogCategory.prototype.categoryId } categoryId
 * @param {{ 
 *      name: LogCategory.prototype.name, 
 *      type: LogCategory.prototype.type, 
 *      unit: LogCategory.prototype.unit 
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(categoryId, updatedInfo) {
    const isSuccess = await LogCategoryRepository.updateInfo(
        categoryId,
        updatedInfo.name,
        updatedInfo.type,
        updatedInfo.unit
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
    findAll, findById,
    doesLogCategoryExist,
    add,
    updateInfo,
    remove
};