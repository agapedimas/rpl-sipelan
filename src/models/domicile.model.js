const District = require("./district.model");
const City = require("./city.model");
const Province = require("./province.model");
const Model = require("./model");

class Domicile extends Model {
    /** @type {typeof District.prototype.id} */
    #districtId;
    /** @type {typeof District.prototype.name} */
    #districtName;
    /** @type {typeof City.prototype.id} */
    #cityId;
    /** @type {typeof City.prototype.name} */
    #cityName;
    /** @type {typeof Province.prototype.id} */
    #provinceId;
    /** @type {typeof Province.prototype.name} */
    #provinceName;
    /** @type {typeof District.prototype.postalCode} */
    #postalCode;
    /** @type {string} */
    #displayName;
    /** @type {number} */
    #reportsCount;
    /** @type {number} */
    #submissionsCount;
    /** @type {number} */
    #officersCount;
    /** @type {number} */
    #volunteersCount;
    /** @type {number} */
    #citizensCount;

    /**
     * @param {typeof District.prototype.id} districtId
     * @param {typeof District.prototype.name} districtName
     * @param {typeof City.prototype.id} cityId
     * @param {typeof City.prototype.name} cityName
     * @param {typeof Province.prototype.id} provinceId
     * @param {typeof Province.prototype.name} provinceName
     * @param {string} displayName
     * @param {number} reportsCount
     * @param {number} submissionsCount
     * @param {number} officersCount
     * @param {number} volunteersCount
     * @param {number} citizensCount
     */
    constructor(
        districtId, districtName, 
        cityId, cityName, 
        provinceId, provinceName, 
        postalCode, displayName,
        reportsCount, submissionsCount, officersCount, volunteersCount, citizensCount
    ) {
        super();
        this.#districtId = districtId;
        this.#districtName = districtName;
        this.#cityId = cityId;
        this.#cityName = cityName;
        this.#provinceId = provinceId;
        this.#provinceName = provinceName;
        this.#postalCode = postalCode;
        this.#displayName = displayName;
        this.#reportsCount = reportsCount;
        this.#submissionsCount = submissionsCount;
        this.#officersCount = officersCount;
        this.#volunteersCount = volunteersCount;
        this.#citizensCount = citizensCount;
    }


    get district() {
        return new District(this.#districtId, this.#cityId, this.#districtName, this.#postalCode);
    }
    get city() {
        return new City(this.#cityId, this.#provinceId, this.#cityName);
    }
    get province() {
        return new Province(this.#provinceId, this.#provinceName);
    }

    get districtId() {
        return this.#districtId;
    }
    get districtName() {
        return this.#districtName;
    }
    get cityId() {
        return this.#cityId;
    }
    get cityName() {
        return this.#cityName;
    }
    get provinceId() {
        return this.#provinceId;
    }
    get provinceName() {
        return this.#provinceName;
    }
    get postalCode() {
        return this.#postalCode;
    }
    get displayName() {
        return this.#displayName;
    }
    get reportsCount() {
        return this.#reportsCount;
    }
    get submissionsCount() {
        return this.#submissionsCount;
    }
    get officersCount() {
        return this.#officersCount;
    }
    get volunteersCount() {
        return this.#volunteersCount;
    }
    get citizensCount() {
        return this.#citizensCount;
    }
}

module.exports = Domicile;