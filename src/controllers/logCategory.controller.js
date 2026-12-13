const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const LogCategoryService = require("../services/logCategory.service");

/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { query } = req.query;
    let logCategories;
    
    if (query)
        logCategories = await LogCategoryService.findAllByQuery(query);
    else 
        logCategories = await LogCategoryService.findAll();

    return ResponseUtil.sendApiResponse(res, 200, null, { logCategories });
}

/** @type {import("express").RequestHandler} */
async function findByLogCategoryId(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const logCategory = await LogCategoryService.findByLogCategoryId(logCategoryId);

    if (!logCategory)
        return ResponseUtil.sendApiResponse(res, 404, LanguageUtil.getString(req.session.languageId, "log_category.errors.LOG_CATEGORY_NOT_FOUND"));

    return ResponseUtil.sendApiResponse(res, 200, null, { logCategory });
}

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const { name, type, unit, isSummarized } = req.body;
    
    const logCategoryId = await LogCategoryService.add(name, type, unit, isSummarized);

    if (logCategoryId)
        return ResponseUtil.sendApiResponse(res, 201, null, { logCategoryId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log_category.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const { name, type, unit, isSummarized } = req.body;

    const isSuccess = await LogCategoryService.updateInfo(logCategoryId, {
        name,
        type,
        unit,
        isSummarized
    });

    if (isSuccess === true)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log_category.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const isSuccess = await LogCategoryService.remove(logCategoryId);

    if (isSuccess === true)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log_category.errors.UNKNOWN"));
}

module.exports = {
    find, findByLogCategoryId,
    add, updateInfo,
    remove
};