const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");

const AccountService = require("../services/account.service");
const ReportService = require("../services/report.service");
const SubmissionService = require("../services/submission.service");
const DistrictService = require("../services/district.service");
const DisasterTypeService = require("../services/disasterType.service");

/**
 * Menyediakan districtId untuk Controller.
 * MainMiddleware harus memastikan session sudah valid.
 *
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const { reportId } = req.params;
    const accountId = req.session.accountId;
    let districtId;
    
    if (reportId)
        districtId = await ReportService.getDistrictId(reportId);
    else 
        districtId = req.query.districtId ?? req.body.districtId;

    const account = await AccountService.findByAccountId(accountId);

    if (account == null)
        return ResponseUtil.sendApiResponse(res, 403, "Account is not found.");

    if (String(account.districtId) !== String(districtId))
        return ResponseUtil.sendApiResponse(res, 403, "You do not have access to this district.");

    return next();
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (ValidatorUtil.areFieldsEmpty([title, description, status, disasterTypeId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, "Title, Description, Status, and Disaster Type are required.");
    }

    return next();
}
/** 
 * Make sure given Title, Description, and Submission IDs is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (title != null) {
        if (title.length > 255)
            return ResponseUtil.sendApiResponse(res, 422, "Title cannot exceed 255 characters");
    }

    if (description != null) {
        // Should validate description?
    }

    if (status != null) {
        if (!["closed", "handlingRequired", "noHandlingRequired"].includes(status)) {
            return ResponseUtil.sendApiResponse(res, 422, "Invalid report status");
        }
    }
    
    if (submissionIds != null) {
        if (Array.isArray(submissionIds) == false)
            submissionIds = String(submissionIds).split(",").filter(o => o !== "").map(Number);
        
        submissionIds = [...submissionIds];
        
        req.body.submissionIds = submissionIds;
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { reportId } = req.params;
    let { title, description, status, isArchived, time, disasterTypeId, submissionIds, districtId } = req.body;

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "District with id '" + districtId + "' is not found.");
        }
    }

    if (disasterTypeId != null) {
        if (await DisasterTypeService.doesDisasterTypeExist(disasterTypeId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, "Disaster type with id '" + disasterTypeId + "' is not found.");
        }
    }

    if (reportId != null) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);

        // Only Officers can accesss archived reports
        if (accountRole == "officer") {
            if (await ReportService.doesReportExist(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, "Report is not found.");
            }
        }
        else {
            if (await ReportService.doesReportExistOrNotArchived(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, "Report is not found.");
            }
        }
    }
    
    if (submissionIds != null) {
        for (const submissionId of submissionIds) {
            if (await SubmissionService.doesSubmissionExist(submissionId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, "Submission with id '" + submissionId + "' is not found.");
            }
        }
    }

    return next();
}

/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function assignReportInfo(req, res, next) {
    const { reportId } = req.params;
    const report = await ReportService.findByReportId(reportId);
    
    // Only officers can view archived reports
    if (report?.isArchived === true) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);
        if (accountRole !== "offier")
            return next();
    }

    res.locals.report = report;
    return next();
}

module.exports = {
    checkDistrictAccess,
    checkRequiredFields,
    checkValidity,
    checkExistence,
    assignReportInfo
};
