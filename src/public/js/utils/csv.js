function parseCsv(content) {
    const rows = [];
    let row = [];
    let value = "";
    let isQuoted = false;

    for (let i = 0; i < content.length; i++) {
        const character = content[i];
        const nextCharacter = content[i + 1];

        if (character === "\"" && isQuoted && nextCharacter === "\"") {
            value += "\"";
            i++;
        }
        else if (character === "\"") {
            isQuoted = !isQuoted;
        }
        else if (character === "," && !isQuoted) {
            row.push(value.trim());
            value = "";
        }
        else if ((character === "\n" || character === "\r") && !isQuoted) {
            if (character === "\r" && nextCharacter === "\n") 
                i++;

            row.push(value.trim());

            if (row.some(value => value !== ""))
                rows.push(row);

            row = [];
            value = "";
        }
        else {
            value += character;
        }
    }

    row.push(value.trim());

    if (row.some(value => value !== ""))
        rows.push(row);

    if (isQuoted)
        throw new Error("Invalid CSV: Unclosed quoted value.");

    return csvRowsToObjectArray(rows);
}

function csvRowsToObjectArray(rows) {
    if (Array.isArray(rows) == false)
        throw new Error("Rows should be an array.");

    if (rows.length < 2)
        throw new Error("CSV file contains zero data.");

    const firstRow = rows.shift();
    const headers = [];
    const objectArray = [];

    for (let headerName of firstRow) {
        headerName = headerName.trim();
        headers.push(headerName);
    }

    for (const row of rows) {
        const object = {};

        for (let i = 0; i < headers.length; i++) {
            const header = headers[i];
            const value = row[i];
            object[header] = value;
        }

        objectArray.push(object);
    }

    return objectArray;
}

function groupByRecursive(items, levels) {
    // Base case: Return the remaining items when all grouping levels have been processed.
    if (levels.length === 0) {
        return items;
    }

    const [{ key, childrenKey, valueKeys }, ...remainingLevels] = levels;
    const grouped = Object.groupBy(items, item => item[key]);

    return Object.entries(grouped).map(([name, groupItems]) => {
        const result = { name };

        if (remainingLevels.length > 0) {
            // Identify the key used by the next grouping level.
            const childKey = remainingLevels[0].key;

            // Exclude items that do not have a valid child key.
            const childItems = groupItems.filter(item =>
                item[childKey] !== null &&
                item[childKey] !== undefined
            );

            // Only create children when valid child items exist.
            if (childItems.length > 0) {
                result[childrenKey] = groupByRecursive(
                    childItems,
                    remainingLevels
                );
            }
        }
        else {
            // Assign the requested values from the first item in the group.
            for (const valueKey of valueKeys || []) {
                result[valueKey] = groupItems[0][valueKey];
            }
        }

        return result;
    });
}