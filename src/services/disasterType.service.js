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
    // Prevent SQL execution if query is empty
    if (!query)
        return [];
    query = query.trim();

    const disasterTypes = await DisasterTypeRepository.findAllByQuery(query);
    return disasterTypes;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<DisasterType?> }
 */
async function findByDisasterTypeId(disasterTypeId) {
    const disasterType = await DisasterTypeRepository.findByDisasterTypeId(disasterTypeId);
    return disasterType;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function doesDisasterTypeExist(disasterTypeId) {
    const disasterType = await DisasterTypeRepository.findByDisasterTypeId(disasterTypeId);
    return disasterType !== null;
}

/**
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function add(name) {
    const disasterTypeId = await DisasterTypeRepository.add(name);
    return disasterTypeId;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @param { typeof DisasterType.prototype.name } name
 * @returns { Promise<typeof DisasterType.prototype.id> }
 */
async function updateName(disasterTypeId, name) {
    const isSuccess = await DisasterTypeRepository.updateName(disasterTypeId, name);
    return isSuccess;
}

/**
 * @param { typeof DisasterType.prototype.id } disasterTypeId
 * @returns { Promise<boolean> }
 */
async function remove(disasterTypeId) {
    const isSuccess = await DisasterTypeRepository.remove(disasterTypeId);
    return isSuccess;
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
