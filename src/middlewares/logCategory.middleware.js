const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const LogCategoryService = require("../services/logCategory.service");


/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { logCategoryId } = req.params;
    let { name, type, unit, isSummarized } = req.body;

    if (ValidatorUtil.areFieldsEmpty([name, type, isSummarized]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "log_category.errors.LOG_CATEGORY_FIELDS_REQUIRED"));
    }

    return next();
}

/** 
 * Make sure given Name, Type, and Unit are valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { logCategoryId } = req.params;
    let { name, type, unit, isSummarized } = req.body;
    let { languageId } = req.session;

    if (name != null) {
        if (name.length > 128) {
            const errorString = LanguageUtil.getString(languageId, "log_category.name.errors.TOO_LONG");
            return ResponseUtil.sendApiResponse(res, 400, errorString);
        }
    }

    if (unit != null) {
        if (unit.length > 64) {
            const errorString = LanguageUtil.getString(languageId, "log_category.unit.errors.TOO_LONG");
            return ResponseUtil.sendApiResponse(res, 400, errorString);
        }
    }

    if (type != null) {
        const ALLOWED_TYPES = ["string", "number", "boolean"];
        if (ALLOWED_TYPES.includes(type) === false) {
            const errorString = LanguageUtil.getString(languageId, "log_category.type.errors.INVALID");
            return ResponseUtil.sendApiResponse(res, 400, errorString);
        }
    }

    if (isSummarized != null) {
        if (isSummarized === "true") {
            isSummarized = true;
        }
        else if (isSummarized === "false") {
            isSummarized = false;
        }
        else if (typeof isSummarized !== "boolean") {
            const errorString = LanguageUtil.getString(languageId, "log_category.isSummarized.errors.INVALID");
            return ResponseUtil.sendApiResponse(res, 400, errorString);
        }

        req.body.isSummarized = isSummarized;
    }

    return next();
}

/** 
 * Make sure given Log Category ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { logCategoryId } = req.params;
    let { name, type, unit, isSummarized } = req.body;
    
    if (logCategoryId != null) {
        if (await LogCategoryService.doesLogCategoryExist(logCategoryId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "log_category.errors.LOG_CATEGORY_NOT_FOUND"));
       }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkExistence
}