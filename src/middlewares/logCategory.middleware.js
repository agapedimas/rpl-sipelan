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
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "log_category.errors.required_fields"));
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

    if (name != null) {
        if (name.length > 128)
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log_category.errors.name_too_long"));
    }

    if (type != null) {
        const ALLOWED_TYPES = ["string", "number", "boolean"];
        if (ALLOWED_TYPES.includes(type) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log_category.errors.invalid_type"));
        }
    }

    if (isSummarized != null) {
        if (isSummarized === "true")
            isSummarized = true;
        else if (isSummarized === "false")
            isSummarized = false;
        else if (typeof isSummarized !== "boolean")
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log_category.errors.invalid_summary_flag"));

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
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "log_category.errors.not_found"));
       }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkExistence
}