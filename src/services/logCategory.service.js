const LogCategoryRepository = require("../repositories/logCategory.repository");
const LogCategory = require("../models/logCategory.model");

const ALLOWED_TYPES = ["string", "number", "boolean"];

/**
 * @param { typeof LogCategory.prototype.type } type 
 * @returns { typeof ALLOWED_TYPES }
 */
function isValidType(type) {
    return ALLOWED_TYPES.includes(type);
}

function validateName(name) {
    if (typeof name !== "string" || name.trim() === "") {
        throw new Error("Log category name is required.");
    }

    if (name.trim().length > 128) {
        throw new Error("Log category name must not exceed 128 characters.");
    }

    return name.trim();
}

function validateUnit(unit) {
    if (unit == null) return unit;

    if (typeof unit !== "string") {
        throw new Error("Log category unit must be a string.");
    }

    if (unit.length > 64) {
        throw new Error("Log category unit must not exceed 64 characters.");
    }

    return unit;
}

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
    name = validateName(name);

    if (!isValidType(type)) {
        throw new Error(`Invalid log category type. Allowed types: ${ALLOWED_TYPES.join(", ")}`);
    }

    unit = validateUnit(unit);

    return await LogCategoryRepository.add(name, type, unit);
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
    if (
        updatedInfo.name === undefined &&
        updatedInfo.type === undefined &&
        updatedInfo.unit === undefined
    ) {
        throw new Error("At least one field must be provided.");
    }

    if (updatedInfo.name !== undefined) {
        updatedInfo.name = validateName(updatedInfo.name);
    }

    if (
        updatedInfo.type !== undefined &&
        updatedInfo.type !== null &&
        !isValidType(updatedInfo.type)
    ) {
        throw new Error(
            `Invalid log category type. Allowed types: ${ALLOWED_TYPES.join(", ")}`
        );
    }

    if (updatedInfo.unit !== undefined) {
        updatedInfo.unit = validateUnit(updatedInfo.unit);
    }

    const existingCategory = await LogCategoryRepository.findById(categoryId);

    if (existingCategory == null) {
        return null;
    }

    return await LogCategoryRepository.updateInfo(
        categoryId,
        updatedInfo.name,
        updatedInfo.type,
        updatedInfo.unit
    );
}

/**
 * @param { number } categoryId
 * @returns { Promise<boolean> }
 */
async function remove(categoryId) {
    const existingCategory = await LogCategoryRepository.findById(categoryId);

    if (existingCategory == null) {
        return null;
    }

    return await LogCategoryRepository.remove(categoryId);
}

module.exports = {
    findAll, findById,
    doesLogCategoryExist,
    add,
    updateInfo,
    remove,
    isValidType
};