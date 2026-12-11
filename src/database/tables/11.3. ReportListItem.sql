-- For report list
CREATE OR REPLACE VIEW ReportListItem AS
WITH
ReportContributions AS (
    SELECT
        PartOfReport.reportId,
        Submission.id AS submissionId,
        Submission.districtId,
        Submission.citizenId
    FROM PartOfReport
    INNER JOIN Submission
        ON Submission.id = PartOfReport.submissionId
),

SubmissionSummary AS (
    SELECT
        reportId,
        MIN(submissionId) AS submissionId,
        COUNT(*) AS submissionCount,
        JSON_ARRAYAGG(submissionId) AS submissionIds
    FROM ReportContributions
    GROUP BY reportId
)

SELECT
    Report.id,
    Report.isArchived,
    Report.status,
    Report.title,
    Report.description,
    Report.time,

    Report.disasterTypeId,
    (SELECT name FROM DisasterType WHERE DisasterType.id = Report.disasterTypeId) AS disasterTypeName,

    Report.districtId,
    (SELECT name FROM District WHERE id = Report.districtId) AS districtName,
    (SELECT displayName FROM Domicile WHERE Domicile.districtId = Report.districtId) AS domicile,

    COALESCE(SubmissionSummary.submissionCount, 0) AS submissionCount,
    COALESCE(SubmissionSummary.submissionIds, JSON_ARRAY()) AS submissionIds

FROM Report

LEFT JOIN SubmissionSummary
    ON SubmissionSummary.reportId = Report.id;