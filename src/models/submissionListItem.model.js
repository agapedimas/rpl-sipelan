const Model = require("./model");

class SubmissionListItem extends Model {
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
    /** @type {string | null} */
    #districtName;
    /** @type {string} */
    #domicile;
    /** @type {number} */
    #citizenId;
    /** @type {string | null} */
    #citizenName;
    /** @type {number} */
    #disasterTypeId;
    /** @type {string | null} */
    #disasterTypeName;
    /** @type {"verified" | "rejected" | "waiting"} */
    #verificationStatus;
    /** @type {number} */
    #reportId;

    /**
     * @param {number} submissionId
     * @param {string} description
     * @param {number} time Unix timestamp in milliseconds
     * @param {boolean} isArchived
     * @param {number} districtId
     * @param {string | null} districtName
     * @param {string} domicile
     * @param {number} citizenId
     * @param {string | null} citizenName
     * @param {number} disasterTypeId
     * @param {string | null} disasterTypeName
     * @param {"verified" | "rejected" | "waiting"} verificationstatus
     * @param {number} reportId
     */
    constructor(
        id,
        description,
        time,
        isArchived,
        districtId,
        districtName,
        domicile,
        citizenId,
        citizenName,
        disasterTypeId,
        disasterTypeName,
        verificationStatus,
        reportId
    ) {
        super();

        this.#id = id;
        this.#description = description;
        this.#time = time;
        this.#isArchived = isArchived === true || isArchived === 1;
        this.#districtId = districtId;
        this.#districtName = districtName;
        this.#domicile = domicile;
        this.#citizenId = citizenId;
        this.#citizenName = citizenName;
        this.#disasterTypeId = disasterTypeId;
        this.#disasterTypeName = disasterTypeName;
        this.#verificationStatus = verificationStatus;
        this.#reportId = reportId;
    }

    get id() { return this.#id; }
    get description() { return this.#description; }
    get time() { return this.#time; }
    get isArchived() { return this.#isArchived; }

    get districtId() { return this.#districtId; }
    get districtName() { return this.#districtName; }

    get citizenId() { return this.#citizenId; }
    get citizenName() { return this.#citizenName; }
    get domicile() { return this.#domicile; }

    get disasterTypeId() { return this.#disasterTypeId; }
    get disasterTypeName() { return this.#disasterTypeName; }

    get verificationStatus() { return this.#verificationStatus; }

    get reportId() { return this.#reportId; }
}

module.exports = SubmissionListItem;