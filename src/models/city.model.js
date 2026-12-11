const Model = require("./model");

class City extends Model {
    /** @type {number} */
    #id;
    /** @type {number} */
    #provinceId;
    /** @type {string} */
    #name;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {number} provinceId
     * @param {string} name
     * @param {boolean} isDeleteable
     */
    constructor(id, provinceId, name, isDeleteable) {
        super();
        this.#id = id;
        this.#provinceId = provinceId;
        this.#name = name;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() {
        return this.#id;
    }

    get provinceId() {
        return this.#provinceId;
    }

    get name() {
        return this.#name;
    }

    get isDeleteable() {
        return this.#isDeleteable;
    }
}

module.exports = City;