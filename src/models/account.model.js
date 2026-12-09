const Model = require("./model");

class Account extends Model {
    /** @type {number} */
    #id;
    /** @type {string} */
    #name;
    /** @type {string | null} */
    #nik;
    /** @type {ArrayBuffer | null} */
    #picture;
    /** @type {string} */
    #phone;
    /** @type {"citizen" | "volunteer" | "officer" | "admin"} */
    #role;
    /** @type {number} */
    #districtId;
    /** @type {string} */
    #domicile;
    /** @type {boolean} */
    #isActive;
    /** @type {boolean} */
    #isDeleteable;

    /**
     * @param {number} id
     * @param {string} name
     * @param {string | null} nik
     * @param {ArrayBuffer | null} picture
     * @param {string} phone
     * @param {"citizen" | "volunteer" | "officer" | "admin"} role
     * @param {number} districtId
     * @param {string} domicile
     * @param {boolean} isActive
     * @param {boolean} isDeleteable
     */
    constructor(id, name, nik, picture, phone, role, districtId, domicile, isActive, isDeleteable) {
        super();
        this.#id = id;
        this.#name = name;
        this.#nik = nik;
        this.#picture = picture;
        this.#phone = phone;
        this.#role = role;
        this.#districtId = districtId;
        this.#domicile = domicile;
        this.#isActive = isActive == 1;
        this.#isDeleteable = isDeleteable == 1;
    }

    get id() {
        return this.#id;
    }

    get name() {
        return this.#name;
    }

    get nik() {
        return this.#nik;
    }

    get picture() {
        return this.#picture;
    }

    get phone() {
        return this.#phone;
    }

    get role() {
        return this.#role;
    }

    get districtId() {
        return this.#districtId;
    }

    get domicile() {
        return this.#domicile;
    }

    get isActive() {
        return this.#isActive;
    }

    get isDeleteable() {
        return this.#isDeleteable;
    }
}

module.exports = Account;