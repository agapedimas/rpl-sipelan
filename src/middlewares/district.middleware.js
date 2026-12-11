const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const CityService = require("../services/city.service");
const DistrictService = require("../services/district.service");


/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { name, postalCode, cityId } = req.body;

    // Make sure required fields are providen
    if (ValidatorUtil.areFieldsEmpty([name, postalCode, cityId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "domicile.district.errors.required_fields"));
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name, postalCode, cityId } = req.body;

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
    let { name, postalCode, cityId } = req.body;

    if (name != null) {
        const district = await DistrictService.findByDistrictNameAndCityId(name, cityId);
        if (district != null) {
            const city = await CityService.findByCityId(cityId);
            return ResponseUtil.sendApiResponse(res, 409, ResponseUtil.getLocalizedMessage(req, "domicile.district.errors.already_exists", name, city.name));
        }
    }

    if (postalCode != null) {
        const district = await DistrictService.findByPostalCode(postalCode);
        if (district != null) {
            return ResponseUtil.sendApiResponse(res, 409, ResponseUtil.getLocalizedMessage(req, "domicile.district.errors.postal_code_in_use", postalCode));
        }
    }

    return next();
}

/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { districtId } = req.params;
    let { name, postalCode, cityId } = req.body;

    if (cityId != null) {
        if (await CityService.doesCityExist(cityId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.city.errors.not_found", cityId));
        }
    }

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.district.errors.not_found"));
        }
    }

    return next();
}


module.exports = {
    checkRequiredFields,
    checkValidity,
    checkDuplicates,
    checkExistence
}