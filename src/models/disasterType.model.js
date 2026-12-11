const Model = require("./model");

class DisasterType extends Model {
    /** @type {number} */
    #id;
    /** @type {string} */
    #name;
    /** @type {number} */
    #reportsCount;
    /** @type {number} */
    #submissionsCount;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {string} name
     * @param {number} reportsCount
     * @param {number} submissionsCount
     * @param {boolean} isDeleteable
     */
    constructor(id, name, reportsCount, submissionsCount, isDeleteable) {
        super();
        this.#id = id;
        this.#name = name;
        this.#reportsCount = reportsCount;
        this.#submissionsCount = submissionsCount;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() { return this.#id; }
    get name() { return this.#name; }
    get reportsCount() { return this.#reportsCount;}
    get submissionsCount() { return this.#submissionsCount;}
    get isDeleteable() { return this.#isDeleteable; }
}

module.exports = DisasterType;