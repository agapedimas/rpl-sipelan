const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const ValidatorUtil = require("../utils/validator.util");

const ProvinceService = require("../services/province.service");
const CityService = require("../services/city.service");
const DistrictService = require("../services/district.service");

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    let { name, postalCode, cityId } = req.body;

    const districtId = await DistrictService.add(name, postalCode, cityId);

    if (districtId != null)
        return ResponseUtil.sendApiResponse(res, 201, null, { districtId: districtId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    let { districtId } = req.params;
    let { name, postalCode, cityId } = req.body;
    
    const isSuccess = await DistrictService.updateInfo(districtId, { name, postalCode, cityId });
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    let { districtId } = req.params;

    const isSuccess = await DistrictService.remove(districtId);
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}


/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { query, cityId } = req.query;
    let districts;

    if (ValidatorUtil.areFieldsEmpty([cityId]) === true)
        return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "domicile.errors.CITY_ID_REQUIRED"));
    
    if (query)
        districts = await DistrictService.findAllByQueryAndCityId(query, cityId);
    else
        districts = await DistrictService.findAllByCityId(cityId);

    return ResponseUtil.sendApiResponse(res, 200, null, { districts: districts });
}

/** @type {import("express").RequestHandler} */
async function findByDistrictId(req, res) {
    const { districtId } = req.params;
    const district = await DistrictService.findByDistrictId(districtId);
    return ResponseUtil.sendApiResponse(res, 200, null, { district: district });
}


module.exports = {
    add,
    updateInfo,
    remove,
    find, findByDistrictId
}