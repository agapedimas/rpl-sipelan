const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const ProvinceService = require("../services/province.service");
const CityService = require("../services/city.service");
const DistrictService = require("../services/district.service");


/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { name, provinceId } = req.body;

    // Make sure required fields are providen
    if (ValidatorUtil.areFieldsEmpty([name, provinceId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, "Name and Province ID are required.");
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name, provinceId } = req.body;

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name);
        if (nameValidationResult !== "OK")
            return ResponseUtil.sendApiResponse(res, 400,
                LanguageUtil.getString(req.session.languageId, "city.name.errors." + nameValidationResult));
    }

    return next();
}

/** 
 * Make sure given Province ID and City ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { cityId } = req.params;
    let { name, provinceId } = req.body;
    
    if (provinceId != null) {
        if (await ProvinceService.doesProvinceExist(provinceId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Province with id '" + provinceId + "' is not found.");
        }
    }
    
    if (cityId != null) {
        if (await CityService.doesCityExist(cityId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "City is not found.");
        }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkExistence
}