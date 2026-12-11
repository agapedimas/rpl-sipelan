const Model = require("./model");

class LogSummary extends Model {
    /** @type {number} */
    #reportId;
    /** @type {number} */
    #logCategoryId;
    /** @type {string} */
    #name;
    /** @type {"string" | "number" | "boolean"} */
    #type;
    /** @type {string | null} */
    #unit;
    /** @type {number} */
    #count;

    /**
     * @param {number} reportId;
     * @param {number} logCategoryId;
     * @param {string} name;
     * @param {"string" | "number" | "boolean"} type;
     * @param {string | null} unit;
     * @param {number} count;
     */
    constructor(reportId, logCategoryId, name, type, unit, count) {
        super();
        this.#reportId = reportId;
        this.#logCategoryId = logCategoryId;
        this.#name = name;
        this.#type = type;
        this.#unit = unit;
        this.#count = count;
    }

    get reportId() { return this.#reportId; }
    get logCategoryId() { return this.#logCategoryId; }
    get name() { return this.#name; }
    get type() { return this.#type; }
    get unit() { return this.#unit; }
    get count() { return this.#count; }
}

module.exports = LogSummary;