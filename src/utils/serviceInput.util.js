function isMissing(value) {
    return value == null || (
        typeof value === "string" &&
        value.trim() === ""
    );
}

function trimString(value) {
    return typeof value === "string" ? value.trim() : value;
}

function hasBlankProvidedField(value, fields) {
    if (value == null || typeof value !== "object" || Array.isArray(value))
        return false;

    return fields.some(field => value[field] != null && isMissing(value[field]));
}

function hasProvidedFields(value, fields) {
    if (value == null || typeof value !== "object" || Array.isArray(value))
        return false;

    return fields.some(field => value[field] != null);
}

module.exports = {
    isMissing,
    trimString,
    hasProvidedFields,
    hasBlankProvidedField
};
