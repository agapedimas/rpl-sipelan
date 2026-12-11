const { isMissing, trimString, hasProvidedFields, hasBlankProvidedField } = require("../utils/serviceInput.util");
const ImageUtil = require("../utils/image.util");
const FormatterUtil = require("../utils/formatter.util");

const Account = require("../models/account.model");
const AccountRepository = require("../repositories/account.repository");

/**
 * @param { typeof Account.prototype.phone } phone
 * @param { typeof Account.prototype.name } name 
 * @param { typeof Account.prototype.districtId } districtId
 * @param { typeof Account.prototype.role } role
 * @param { typeof Account.prototype.nik } nik 
 * @returns { Promise<typeof Account.prototype.id?> } Account id
 */
async function add(phone, name, districtId, role, nik) {
    if ([phone, name, districtId, role].some(isMissing))
        return null;

    phone = typeof phone === "string" ? FormatterUtil.formatPhoneNumber(trimString(phone)) : phone;
    name = trimString(name);
    role = trimString(role);
    nik = isMissing(nik) ? null : (typeof nik === "string" ? FormatterUtil.formatNik(trimString(nik)) : nik);

    return await AccountRepository.add(phone, name, districtId, role, nik);
}

/**
 * @param { typeof Account.prototype.id } accountId
 * @param {{
 *      phone: Account.prototype.phone,
 *      name: Account.prototype.name,
 *      districtId: Account.prototype.districtId,
 *      nik: Account.prototype.nik
 * }} updatedInfo
 * @returns { Promise<boolean> } Result of execution
 */
async function updateInfo(accountId, updatedInfo) {
    if (isMissing(accountId) || !hasProvidedFields(updatedInfo, ["phone", "name", "districtId", "nik"]))
        return false;

    const phone = updatedInfo.phone == null ? null : (typeof updatedInfo.phone === "string" ? FormatterUtil.formatPhoneNumber(trimString(updatedInfo.phone)) : updatedInfo.phone);
    const name = updatedInfo.name == null ? null : trimString(updatedInfo.name);
    const nik = updatedInfo.nik == null ? null : (isMissing(updatedInfo.nik) ? null : (typeof updatedInfo.nik === "string" ? FormatterUtil.formatNik(trimString(updatedInfo.nik)) : updatedInfo.nik));

    if (hasBlankProvidedField(updatedInfo, ["phone", "name", "districtId"]))
        return false;

    return await AccountRepository.updateInfo(accountId, phone, name, updatedInfo.districtId, nik);
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<typeof Account.prototype.picture?> }
 */
async function getPicture(accountId) {
    if (isMissing(accountId))
        return null;
    const pictureBuffer = await AccountRepository.getPicture(accountId);
    return pictureBuffer;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @param { typeof Account.prototype.picture } pictureBuffer 
 * @returns { Promise<boolean> }
 */
async function setPicture(accountId, pictureBuffer) {
    if (isMissing(accountId) || pictureBuffer == null)
        return false;
    const resizedPictureBuffer = await ImageUtil.resizeBuffer(
        pictureBuffer, {
            width: 720, height: 720,
            horizontalAlignment: "center", verticalAlignment: "center"
        } 
    );
    const isSuccess = await AccountRepository.updatePicture(accountId, resizedPictureBuffer);
    return isSuccess;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<boolean> }
 */
async function removePicture(accountId) {
    if (isMissing(accountId))
        return false;
    const isSuccess = await AccountRepository.updatePicture(accountId, null);
    return isSuccess;
}


/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<boolean> }
 */
async function activate(accountId) {
    if (isMissing(accountId))
        return false;
    const isSuccess = await AccountRepository.updateActiveState(accountId, true);
    return isSuccess;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<boolean> }
 */
async function deactivate(accountId) {
    if (isMissing(accountId))
        return false;
    const isSuccess = await AccountRepository.updateActiveState(accountId, false);
    return isSuccess;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<boolean> }
 */
async function remove(accountId) {
    if (isMissing(accountId))
        return false;
    const isSuccess = await AccountRepository.remove(accountId);
    return isSuccess;
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<typeof Account.prototype.districtId> }
 */
async function getDistrictId(accountId) {
    if (isMissing(accountId))
        return null;
    const districtId = await AccountRepository.getDistrictId(accountId);
    return districtId;
}

/**
 * @param { string } role 
 * @returns { boolean }
 */
async function doesRoleExist(role) {
    if (isMissing(role))
        return false;

    return ["citizen", "volunteer", "officer", "admin"].includes(trimString(role));
}

/**
 * @param { typeof Account.prototype.id } accountId 
 * @returns { Promise<typeof Account.prototype.role?> }
 */
async function getRole(accountId) {
    if (isMissing(accountId))
        return null;
    const role = await AccountRepository.getRole(accountId);
    return role;
}

/**
 * @param { typeof Account.prototype.role } role
 * @param { string? } query
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRole(role, query) {
    if (isMissing(role))
        return [];

    role = trimString(role);
    if (isMissing(query))
        return await AccountRepository.findAllByRole(role);

    return await AccountRepository.findAllByRoleAndQuery(role, trimString(query));
}

/**
 * @param { typeof Account.prototype.role } role
 * @param { typeof Account.prototype.districtId } districtId
 * @param { string? } query
 * @returns { Promise<Array<Account>> }
 */
async function findAllByRoleAndDistrictId(role, districtId, query) {
    if (isMissing(role) || isMissing(districtId))
        return [];

    role = trimString(role);
    if (isMissing(query))
        return await AccountRepository.findAllByRoleAndDistrictId(role, districtId);

    return await AccountRepository.findAllByRoleAndDistrictIdAndQuery(role, districtId, trimString(query));
}

/**
 * @param { typeof Account.prototype.id } accountId
 * @returns { Promise<Account> }
 */
async function findByAccountId(accountId) {
    if (isMissing(accountId))
        return null;
    const account = await AccountRepository.findByAccountId(accountId);
    return account;
}

/**
 * @param { typeof Account.prototype.phone } phone
 * @returns { Promise<Account> }
 */
async function findByPhone(phone) {
    if (isMissing(phone))
        return null;

    return await AccountRepository.findByPhone(FormatterUtil.formatPhoneNumber(trimString(phone)));
}

/**
 * @param { typeof Account.prototype.nik } nik
 * @returns { Promise<Account> }
 */
async function findByNik(nik) {
    if (isMissing(nik))
        return null;

    return await AccountRepository.findByNik(FormatterUtil.formatNik(trimString(nik)));
}

module.exports = {
    add, 
    updateInfo, 
    remove,
    getPicture, setPicture, removePicture,
    activate, deactivate,
    doesRoleExist,
    getRole, getDistrictId,
    findAllByRole, findAllByRoleAndDistrictId, findByAccountId, findByPhone, findByNik
}