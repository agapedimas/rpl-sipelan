const Model = require("./model");

class SubmissionConsolidationListItem extends Model {
    /** @type {number} */
    #id;

    /** @type {string} */
    #description;

    /** @type {number} Unix timestamp in milliseconds */
    #time;

    /** @type {boolean} */
    #isArchived;

    /** @type {number} */
    #districtId;

    /** @type {number} */
    #citizenId;

    /** @type {string | null} */
    #citizenName;

    /** @type {number} */
    #disasterTypeId;

    /** @type {boolean} */
    #isConsolidable;

    /** @type {"verified" | "rejected" | "waiting"} */
    #verificationStatus;

    /** @type {number} */
    #reportId;

    /**
     * @param {number} id
     * @param {string} description
     * @param {number} time Unix timestamp in milliseconds
     * @param {boolean | number} isArchived
     * @param {number} districtId
     * @param {number} citizenId
     * @param {string | null} citizenName
     * @param {number} disasterTypeId
     * @param {boolean | number} isConsolidable
     * @param {"verified" | "rejected" | "waiting"} verificationStatus
     * @param {number} reportId
     */
    constructor(
        id,
        description,
        time,
        isArchived,
        districtId,
        citizenId,
        citizenName,
        disasterTypeId,
        isConsolidable,
        verificationStatus,
        reportId
    ) {
        super();

        this.#id = id;
        this.#description = description;
        this.#time = time;
        this.#isArchived = isArchived === true || isArchived === 1;
        this.#districtId = districtId;
        this.#citizenId = citizenId;
        this.#citizenName = citizenName;
        this.#disasterTypeId = disasterTypeId;
        this.#isConsolidable = isConsolidable === true || isConsolidable === 1;
        this.#verificationStatus = verificationStatus;
        this.#reportId = reportId;
    }

    get id() { return this.#id; }
    get description() { return this.#description; }
    get time() { return this.#time; }
    get isArchived() { return this.#isArchived; }

    get districtId() { return this.#districtId; }

    get citizenId() { return this.#citizenId; }
    get citizenName() { return this.#citizenName; }

    get disasterTypeId() { return this.#disasterTypeId; }

    get isConsolidable() { return this.#isConsolidable; }
    get verificationStatus() { return this.#verificationStatus; }

    get reportId() { return this.#reportId; }
}

module.exports = SubmissionConsolidationListItem;