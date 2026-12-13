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
    let { languageId } = req.session;

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name, 3, 128);
        
        if (nameValidationResult !== "OK") {
            let nameErrorString;

            if (nameValidationResult === "INVALID")
                nameErrorString = LanguageUtil.getString(languageId, "disaster_type.name.errors.INVALID");
            if (nameValidationResult === "TOO_SHORT")
                nameErrorString = LanguageUtil.getString(languageId, "disaster_type.name.errors.TOO_SHORT");
            if (nameValidationResult === "TOO_LONG")
                nameErrorString = LanguageUtil.getString(languageId, "disaster_type.name.errors.TOO_LONG");

            return ResponseUtil.sendApiResponse(res, 400, nameErrorString);
        }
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