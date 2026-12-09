const Model = require("./model");

class District extends Model {
    /** @type {number} */
    #id;
    /** @type {number} */
    #cityId;
    /** @type {string} */
    #name;
    /** @type {string} */
    #postalCode;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {number} cityId
     * @param {string} name
     * @param {string} postalCode
     * @param {string} isDeleteable
     */
    constructor(id, cityId, name, postalCode, isDeleteable) {
        super();
        this.#id = id;
        this.#cityId = cityId;
        this.#name = name;
        this.#postalCode = postalCode;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() {
        return this.#id;
    }

    get cityId() {
        return this.#cityId;
    }

    get name() {
        return this.#name;
    }

    get postalCode() {
        return this.#postalCode;
    }

    get isDeleteable() {
        return this.#isDeleteable;
    }
}

module.exports = District;