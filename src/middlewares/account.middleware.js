const ResponseUtil = require("../utils/response.util");
const ValidatorUtil = require("../utils/validator.util");
const LanguageUtil = require("../utils/language.util");

const Account = require("../models/account.model");
const AccountService = require("../services/account.service");
const DistrictService = require("../services/district.service");
const OtpService = require("../services/otp.service");

/** 
 * Only Citizens and Admins can update their account info.
 * @type {import("express").RequestHandler} 
 */
async function checkIfAllowedToUpdateTheirOwn(req, res, next) {
    const accountId = req.session.accountId;
    const role = await AccountService.getRole(accountId);

    if (role === "citizen" || role === "admin") {
        return next();
    }
    else {
        return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "account.errors.ACCOUNT_ROLE_UPDATE_FORBIDDEN").replace("{0}", String(role)));
    }
}

/** 
 * If user ask to change their Phone Number, then give them an OTP verification.
 * @type {import("express").RequestHandler} 
 */
async function checkIfPhoneNumberChanged(req, res, next) {
    const { phone, otpCode } = req.body;
    const accountId = req.session.accountId;

    // Ignore if Phone Number is not changed
    if (ValidatorUtil.areFieldsEmpty([phone]) === true)
        return next();

    // Check if user already asked for OTP and they give their OTP code.
    if (ValidatorUtil.areFieldsEmpty([otpCode]) === true) {
        OtpService.generateOtp(accountId);
        return ResponseUtil.sendApiResponse(res, 200, null, { requireOtp: true });
    }
    else {
        const isValid = OtpService.verifyOtp(accountId, otpCode);
        if (isValid)
            return next();
        else
            return ResponseUtil.sendApiResponse(res, 401, LanguageUtil.getString(req.session.languageId, "account.errors.INVALID_OTP"));
    }
}

/** 
 * Make sure required fields are providen
 * @type {import("express").RequestHandler} 
 */
async function checkRequiredFields(req, res, next) {
    const { phone, name, districtId, role, nik } = req.body;

    // Make sure required fields are providen
    if (ValidatorUtil.areFieldsEmpty([phone, name, districtId, role]) === true) {
        return ResponseUtil.sendApiResponse(res, 422, LanguageUtil.getString(req.session.languageId, "account.errors.ACCOUNT_FIELDS_REQUIRED"));
    }

    return next();
}

/** 
 * Make sure given Phone Number, Name, and NIK are valid
 * @type {import("express").RequestHandler} 
 */
async function checkValidity(req, res, next) {
    const { phone, name, districtId, role, nik } = req.body;
    const pictureBuffer = req.files?.file?.data;
    const { languageId } = req.session;

    if (phone != null) {
        const phoneValidationResult = ValidatorUtil.checkPhoneNumberValidity(phone);

        if (phoneValidationResult !== "OK") {
            let phoneErrorString;
            
            if (phoneValidationResult === "INVALID")
                phoneErrorString = LanguageUtil.getString(languageId, "account.phone.errors.INVALID");
            if (phoneValidationResult === "TOO_SHORT")
                phoneErrorString = LanguageUtil.getString(languageId, "account.phone.errors.TOO_SHORT");
            if (phoneValidationResult === "TOO_LONG")
                phoneErrorString = LanguageUtil.getString(languageId, "account.phone.errors.TOO_LONG");

            return ResponseUtil.sendApiResponse(res, 400, phoneErrorString);
        }
    }

    if (name != null) {
        const nameValidationResult = ValidatorUtil.checkEntityNameValidity(name);

        if (nameValidationResult !== "OK") {
            let nameErrorString;

            if (nameValidationResult === "INVALID")
                nameErrorString = LanguageUtil.getString(languageId, "account.name.errors.INVALID");
            if (nameValidationResult === "TOO_SHORT")
                nameErrorString = LanguageUtil.getString(languageId, "account.name.errors.TOO_SHORT");
            if (nameValidationResult === "TOO_LONG")
                nameErrorString = LanguageUtil.getString(languageId, "account.name.errors.TOO_LONG");

            return ResponseUtil.sendApiResponse(res, 400, nameErrorString);
        }
    }

    if (nik != null) {
        const nikValidationResult = ValidatorUtil.checkNikValidity(nik);

        if (nikValidationResult !== "OK") {
            let nikErrorString;

            if (nikValidationResult === "INVALID")
                nikErrorString = LanguageUtil.getString(languageId, "account.nik.errors.INVALID");
            
            return ResponseUtil.sendApiResponse(res, 400, nikErrorString);
        }
    }
    
    if (pictureBuffer != null) {
        const pictureValidationResult = await ValidatorUtil.checkImageFileValidityAsync(pictureBuffer);
        
        if (pictureValidationResult !== "OK") {
            let pictureErrorString;

            if (pictureValidationResult === "TOO_BIG")
                pictureErrorString = LanguageUtil.getString(languageId, "account.picture.errors.TOO_BIG");
            if (pictureValidationResult === "NOT_SUPPORTED")
                pictureErrorString = LanguageUtil.getString(languageId, "account.picture.errors.NOT_SUPPORTED");

            return ResponseUtil.sendApiResponse(res, 400, pictureErrorString);
        }
    }

    return next();
}

/** 
 * Make sure given Role and District' ID exist
 * @type {import("express").RequestHandler} 
 */
async function checkExistence(req, res, next) {
    const { phone, name, districtId, role, nik } = req.body;

    if (districtId != null) {
        if (!(await DistrictService.doesDistrictExist(districtId)))
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "account.errors.DISTRICT_NOT_FOUND").replace("{0}", String(districtId)));
    }

    if (role != null) {
        if (AccountService.doesRoleExist(role) === false)
            return ResponseUtil.sendApiResponse(res, 400, LanguageUtil.getString(req.session.languageId, "account.errors.ROLE_NOT_FOUND").replace("{0}", String(role)));
    }

    return next();
}

/** 
 * Make sure Phone Number and NIK is not already used
 * @type {import("express").RequestHandler} 
 */
async function checkDuplicates(req, res, next) {
    const { phone, name, districtId, role, nik } = req.body;

    const phoneOwner = await AccountService.findByPhone(phone);
    if (phoneOwner !== null) {
        // If the phone number is their own, ignore then
        if (phoneOwner.id == req.session.accountId) {
            delete req.body.phone;
        }
        else {
            return ResponseUtil.sendApiResponse(res, 409, LanguageUtil.getString(req.session.languageId, "account.errors.PHONE_ALREADY_USED").replace("{0}", String(phone)));
        }
    }

    const nikOwner = await AccountService.findByNik(nik);
    if (nikOwner !== null) {
        // If the nik is their own, ignore then
        if (nikOwner.id == req.session.accountId) {
            delete req.body.nik;
        }
        else {
            return ResponseUtil.sendApiResponse(res, 409, LanguageUtil.getString(req.session.languageId, "account.errors.NIK_ALREADY_USED").replace("{0}", String(nik)));
        }
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function checkIfSameDistrictIdForOfficer(req, res, next) {
    const officerAccountId = req.session.accountId;
    const otherAccountId = req.params.accountId;
    const role = await AccountService.getRole(officerAccountId);
    
    if (role === "officer") {
        const officerDistrictId = await AccountService.getDistrictId(officerAccountId);
        const otherDistrictId = await AccountService.getDistrictId(otherAccountId);

        if (officerDistrictId !== otherDistrictId) {
            return ResponseUtil.sendApiResponse(res, 403, LanguageUtil.getString(req.session.languageId, "account.errors.OFFICER_DISTRICT_FORBIDDEN"));
        }
    }

    return next();
}

/** @type {import("express").RequestHandler} */
async function setRoleToCitizen(req, res, next) {
    req.body.role = "citizen";
    return next();
}

/** @type {import("express").RequestHandler} */
async function setRoleToVolunteer(req, res, next) {
    req.body.role = "volunteer";
    return next();
}

/** @type {import("express").RequestHandler} */
async function setRoleToOfficer(req, res, next) {
    req.body.role = "officer";
    return next();
}

async function setDistrictIdBodySameAsOfficer(req, res, next) {
    const accountId = req.session.accountId;
    const accountRole = await AccountService.getRole(accountId);

    if (accountRole === "officer") {
        const districtId = await AccountService.getDistrictId(accountId);
        req.body.districtId = districtId;
    }

    return next();
}

async function setDistrictIdQuerySameAsOfficer(req, res, next) {
    const accountId = req.session.accountId;
    const accountRole = await AccountService.getRole(accountId);

    if (accountRole === "officer") {
        const districtId = await AccountService.getDistrictId(accountId);
        req.query.districtId = districtId;
    }
    
    return next();
}

/** @type {import("express").RequestHandler} */
async function assignAccountInfo(req, res, next) {
    const accountId = req.session.accountId;

    if (accountId) {
        const account = await AccountService.findByAccountId(accountId);
        res.locals.account = account;
    }

    return next();
}

module.exports = {
    checkIfAllowedToUpdateTheirOwn,
    checkIfPhoneNumberChanged,
    checkRequiredFields,
    checkValidity,
    checkExistence,
    checkDuplicates,
    checkIfSameDistrictIdForOfficer,
    setRoleToCitizen, setRoleToVolunteer, setRoleToOfficer,
    setDistrictIdBodySameAsOfficer, setDistrictIdQuerySameAsOfficer,
    assignAccountInfo
}