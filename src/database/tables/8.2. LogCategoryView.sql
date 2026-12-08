CREATE OR REPLACE VIEW LogCategoryView AS
SELECT
    LogCategory.id,
    LogCategory.name,
    LogCategory.type,
    LogCategory.unit,
    LogCategory.isSummarized,
    CASE
        WHEN COUNT(DISTINCT Log.id) = 0
        THEN TRUE
        ELSE FALSE
    END AS isDeleteable
FROM
    LogCategory
LEFT JOIN
    Log ON Log.logCategoryId = LogCategory.id
GROUP BY
    LogCategory.id;