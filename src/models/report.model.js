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
    /** @type {number} */
    #districtId;

    /**
     * @param {number} id
     * @param {boolean} isArchived
     * @param {"closed" | "handlingRequired" | "noHandlingRequired"} status
     * @param {string} title
     * @param {string} description
     * @param {number} time Unix timestamp in milliseconds
     * @param {number} disasterTypeId
     * @param {number} districtId
     */
    constructor(id, isArchived, status, title, description, time, disasterTypeId, districtId) {
        super();
        this.#id = id;
        this.#isArchived = isArchived == 1;
        this.#status = status;
        this.#title = title;
        this.#description = description;
        this.#time = time;
        this.#disasterTypeId = disasterTypeId;
        this.#districtId = districtId;
    }

    get id() { return this.#id; }
    get isArchived() { return this.#isArchived; }
    get status() { return this.#status; }
    get title() { return this.#title; }
    get description() { return this.#description; }
    get time() { return this.#time; }
    get disasterTypeId() { return this.#disasterTypeId; }
    get districtId() { return this.#districtId; }
}

module.exports = Report;