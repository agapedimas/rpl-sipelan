const Model = require("./model");

class Province extends Model {
    /** @type {number} */
    #id;
    /** @type {string} */
    #name;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {string} name
     * @param {boolean} isDeleteable
     */
    constructor(id, name, isDeleteable) {
        super();
        this.#id = id;
        this.#name = name;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() {
        return this.#id;
    }

    get name() {
        return this.#name;
    }

    get isDeleteable() {
        return this.#isDeleteable;
    }
}

module.exports = Province;