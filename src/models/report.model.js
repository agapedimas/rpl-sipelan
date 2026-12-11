const Model = require("./model");

class Report extends Model {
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
    /** @type {number} */
    #time;
    /** @type {number} */
    #disasterTypeId;
    /** @type {string} */
    #disasterTypeName;
    /** @type {number} */
    #districtId;
    /** @type {string} */
    #districtName;
    /** @type {string} */
    #domicile;

    /**
     * @param {number} id
     * @param {boolean} isArchived
     * @param {"closed" | "handlingRequired" | "noHandlingRequired"} status
     * @param {string} title
     * @param {string} description
     * @param {number} time Unix timestamp in milliseconds
     * @param {number} disasterTypeId
     * @param {string} disasterTypeName
     * @param {number} districtId
     * @param {string} districtName
     * @param {string} domicile
     */
    constructor(id, isArchived, status, title, description, time, disasterTypeId, disasterTypeName, districtId, districtName, domicile) {
        super();
        this.#id = id;
        this.#isArchived = isArchived == 1;
        this.#status = status;
        this.#title = title;
        this.#description = description;
        this.#time = time;
        this.#disasterTypeId = disasterTypeId;
        this.#disasterTypeName = disasterTypeName;
        this.#districtId = districtId;
        this.#districtName = districtName;
        this.#domicile = domicile;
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
}

module.exports = Report;