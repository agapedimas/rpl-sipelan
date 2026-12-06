CREATE OR REPLACE VIEW ReportView AS
SELECT 
    Report.*,
    (SELECT name FROM DisasterType WHERE DisasterType.id = Report.disasterTypeId) AS disasterTypeName,
    Submission.districtId,
    (SELECT name FROM District WHERE id = Submission.districtId) AS districtName,
    (SELECT displayName FROM Domicile WHERE Domicile.districtId = Submission.districtId) AS domicile
FROM
    Report 
    LEFT JOIN PartOfReport
        ON Report.id = PartOfReport.reportId
    LEFT JOIN Submission
        ON PartOfReport.submissionId = Submission.id;
