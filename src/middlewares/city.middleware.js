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
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "domicile.errors.CITY_FIELDS_REQUIRED"));
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name, provinceId } = req.body;
    let { languageId } = req.session;

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name);
 
        if (nameValidationResult !== "OK") {
            let nameErrorString;

            if (nameValidationResult === "INVALID")
                nameErrorString = LanguageUtil.getString(languageId, "domicile.name.errors.INVALID");
            if (nameValidationResult === "TOO_SHORT")
                nameErrorString = LanguageUtil.getString(languageId, "domicile.name.errors.TOO_SHORT");
            if (nameValidationResult === "TOO_LONG")
                nameErrorString = LanguageUtil.getString(languageId, "domicile.name.errors.TOO_LONG");

            return ResponseUtil.sendApiResponse(res, 400, nameErrorString);
        }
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
            return ResponseUtil.sendApiResponse(res, 409, LanguageUtil.getString(req.session.languageId, "domicile.errors.CITY_ALREADY_EXISTS").replace("{0}", String(name)).replace("{1}", String(province.name)));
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
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "domicile.errors.PROVINCE_ID_NOT_FOUND").replace("{0}", String(provinceId)));
        }
    }
    
    if (cityId != null) {
        if (await CityService.doesCityExist(cityId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "domicile.errors.CITY_NOT_FOUND"));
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