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
            if (character === "\r" && nextCharacter === "\n") i++;

            row.push(value.trim());

            if (row.some(value => value !== "")) {
                rows.push(row);
            }

            row = [];
            value = "";
        }
        else {
            value += character;
        }
    }

    row.push(value.trim());

    if (row.some(value => value !== "")) {
        rows.push(row);
    }

    if (isQuoted) {
        throw new Error("Invalid CSV: Unclosed quoted value.");
    }

    return rows;
}