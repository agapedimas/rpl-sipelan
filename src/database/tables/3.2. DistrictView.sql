CREATE OR REPLACE VIEW DistrictView AS
SELECT
    District.id,
    District.cityId,
    District.name,
    District.postalCode,
    (
        NOT EXISTS (SELECT 1 FROM Account WHERE Account.districtId = District.id)
        AND NOT EXISTS (SELECT 1 FROM Submission WHERE Submission.districtId = District.id)
        AND NOT EXISTS (SELECT 1 FROM Report WHERE Report.districtId = District.id)
    ) AS isDeleteable
FROM
    District;