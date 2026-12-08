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
    let { name, type, unit } = req.body;

    if (ValidatorUtil.areFieldsEmpty([name, type]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, "Name and Type are required.");
    }

    return next();
}

/** 
 * Make sure given Name, Type, and Unit are valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { logCategoryId } = req.params;
    let { name, type, unit } = req.body;

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name);
        if (nameValidationResult !== "OK")
            return ResponseUtil.sendApiResponse(res, 400,
                LanguageUtil.getString(req.session.languageId, "disasterType.name.errors." + nameValidationResult));

        if (name.length > 128)
            return ResponseUtil.sendApiResponse(res, 400, "Name is too long.");
    }

    if (type != null) {
        const ALLOWED_TYPES = ["string", "number", "boolean"];
        if (ALLOWED_TYPES.includes(type) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Data type should be string, number, or boolean.");
        }
    }

    return next();
}

/** 
 * Make sure given Log Category ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { logCategoryId } = req.params;
    let { name, type, unit } = req.body;
    
    if (logCategoryId != null) {
        if (await LogCategoryService.doesLogCategoryExist(logCategoryId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Log Category is not found.");
       }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkExistence
}