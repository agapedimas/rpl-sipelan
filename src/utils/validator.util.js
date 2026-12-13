/**
 * Check if field is empty.
 * 
 * Checks for string (empty), array (empty elements), and other (null value).
 * @param { Array<any> } fields
 * @returns { boolean } 
 */
function areFieldsEmpty(fields) {
    for (const field of fields) {
        if (typeof field === "string" && !field.trim())
            return true;
        else if (Array.isArray(field) && field.length == 0)
            return true;
        else if (field == null)
            return true;
    }
    return false;
}

/**
 * Check if email is valid
 * @param { string } email 
 * @returns { "OK" |  "TOO_LONG" | "INVALID" }
 */
function checkEmailValidity(email) {
    if (typeof email !== "string")
        return "INVALID";

    if (email.length > 254)
        return "TOO_LONG";

    const regex = /^[^\s@]+@[^\s@]+\.([^\s@]{2,})+$/;
    if (regex.test(email) == false)
        return "INVALID";

    return "OK";
}

/**
 * Check if entity name is valid.
 * Only letters are allowed with string length between 3 to 255 characters by default.
 * @param { string } name  // User's name, School's name, etc.
 * @param { number } minimumLength
 * @param { number } maximumLength
 * @returns { "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" }
 */
function checkEntityNameValidity(name, minimumLength = 3, maximumLength = 255) {
    if (typeof name !== "string")
        return "INVALID";

    if (name.length < minimumLength)
        return "TOO_SHORT";

    if (name.length > maximumLength)
        return "TOO_LONG";

    const regex = /^[\p{L}\s]+$/u;
    if (regex.test(name) == false)
        return "INVALID";

    return "OK";
}

/**
 * Check if phone number is valid
 * @param { string | number } phone
 * @returns { "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" } 
 */
function checkPhoneNumberValidity(phone) {
    // Convert to string
    if (typeof phone === "number")
        phone += "";
    else if (typeof phone !== "string")
        return "INVALID";

    // Clear white spaces and stripes
    phone = phone.replace(/[\s\-]/g, "");
    
    // Check remaining characters
    const regex = /^\+[0-9]+$/;
    if (regex.test(phone) == false)
        return "INVALID";

    if (phone.length < 6)
        return "TOO_SHORT";

    if (phone.length > 16)
        return "TOO_LONG";

    return "OK";
}

/**
 * Check if nik is valid
 * @param { string | number } nik
 * @returns { "OK" | "INVALID" }
 */
function checkNikValidity(nik) {
    if (typeof nik !== "string") {
        if (typeof nik === "number")
            nik += "";
        else
            return "INVALID";
    }

    nik = nik.replace(/\D/g, "");

    if (nik.length !== 16)
        return "INVALID";

    return "OK";
}

/**
 * Check if nik is valid
 * @param { string | number } postalCode
 * @returns { "OK" | "INVALID" }
 */
function checkPostalCodeValidity(postalCode) {
    if (typeof postalCode !== "string") {
        if (typeof postalCode === "number")
            postalCode += "";
        else
            return "INVALID";
    }

    const regex = /[0-9]$/;
    if (regex.test(postalCode) == false)
        return "INVALID";
    
    if (postalCode.length !== 5)
        return "INVALID";

    return "OK";
}

/**
 * Check if password is valid
 * @param { string } password
 * @returns { "OK" | "TOO_SHORT" | "TOO_LONG" | "INVALID" }
 */
function checkPasswordValidity(password) {
    if (typeof password !== "string")
        return "INVALID";

    if (password.length < 8)
        return "TOO_SHORT";

    if (password.length > 64)
        return "TOO_LONG";

    return "OK";
}

/**
 * Check if image is valid.
 * Only supports 3 MB image with file type of PNG, JPEG, or WEBP by default.
 * @param { Buffer[] } imageBuffer 
 * @returns { Promise<"OK" | "TOO_BIG" | "NOT_SUPPORTED"> }
 */
async function checkImageFileValidityAsync(
    imageBuffer, 
    maximumSize = 3_000_000, 
    supportedFileTypes = ["image/jpeg", "image/png", "image/webp"]
) {
    if (Buffer.isBuffer(imageBuffer) === false) {
        return "NOT_SUPPORTED";
    }

    if (imageBuffer.length > maximumSize) {
        return "TOO_BIG";
    }

    const { fileTypeFromBuffer } = await import("file-type");
    const fileType = await fileTypeFromBuffer(imageBuffer);

    if (fileType == null || supportedFileTypes.includes(fileType.mime) === false) {
        return "NOT_SUPPORTED";
    }

    return "OK";
}

/**
 * Check if UNIX timestamp is valid.
 * @param { number } unixTimestamp 
 * @returns { "OK" | "INVALID" }
 */
async function checkUnixTimestamp(unixTimestamp) {
    // Must be valid integer
    if (Number.isSafeInteger(unixTimestamp) === false) {
        return "INVALID";
    }
    // Must be greater than zero
    if (unixTimestamp <= 0) {
        return "INVALID";
    }
    // Must can be converted to Date object
    if (Number.isNaN(new Date(unixTimestamp).getTime()) === true) {
        return "INVALID";
    }

    return "OK";
}

module.exports = {
    areFieldsEmpty,
    checkEmailValidity,
    checkEntityNameValidity,
    checkPhoneNumberValidity,
    checkNikValidity,
    checkPostalCodeValidity,
    checkPasswordValidity,
    checkImageFileValidityAsync,
    checkUnixTimestamp
}