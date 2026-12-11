const LanguageUtil = require("./language.util");

/**
 * Resolve and format a localized API response message.
 * @param { import("express").Request } req
 * @param { string } key
 * @param { any[] } values
 * @returns { string }
 */
function getLocalizedMessage(req, key, ...values) {
    const languageId = req?.session?.languageId || "id";
    let message =
        LanguageUtil.getString(languageId, key) ||
        LanguageUtil.getString("id", key);

    if (typeof message !== "string")
        return key;

    return message.replace(/\{(\d+)\}/g, (match, index) =>
        values[index] == null ? match : String(values[index])
    );
}

/**
 * Method to standardize API responses
 * @param { import("express").Response } res 
 * @param { number } httpCode 
 * @param { string } message 
 * @param { any } data 
 */
function sendApiResponse(res, httpCode = 200, message, data) {
    if (res == null)
        throw new Error("Please specify Express Response.");

    if (typeof httpCode !== "number")
        throw new Error("HTTP Code should be a number.");

    if (message != null && typeof message !== "string")
        throw new Error("Message should be a string.");

    return res.status(httpCode).send({ message: message, data: data });
}
/**
 * Method to standardize file responses
 * @param { import("express").Response } res 
 * @param { string } filePath Absolute file path. Use `path.resolve(__dirname, "...")` to get relative file path.
 */
function sendFileResponse(res, filePath) {
    return res.sendFile(filePath);
}

/**
 * Method to standardize buffer responses
 * @param { import("express").Response } res 
 * @param { Buffer } buffer 
 */
function sendBufferResponse(res, buffer) {
    return res.send(buffer);
}

module.exports = {
    sendApiResponse,
    getLocalizedMessage,
    sendFileResponse,
    sendBufferResponse
}