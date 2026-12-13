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
    let { name } = req.body;

    if (ValidatorUtil.areFieldsEmpty([name]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "domicile.errors.NAME_REQUIRED"));
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name } = req.body;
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
    let { name } = req.body;

    if (name != null) {
        const province = await ProvinceService.findByProvinceName(name);
        if (province != null) {
            return ResponseUtil.sendApiResponse(res, 409, LanguageUtil.getString(req.session.languageId, "domicile.errors.PROVINCE_ALREADY_EXISTS").replace("{0}", String(name)));
        }
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDuplicatesAndReturn(req, res, next) {
    let { name } = req.body;

    if (name != null) {
        const province = await ProvinceService.findByProvinceName(name);
        if (province != null) {
            return ResponseUtil.sendApiResponse(res, 202, null, { provinceId: province.id });
        }
    }

    return next();
}

/** 
 * Make sure given Province ID and City ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { provinceId } = req.params;
    let { name } = req.body;
    
    if (provinceId != null) {
        if (await ProvinceService.doesProvinceExist(provinceId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Province is not found.");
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