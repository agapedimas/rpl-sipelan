const Model = require("./model");

class ReportListItem extends Model {
    /** @type {number} */
    #id;

    /** @type {boolean} */
    #isArchived;

    /** @type {"closed" | "handlingRequired" | "noHandlingRequired"} */
    #status;

    /** @type {string} */
    #title;

    /** @type {string} */
    #description;

    /** @type {number} Unix timestamp in milliseconds */
    #time;

    /** @type {number} */
    #disasterTypeId;

    /** @type {string | null} */
    #disasterTypeName;

    /** @type {number | null} */
    #districtId;

    /** @type {string | null} */
    #districtName;

    /** @type {string | null} */
    #domicile;

    /** @type {number} */
    #submissionCount;

    /** @type {number[]} */
    #submissionIds;

    /**
     * @param {number} id
     * @param {boolean | number} isArchived
     * @param {"closed" | "handlingRequired" | "noHandlingRequired"} status
     * @param {string} title
     * @param {string} description
     * @param {number} time Unix timestamp in milliseconds
     * @param {number} disasterTypeId
     * @param {string | null} disasterTypeName
     * @param {number | null} districtId
     * @param {string | null} districtName
     * @param {string | null} domicile
     * @param {number} submissionCount
     * @param {number[] | string} submissionIds
     */
    constructor(
        id,
        isArchived,
        status,
        title,
        description,
        time,
        disasterTypeId,
        disasterTypeName,
        districtId,
        districtName,
        domicile,
        submissionCount,
        submissionIds
    ) {
        super();

        this.#id = id;
        this.#isArchived = isArchived === true || isArchived === 1;
        this.#status = status;
        this.#title = title;
        this.#description = description;
        this.#time = time;
        this.#disasterTypeId = disasterTypeId;
        this.#disasterTypeName = disasterTypeName;
        this.#districtId = districtId;
        this.#districtName = districtName;
        this.#domicile = domicile;
        this.#submissionCount = submissionCount;
        this.#submissionIds = typeof submissionIds === "string"
            ? JSON.parse(submissionIds)
            : submissionIds ?? [];
    }

    get id() { return this.#id; }
    get isArchived() { return this.#isArchived; }
    get status() { return this.#status; }
    get title() { return this.#title; }
    get description() { return this.#description; }
    get time() { return this.#time; }

    get disasterTypeId() { return this.#disasterTypeId; }
    get disasterTypeName() { return this.#disasterTypeName; }

    get districtId() { return this.#districtId; }
    get districtName() { return this.#districtName; }
    get domicile() { return this.#domicile; }

    get submissionCount() { return this.#submissionCount; }
    get submissionIds() { return this.#submissionIds; }
}

module.exports = ReportListItem;
