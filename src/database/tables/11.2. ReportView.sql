CREATE OR REPLACE VIEW ReportView AS
SELECT 
    Report.*,
    (SELECT name FROM DisasterType WHERE DisasterType.id = Report.disasterTypeId) AS disasterTypeName,
    (SELECT name FROM District WHERE id = Report.districtId) AS districtName,
    (SELECT displayName FROM Domicile WHERE Domicile.districtId = Report.districtId) AS domicile
FROM
    Report;