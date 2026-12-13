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
        return ResponseUtil.sendApiResponse(res, 422, "Name, Postal Code, and City ID are required.");
    }

    return next();
}

/** 
 * Make sure given Name is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { name, postalCode, cityId } = req.body;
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

    if (postalCode != null) {
        const postalCodeValidationResult = ValidatorUtil.checkPostalCodeValidity(postalCode);
        
        if (postalCodeValidationResult !== "OK") {
            let postalCodeErrorString;

            if (postalCodeValidationResult === "INVALID")
                postalCodeErrorString = LanguageUtil.getString(languageId, "domicile.postal_code.errors.INVALID");

            return ResponseUtil.sendApiResponse(res, 400, postalCodeErrorString);
        }
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function checkDuplicates(req, res, next) {
    let { districtId } = req.params;
    let { name, postalCode, cityId } = req.body;

    if (name != null) {
        const district = await DistrictService.findByDistrictNameAndCityId(name, cityId);
        if (district != null) {
            const city = await CityService.findByCityId(cityId);
            return ResponseUtil.sendApiResponse(res, 409, "District '" + name + "' on city '" + city.name + "' is already exist.");
        }
    }

    if (postalCode != null) {
        const district = await DistrictService.findByPostalCode(postalCode);
        if (district != null && district.id != districtId) {
            return ResponseUtil.sendApiResponse(res, 409, "District with postal code '" + postalCode + "' is already exist.");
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
            return ResponseUtil.sendApiResponse(res, 400, "City with id '" + cityId + "' is not found.");
        }
    }

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "District is not found.");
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