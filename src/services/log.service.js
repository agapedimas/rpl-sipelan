const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const ImageUtil = require("../utils/image.util");
const LogRepository = require("../repositories/log.repository");
const LogCategoryService = require("./logCategory.service");

const Report = require("../models/report.model");
const Log = require("../models/log.model");
const LogSummary = require("../models/logSummary.model");

/**
 * @param { typeof Log.prototype.type } type 
 * @param { typeof Log.prototype.value } value 
 * @returns { boolean }
 */
function validateLogValue(type, value) {
    switch (type) {
        case "number":
            return !isNaN(value) && value !== "";
        case "boolean":
            return value === "true" || value === "false" || value === "1" || value === "0" || typeof value === "boolean";
        case "string":
        default:
            return typeof value === "string";
    }
}

/**
 * @param { typeof Log.prototype.reportId } reportId
 * @param { typeof Log.prototype.reporterId } reporterId
 * @param { typeof Log.prototype.logCategoryId } logCategoryId
 * @param { typeof Log.prototype.value } value
 * @param { typeof Log.prototype.time } time 
 * @param { typeof Log.prototype.pictureBuffer } pictureBuffer
 * @returns { typeof Log.prototype.id } Log ID
 */
async function add(reportId, reporterId, logCategoryId, value, time, pictureBuffer) {
    if ([reportId, reporterId, logCategoryId, value].some(isMissing))
        return null;

    value = trimString(value);
    const category = await LogCategoryService.findById(logCategoryId);
    if (!category)
        throw new Error("Log category not found.");
    if (!validateLogValue(category.type, value))
        throw new Error(`Value '${value}' does not match the category type '${category.type}'.`);

    return await LogRepository.add(
        value, time == null ? Date.now() : time,
        pictureBuffer == null ? null : pictureBuffer,
        reporterId, logCategoryId, reportId
    );
}

/**
 * @param { typeof Log.prototype.id } logId
 * @param {{ 
 *      value: typeof Log.prototype.value, 
 *      time: typeof Log.prototype.time, 
 *      logCategoryId: typeof Log.prototype.logCategoryId 
 * }} updatedInfo
 * @returns { Promise<boolean> }
 */
async function updateInfo(logId, updatedInfo) {
    if (isMissing(logId) || !hasProvidedFields(updatedInfo, ["value", "time", "logCategoryId"]))
        return false;

    const value = updatedInfo.value == null ? null : trimString(updatedInfo.value);
    if (hasBlankProvidedField(updatedInfo, ["value", "time", "logCategoryId"]))
        return false;

    if (updatedInfo.logCategoryId != null) {
        if (isMissing(updatedInfo.logCategoryId))
            return false;
        const category = await LogCategoryService.findById(updatedInfo.logCategoryId);
        if (!category)
            throw new Error("Log category not found.");
        if (value != null && !validateLogValue(category.type, value))
            throw new Error(`Value does not match the category type '${category.type}'.`);
    }

    return await LogRepository.updateInfo(logId, value, updatedInfo.time, updatedInfo.logCategoryId);
}

/**
 * @param { typeof Log.prototype.id } logId
 * @returns { Promise<typeof Log.prototype.picture> }
 */
async function getPicture(logId) {
    if (isMissing(logId))
        return null;

    return await LogRepository.getPicture(logId);
}

/**
 * @param { typeof Log.prototype.id } logId 
 * @param { typeof Log.prototype.picture } pictureBuffer 
 * @returns { Promise<boolean> }
 */
async function setPicture(logId, pictureBuffer) {
    if (isMissing(logId) || pictureBuffer == null)
        return false;

    const resizedPictureBuffer = await ImageUtil.resizeBuffer(pictureBuffer, {
        width: 1024, height: 1024,
        horizontalAlignment: "center", verticalAlignment: "center"
    });
    return await LogRepository.updatePicture(logId, resizedPictureBuffer);
}

/**
 * @param { typeof Report.prototype.id } reportId
 * @returns { Promise<Array<LogSummary>> }
 */
async function getLogSummaryByReportId(reportId) {
    if (isMissing(reportId))
        return [];

    return await LogRepository.getLogSummaryByReportId(reportId);
}

/**
 * @param { typeof Log.prototype.id } logId 
 * @returns { Promise<boolean> }
 */
async function removePicture(logId) {
    if (isMissing(logId))
        return false;

    return await LogRepository.updatePicture(logId, null);
}

/**
 * @returns { Promise<Array<Log>> }
 */
async function findAll() {
    return await LogRepository.findAll();
}

/**
 * @param { typeof Log.prototype.id } id
 * @returns { Promise<Array<Log>> }
 */
async function findByLogId(logId) {
    if (isMissing(logId))
        return null;

    return await LogRepository.findByLogId(logId);
}

/**
 * @param { typeof Log.prototype.reportId } reportId
 * @returns { Promise<Array<Log>> }
 */
async function findAllByReportId(reportId) {
    if (isMissing(reportId))
        return [];

    return await LogRepository.findAllByReportId(reportId);
}

/**
 * @param { typeof Log.prototype.reporterId } reporterId
 * @returns { Promise<Array<Log>> }
 */
async function findAllByReporterId(reporterId) {
    if (isMissing(reporterId))
        return [];

    return await LogRepository.findAllByReporterId(reporterId);
}

/**
 * @param { typeof Log.prototype.logCategoryId } logCategoryId
 * @returns { Promise<Array<Log>> }
 */
async function findAllByLogCategoryId(logCategoryId) {
    if (isMissing(logCategoryId))
        return [];

    return await LogRepository.findAllByLogCategoryId(logCategoryId);
}

/**
 * @param { typeof Log.prototype.id } logId
 * @returns { Promise<boolean> }
 */
async function remove(logId) {
    if (isMissing(logId))
        return false;

    return await LogRepository.remove(logId);
}

module.exports = {
    add,
    updateInfo, 
    getPicture, setPicture, removePicture,
    getLogSummaryByReportId,
    findAll, findByLogId, findAllByReportId,
    findAllByReporterId, findAllByLogCategoryId,
    remove
};