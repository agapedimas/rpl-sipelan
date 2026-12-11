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
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "domicile.province.errors.name_required"));
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name } = req.body;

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
    let { name } = req.body;

    if (name != null) {
        const province = await ProvinceService.findByProvinceName(name);
        if (province != null) {
            return ResponseUtil.sendApiResponse(res, 409, ResponseUtil.getLocalizedMessage(req, "domicile.province.errors.already_exists", name));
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
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.province.errors.not_found_simple"));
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