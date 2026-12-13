const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const ValidatorUtil = require("../utils/validator.util");

const ProvinceService = require("../services/province.service");
const CityService = require("../services/city.service");

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    let { name, provinceId } = req.body;

    const cityId = await CityService.add(name, provinceId);

    if (cityId != null)
        return ResponseUtil.sendApiResponse(res, 201, null, { cityId: cityId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    let { cityId } = req.params;
    let { name, provinceId } = req.body;

    const isSuccess = await CityService.updateInfo(cityId, { name: name, provinceId: provinceId });
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    let { cityId } = req.params;

    const isSuccess = await CityService.remove(cityId);
    
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { query, provinceId } = req.query;
    let cities;

    if (ValidatorUtil.areFieldsEmpty([provinceId]) === true)
        return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "domicile.errors.PROVINCE_ID_REQUIRED"));
    
    if (query)
        cities = await CityService.findAllByQueryAndProvinceId(query, provinceId);
    else
        cities = await CityService.findAllByProvinceId(provinceId);

    return ResponseUtil.sendApiResponse(res, 200, null, { cities: cities });
}

/** @type {import("express").RequestHandler} */
async function findByCityId(req, res) {
    const { cityId } = req.params;
    const city = await CityService.findByCityId(cityId);
    return ResponseUtil.sendApiResponse(res, 200, null, { city: city });
}

module.exports = {
    add,
    updateInfo,
    remove,
    find, findByCityId
}