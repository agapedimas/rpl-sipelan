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
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "domicile.city.errors.required_fields"));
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
                LanguageUtil.getString(req.session.languageId, "domicile.name.errors." + nameValidationResult));
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDuplicates(req, res, next) {
    let { name, provinceId } = req.body;

    if (name != null) {
        const city = await CityService.findByCityNameAndProvinceId(name, provinceId);
        if (city != null) {
            const province = await ProvinceService.findByProvinceId(provinceId);
            return ResponseUtil.sendApiResponse(res, 409, ResponseUtil.getLocalizedMessage(req, "domicile.city.errors.already_exists", name, province.name));
        }
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDuplicatesAndReturn(req, res, next) {
    let { name, provinceId } = req.body;

    if (name != null) {
        const city = await CityService.findByCityNameAndProvinceId(name, provinceId);
        if (city != null) {
            return ResponseUtil.sendApiResponse(res, 202, null, { cityId: city.id });
        }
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
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.province.errors.not_found", provinceId));
        }
    }
    
    if (cityId != null) {
        if (await CityService.doesCityExist(cityId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.city.errors.not_found_simple"));
        }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkDuplicates, checkDuplicatesAndReturn,
    checkExistence
}