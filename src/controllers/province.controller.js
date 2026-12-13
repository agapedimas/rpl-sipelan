const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const ValidatorUtil = require("../utils/validator.util");

const ProvinceService = require("../services/province.service");

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    let { name } = req.body;

    const provinceId = await ProvinceService.add(name);

    if (provinceId != null)
        return ResponseUtil.sendApiResponse(res, 201, null, { provinceId: provinceId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    let { provinceId } = req.params;
    let { name } = req.body;

    const isSuccess = await ProvinceService.updateInfo(provinceId, { name: name });
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    let { provinceId } = req.params;

    const isSuccess = await ProvinceService.remove(provinceId);
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "domicile.errors.UNKNOWN"));
}


/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { query } = req.query;
    let provinces;
    
    if (query)
        provinces = await ProvinceService.findAllByQuery(query);
    else
        provinces = await ProvinceService.findAll();

    return ResponseUtil.sendApiResponse(res, 200, null, { provinces: provinces });
}

/** @type {import("express").RequestHandler} */
async function findByProvinceId(req, res) {
    const { provinceId } = req.params;
    const province = await ProvinceService.findByProvinceId(provinceId);
    return ResponseUtil.sendApiResponse(res, 200, null, { province: province });
}


module.exports = {
    add,
    updateInfo,
    remove,
    find, findByProvinceId
}