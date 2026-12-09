-- For log list, not showing picture
CREATE OR REPLACE VIEW LogListItem AS
SELECT
    Log.id,
    value,
    time,
    reporterId,
    logCategoryId,
    logCategory.name AS logCategoryName,
    logCategory.unit AS logCategoryUnit,
    logCategory.type AS logCategoryType,
    reportId
FROM
    Log
    LEFT JOIN logCategory ON logCategory.id = logCategoryId;