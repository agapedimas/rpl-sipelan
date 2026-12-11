const { isMissing, trimString } = require("../utils/serviceInput.util");
const crypto = require("crypto");

const OTP = require("../models/otp.model");
const Account = require("../models/account.model");

/**
 * Generate random 6-digit code
 * @returns { number } 6-digit code
 */
function generateSecure6Digit() {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return 100000 + (array[0] % 900000);
}

// Map to store OTP
/** @type { Map<number, OTP>() } */
const otpList = new Map();


/**
 * Generate OTP and send it to user's phone number
 * @param { typeof Account.prototype.id } accountId 
 * @returns { void }
 */
function generateOtp(accountId) {
    if (isMissing(accountId))
        return;

    // If code is already available and still valid, then regenerate
    const code = generateSecure6Digit();
    const oldOtp = otpList.get(code);
    if (oldOtp != null && oldOtp.isValid === true)
        return generateOtp(accountId);

    // Store to map
    const otp = new OTP(code, accountId);
    otpList.set(code, otp);

    console.log("OTP for '" + accountId + "' is: " + code);
    sendOtpToApi(code);
}

/**
 * Send generated OTP code to api (For dummy SMS only)
 * @param { typeof OTP.prototype.code } otpCode 
 * @returns { void }
 */
async function sendOtpToApi(otpCode) {
    // Send OTP to API
    if (isMissing(otpCode))
        return;

    try {
        const response = await fetch("https://api.agapedimas.com/otp-bodong", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ otpCode })
        });

        if (!response.ok)
            throw new Error("HTTP " + response.status);
    }
    catch (error) {
        console.error("Failed to send OTP to debug API:", error.message);
    }
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @param { number } code 
 * @returns { boolean } Validation result
 */
function verifyOtp(accountId, code) {
    if (isMissing(accountId) || isMissing(code))
        return false;

    if (typeof code === "string")
        code = Number(trimString(code));

    if (typeof code !== "number" || !Number.isFinite(code))
        return false;

    const otp = otpList.get(code);
    if (otp == null || otp.accountId !== accountId || otp.isValid === false)
        return false;

    otp.useCode();
    return true;
}

module.exports = {
    generateOtp,
    verifyOtp
}
