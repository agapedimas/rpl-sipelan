const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");

const AccountService = require("../services/account.service");
const SubmissionService = require("../services/submission.service");
const ReportService = require("../services/report.service");
const VerificationService = require("../services/verification.service");
const DistrictService = require("../services/district.service");
const DisasterTypeService = require("../services/disasterType.service");

/**
 * Cek apakah citizen bisa akses distrik yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkDistrictAccess(req, res, next) {
    const { submissionId } = req.params;
    const accountId = req.session.accountId;
    let districtId;
    
    if (submissionId)
        districtId = await SubmissionService.getDistrictId(submissionId);
    else 
        districtId = req.query.districtId ?? req.body.districtId;

    const account = await AccountService.findByAccountId(accountId);

    if (account == null)
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "general.errors.account_not_found"));

    if (String(account.districtId) !== String(districtId))
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "general.errors.district_access_denied"));

    return next();
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId } = req.body;

    if (ValidatorUtil.areFieldsEmpty([description, districtId, disasterTypeId]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, ResponseUtil.getLocalizedMessage(req, "submission.errors.required_fields"));
    }

    return next();
}
/** 
 * Make sure given Title, Description, and Submission IDs is valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId } = req.body;
    let pictureBuffer = req.files?.file?.data;

    if (description != null) {
        if (typeof description !== "string")
                return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "submission.errors.description_must_be_text"));
    }

    if (pictureBuffer != null) {
        if (pictureBuffer.length > 3_000_000)
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "general.errors.file_too_large"));
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId, reportId } = req.body;

    if (districtId != null) {
        if (await DistrictService.doesDistrictExist(districtId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "domicile.district.errors.not_found", districtId));
        }
    }

    if (disasterTypeId != null) {
        if (await DisasterTypeService.doesDisasterTypeExist(disasterTypeId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "disaster_type.errors.not_found", disasterTypeId));
        }
    }

    if (reportId != null) {
        const accountId = req.session.accountId;
        const accountRole = await AccountService.getRole(accountId);

        // Only Officers can accesss archived reports
        if (accountRole == "officer") {
            if (await ReportService.doesReportExist(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "report.errors.not_found_by_id", reportId));
            }
        }
        else {
            if (await ReportService.doesReportExistOrNotArchived(reportId) === false) {
                return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "report.errors.not_found_by_id", reportId));
            }
        }
    }

    if (submissionId != null) {
        if (await SubmissionService.doesSubmissionExist(submissionId) === false) {
            return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "submission.errors.not_found"));
        }

        if (await SubmissionService.isSubmissionArchived(submissionId) === true || await VerificationService.isSubmissionVerified(submissionId) === false) {
            const accountId = req.session.accountId;
            const accountRole = await AccountService.getRole(accountId);
            const submissionOwnerId = await SubmissionService.getCitizenId(submissionId);
            
            // Only Officers, Volunteers, and submission's owner can access archived or unverified submissions
            if (["officer", "volunteer"].includes(accountRole) === false && submissionOwnerId !== accountId) {
                return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "submission.errors.not_found"));
            }
        }
    }

    return next();
}
/** 
 * Make sure given City ID and District ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkDuplicates(req, res, next) {
    let { submissionId } = req.params;
    let { description, districtId, disasterTypeId, reportId } = req.body;

    if (reportId != null && submissionId != null) {
        if (await SubmissionService.isSubmissionAlreadyAddedToReport(submissionId, reportId) == true) {
                return ResponseUtil.sendApiResponse(res, 409, ResponseUtil.getLocalizedMessage(req, "submission.errors.already_in_report"));
        }
    }

    return next();
}

/**
 * Cek apakah peng request bisa akses submisi yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkOwnershipAccess(req, res, next) {
    const accountId = req.session.accountId;
    const { submissionId } = req.params;

    const citizenId = await SubmissionService.getCitizenId(submissionId);

    if (citizenId !== accountId)
        return ResponseUtil.sendApiResponse(res, 403, ResponseUtil.getLocalizedMessage(req, "submission.errors.not_owner"));

    return next();
}

/**
 * Cek apakah peng request bisa akses submisi yang diminta
 * @type {import("express").RequestHandler}
 */
async function checkEditAccess(req, res, next) {
    const { submissionId } = req.params;

    if (await SubmissionService.isSubmissionArchived(submissionId) === true)
        return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "submission.errors.archived_cannot_update"));

    if (await VerificationService.isSubmissionVerifiedOrRejected(submissionId) === true)
        return ResponseUtil.sendApiResponse(res, 400, ResponseUtil.getLocalizedMessage(req, "submission.errors.verified_cannot_update"));

    return next();
}

module.exports = {
    checkDistrictAccess,
    checkRequiredFields,
    checkValidity,
    checkDuplicates,
    checkExistence,
    checkOwnershipAccess,
    checkEditAccess
};
