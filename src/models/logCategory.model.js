const Model = require("./model");

class LogCategory extends Model {
    /** @type {number} */
    #id;
    /** @type {string} */
    #name;
    /** @type {"string" | "number" | "boolean"} */
    #type;
    /** @type {string | null} */
    #unit;
    /** @type {boolean} */
    #isSummarized;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {string} name
     * @param {"string" | "number" | "boolean"} type
     * @param {string | null} unit
     * @param {boolean} isSummarized
     * @param {boolean} isDeleteable
     */
    constructor(id, name, type, unit, isSummarized, isDeleteable) {
        super();
        this.#id = id;
        this.#name = name;
        this.#type = type;
        this.#unit = unit;
        this.#isSummarized = isSummarized == 1;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() { return this.#id; }
    get name() { return this.#name; }
    get type() { return this.#type; }
    get unit() { return this.#unit; }
    get isSummarized() { return this.#isSummarized; }
    get isDeleteable() { return this.#isDeleteable; }
}

module.exports = LogCategory;