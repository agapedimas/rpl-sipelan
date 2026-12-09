CREATE OR REPLACE VIEW DisasterTypeView AS
SELECT
    DisasterType.id,
    DisasterType.name,
    COUNT(DISTINCT ReportView.id) AS reportsCount,
    COUNT(DISTINCT Submission.id) AS submissionsCount,
    CASE
        WHEN COUNT(DISTINCT ReportView.id) = 0
            AND COUNT(DISTINCT Submission.id) = 0
        THEN TRUE
        ELSE FALSE
    END AS isDeleteable
FROM
    DisasterType
LEFT JOIN
    ReportView ON ReportView.disasterTypeId = DisasterType.id
LEFT JOIN
    Submission ON Submission.disasterTypeId = DisasterType.id
GROUP BY
    DisasterType.id,
    DisasterType.name;