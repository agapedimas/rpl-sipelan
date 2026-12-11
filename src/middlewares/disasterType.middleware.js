const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const DisasterTypeService = require("../services/disasterType.service");


/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { disasterTypeId } = req.params;
    let { name } = req.body;

    if (ValidatorUtil.areFieldsEmpty([name]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, "Name is required.");
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { disasterTypeId } = req.params;
    let { name } = req.body;

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name);
        if (nameValidationResult !== "OK")
            return ResponseUtil.sendApiResponse(res, 400,
                LanguageUtil.getString(req.session.languageId, "disasterType.name.errors." + nameValidationResult));

        if (name.length > 128)
            return ResponseUtil.sendApiResponse(res, 400, "Name is too long.");
    }

    return next();
}

/** 
 * Make sure given Disaster Type ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { disasterTypeId } = req.params;
    let { name } = req.body;
    
    if (disasterTypeId != null) {
        if (await DisasterTypeService.doesDisasterTypeExist(disasterTypeId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Disaster Type is not found.");
       }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkExistence
}