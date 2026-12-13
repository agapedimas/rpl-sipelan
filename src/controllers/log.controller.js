const ResponseUtil = require("../utils/response.util");
const LanguageUtil = require("../utils/language.util");
const LogService = require("../services/log.service");

/** @type {import("express").RequestHandler} */
async function findByLogId(req, res) {
    const log = await LogService.findByLogId(req.params.logId);
    return ResponseUtil.sendApiResponse(res, 200, null, log);
}

/** @type {import("express").RequestHandler} */
async function findAllByReportId(req, res) {
    try {
        const logs = await LogService.findAllByReportId(req.params.reportId);
        const logSummaries = await LogService.getLogSummaryByReportId(req.params.reportId);
        return ResponseUtil.sendApiResponse(res, 200, null, { logs, logSummaries });
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.UNKNOWN"));
    }
}

/** @type {import("express").RequestHandler} */
async function findAllByLogCategoryId(req, res) {
    try {
        const logs = await LogService.findAllByLogCategoryId(req.params.logCategoryId);
        return ResponseUtil.sendApiResponse(res, 200, null, { logs });
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.UNKNOWN"));
    }
}

/** @type {import("express").RequestHandler} */
async function findAllByReporterId(req, res) {
    try {
        const logs = await LogService.findAllByReporterId(req.params.reporterId);
        return ResponseUtil.sendApiResponse(res, 200, null, { logs });
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.UNKNOWN"));
    }
}

/** @type {import("express").RequestHandler} */
async function add(req, res) {
    const { reportId } = req.params;
    const { logCategoryId, value, time } = req.body;
    const reporterId = req.session.accountId;
    const pictureBuffer = req.files?.file?.data ?? null;
    
    const logId = await LogService.add(reportId, reporterId, logCategoryId, value, time, pictureBuffer);
    if (logId)
        return ResponseUtil.sendApiResponse(res, 201, null, { logId });
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.LOG_CREATE_FAILED"));
}

/** @type {import("express").RequestHandler} */
async function getPicture(req, res) {
    try {
        const pictureBuffer = await LogService.getPicture(req.params.logId);

        if (pictureBuffer != null) {
            res.header("Content-Type", "image/webp");
            return ResponseUtil.sendBufferResponse(res, pictureBuffer);
        }

        return ResponseUtil.sendApiResponse(res, 404, LanguageUtil.getString(req.session.languageId, "log.errors.LOG_PICTURE_NOT_FOUND"));
    } catch (error) {
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.UNKNOWN"));
    }
}

/** @type {import("express").RequestHandler} */
async function remove(req, res) {
    const isSuccess = await LogService.remove(req.params.logId);
    if (isSuccess)
        return ResponseUtil.sendApiResponse(res, 200);
    else
        return ResponseUtil.sendApiResponse(res, 500, LanguageUtil.getString(req.session.languageId, "log.errors.UNKNOWN"));
}

module.exports = {
    findByLogId,
    findAllByReportId, findAllByLogCategoryId, findAllByReporterId,
    add,
    getPicture,
    remove
};