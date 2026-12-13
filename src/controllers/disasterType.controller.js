const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const ValidatorUtil = require("../utils/validator.util");

const DisasterTypeService = require("../services/disasterType.service");

/** @type {import("express").RequestHandler} */
async function find(req, res) {
    const { query } = req.query;
    let disasterTypes;

    if (query)
        disasterTypes = await DisasterTypeService.findAllByQuery(query);
    else
        disasterTypes = await DisasterTypeService.findAll();

    return ResponseUtil.sendApiResponse(res, 200, null, { disasterTypes: disasterTypes });
}

/** @type {import("express").RequestHandler} */
async function findByDisasterTypeId(req, res) {
    const { disasterTypeId } = req.params;

    const disasterType = await DisasterTypeService.findByDisasterTypeId(disasterTypeId);

    return ResponseUtil.sendApiResponse(
        res, 200, null, { disasterType: disasterType }
    );
}


/** @type {import("express").RequestHandler} */
async function add(req, res) {
    let { name } = req.body;
    
    const disasterTypeId = await DisasterTypeService.add(name);

    if (disasterTypeId != null)
        return ResponseUtil.sendApiResponse(res, 201, null, { disasterTypeId: disasterTypeId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "disaster_type.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function updateName(req, res) {
    const { disasterTypeId } = req.params;
    const { name } = req.body;

    const isSuccess = await DisasterTypeService.updateName(disasterTypeId, name);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "disaster_type.errors.UNKNOWN"));
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const { disasterTypeId } = req.params;

    const isSuccess = await DisasterTypeService.remove(disasterTypeId);

    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "disaster_type.errors.UNKNOWN"));
}

module.exports = {
    find,
    findByDisasterTypeId,
    add,
    updateName,
    remove
};