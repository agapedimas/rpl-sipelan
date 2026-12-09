-- For log list, not showing picture
CREATE OR REPLACE VIEW LogListItem AS
SELECT
    Log.id,
    value,
    time,
    reporterId,
    logCategoryId,
    LogCategory.name AS logCategoryName,
    LogCategory.unit AS logCategoryUnit,
    LogCategory.type AS logCategoryType,
    reportId
FROM
    Log
    LEFT JOIN LogCategory ON LogCategory.id = logCategoryId;