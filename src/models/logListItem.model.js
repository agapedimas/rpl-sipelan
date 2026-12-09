const Model = require("./model");

class LogListItem extends Model {
    /** @type {number} */
    #id;
    /** @type {string} */
    #value;
    /** @type {number} */
    #time;
    /** @type {ArrayBuffer | null} */
    #picture;
    /** @type {number} */
    #reporterId;
    /** @type {number} */
    #logCategoryId;
    /** @type {string} */
    #logCategoryName;
    /** @type {string} */
    #logCategoryUnit;
    /** @type {string} */
    #logCategoryType;
    /** @type {number} */
    #reportId;

    /**
     * @param {number} id
     * @param {string} value
     * @param {number} time Unix timestamp in milliseconds
     * @param {ArrayBuffer | null} picture
     * @param {number} reporterId
     * @param {number} logCategoryId
     * @param {string} logCategoryName
     * @param {string} logCategoryUnit
     * @param {string} logCategoryType
     * @param {number} reportId
     */
    constructor(
        id,
        value,
        time,
        picture,
        reporterId,
        logCategoryId,
        logCategoryName,
        logCategoryUnit,
        logCategoryType,
        reportId
    ) {
        super();
        this.#id = id;
        this.#value = value;
        this.#time = time;
        this.#picture = picture;
        this.#reporterId = reporterId;
        this.#logCategoryId = logCategoryId;
        this.#logCategoryName = logCategoryName;
        this.#logCategoryUnit = logCategoryUnit;
        this.#logCategoryType = logCategoryType;
        this.#reportId = reportId;
    }

    get id() { return this.#id; }
    get value() { return this.#value; }
    get time() { return this.#time; }
    get picture() { return this.#picture; }
    get reporterId() { return this.#reporterId; }
    get logCategoryId() { return this.#logCategoryId; }
    get logCategoryName() { return this.#logCategoryName; }
    get logCategoryUnit() { return this.#logCategoryUnit; }
    get logCategoryType() { return this.#logCategoryType; }
    get reportId() { return this.#reportId; }
}

module.exports = LogListItem;