const { isMissing, trimString } = require("../utils/serviceInput.util");
const DisasterType = require("../models/disasterType.model");
const DisasterTypeRepository = require("../repositories/disasterType.repository");

/**
 * @returns { Promise<Array<DisasterType>> }
 */
async function findAll() {
    const disasterTypes = await DisasterTypeRepository.findAll();
    return disasterTypes;
}

/**
 * @param { string } query 
 * @returns { Promise<Array<DisasterType>> }
 */
async function findAllByQuery(query) {
    if (isMissing(query))
        return [];

    return await DisasterTypeRepository.findAllByQuery(trimString(query));
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<DisasterType?> }
 */
async function findByDisasterTypeId(disasterTypeId) {
    if (isMissing(disasterTypeId))
        return null;

    return await DisasterTypeRepository.findByDisasterTypeId(disasterTypeId);
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function doesDisasterTypeExist(disasterTypeId) {
    if (isMissing(disasterTypeId))
        return false;

    return (await DisasterTypeRepository.findByDisasterTypeId(disasterTypeId)) != null;
}

/**
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function add(name) {
    if (isMissing(name))
        return null;

    return await DisasterTypeRepository.add(trimString(name));
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function updateName(disasterTypeId, name) {
    if (isMissing(disasterTypeId) || isMissing(name))
        return false;

    return await DisasterTypeRepository.updateName(disasterTypeId, trimString(name));
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function remove(disasterTypeId) {
    if (isMissing(disasterTypeId))
        return false;

    return await DisasterTypeRepository.remove(disasterTypeId);
}

module.exports = {
    findAll,
    findAllByQuery,
    findByDisasterTypeId,
    doesDisasterTypeExist,
    add,
    updateName,
    remove
};
