const ResponseUtil = require("../utils/response.util");
const LogCategoryService = require("../services/logCategory.service");

/** @type {import("express").RequestHandler} */
async function findAll(req, res) {
    const logCategories = await LogCategoryService.findAll();
    return ResponseUtil.sendApiResponse(res, 200, null, { logCategories });
}

/** @type {import("express").RequestHandler} */
async function findById(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const logCategory = await LogCategoryService.findById(logCategoryId);

    if (!logCategory)
        return ResponseUtil.sendApiResponse(res, 404, "Log category not found.");

    return ResponseUtil.sendApiResponse(res, 200, null, { logCategory });
}

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const { name, type, unit } = req.body;

    try {
        const logCategoryId = await LogCategoryService.add(name, type, unit);

        if (logCategoryId)
            return ResponseUtil.sendApiResponse(res, 201, null, { logCategoryId });
        else
            return ResponseUtil.sendApiResponse(res, 500, "Something went wrong.");
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 400, error.message);
    }
}

/** @type {import("express").RequestHandler} */
async function updateInfo(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const { name, type, unit } = req.body;

    try {
        const isSuccess = await LogCategoryService.updateInfo(logCategoryId, {
            name,
            type,
            unit
        });

        if (isSuccess === null) {
            return ResponseUtil.sendApiResponse(
                res, 404, "Log category not found."
            );
        }

        if (isSuccess === true) {
            return ResponseUtil.sendApiResponse(res, 200);
        }

        return ResponseUtil.sendApiResponse(res, 500, "Something went wrong.");
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 400, error.message);
    }
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const logCategoryId = req.params.logCategoryId;
    const isSuccess = await LogCategoryService.remove(logCategoryId);

    if (isSuccess === null) {
        return ResponseUtil.sendApiResponse(
            res, 404, "Log category not found."
        );
    }

    if (isSuccess === true) {
        return ResponseUtil.sendApiResponse(res, 200);
    }
    
    return ResponseUtil.sendApiResponse(res, 500, "Something went wrong.");
}

module.exports = {
    findAll, findById,
    add, updateInfo,
    remove
};