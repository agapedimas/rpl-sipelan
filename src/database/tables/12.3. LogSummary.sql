CREATE OR REPLACE VIEW LogSummary AS
SELECT
    Log.reportId,
    Log.logCategoryId,
    LogCategory.name,
    LogCategory.type,
    LogCategory.unit,
    CASE
        WHEN LogCategory.type = "number"
            THEN SUM(CAST(Log.value AS DECIMAL(20)))
        ELSE COUNT(Log.id)
    END AS count
FROM
    Log
INNER JOIN
    LogCategory ON LogCategory.id = Log.logCategoryId
WHERE
    LogCategory.isSummarized = TRUE
GROUP BY
    Log.reportId,
    Log.logCategoryId,
    Log.reporterId;