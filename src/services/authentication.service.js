const { isMissing, trimString } = require("../utils/serviceInput.util");
const Account = require("../models/account.model");
const Authentication = require("../models/authentication.model");
const OTP = require("../models/otp.model");

const AuthenticationRepository = require("../repositories/authentication.repository");

const OtpService = require("../services/otp.service");

/**
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<boolean> }
 */
async function requestOtp(accountId) {
    if (isMissing(accountId))
        return false;

    OtpService.generateOtp(accountId);
    return true;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @param { typeof OTP.prototype.code } otpCode 
 * @param { boolean }
 */
function verifyOtp(accountId, otpCode) {
    if (isMissing(accountId) || isMissing(otpCode))
        return false;

    const parsedAccountId = Number(accountId);
    const parsedOtpCode = Number(trimString(otpCode));
    if (!Number.isFinite(parsedAccountId) || !Number.isFinite(parsedOtpCode))
        return false;

    return OtpService.verifyOtp(parsedAccountId, parsedOtpCode);
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @param { typeof Authentication.prototype.ipAddress } ipAddress 
 * @returns { Promise<typeof Authentication.prototype.id }
 */
async function signIn(accountId, ipAddress) {
    if (isMissing(accountId) || isMissing(ipAddress))
        return null;

    return await AuthenticationRepository.add(accountId, trimString(ipAddress));
}

/**
 * @param { typeof Authentication.prototype.id } authenticationId 
 * @param { Promise<boolean> }
 */
async function signOut(authenticationId) {
    if (isMissing(authenticationId))
        return false;
    const isSuccess = await AuthenticationRepository.removeByAuthenticationId(authenticationId);
    return isSuccess;
}

/**
 * @param { typeof Authentication.prototype.accountId } accountId 
 * @param { Promise<boolean> }
 */
async function signOutAllSessions(accountId) {
    if (isMissing(accountId))
        return false;
    const isSuccess = await AuthenticationRepository.removeByAccountId(accountId);
    return isSuccess;
}

/**
 * @param { typeof Authentication.prototype.id } authenticationId 
 * @param { Promise<boolean> }
 */
async function isSignedIn(authenticationId) {
    if (isMissing(authenticationId))
        return false;
    const isAuthenticated = await AuthenticationRepository.isAuthenticated(authenticationId);
    return isAuthenticated;
}

module.exports = {
    requestOtp,
    verifyOtp,
    signIn,
    signOut,
    signOutAllSessions,
    isSignedIn
}
