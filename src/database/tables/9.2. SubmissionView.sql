-- For submission list, not showing picture
CREATE OR REPLACE VIEW SubmissionListItem AS
SELECT
    Submission.id AS id,
    Submission.description AS description,
    Submission.time AS time,
    Submission.isArchived AS isArchived,
    Submission.districtId AS districtId,
    (SELECT name FROM District WHERE id = Submission.districtId) AS districtName,
    (SELECT displayName FROM Domicile WHERE Domicile.districtId = Submission.districtId) AS domicile,
    Submission.citizenId AS citizenId,
    (SELECT name FROM Account WHERE id = Submission.citizenId) AS citizenName,
    Submission.disasterTypeId AS disasterTypeId,
    (SELECT name FROM DisasterType WHERE id = Submission.disasterTypeId) AS disasterTypeName,
    COALESCE(
        (SELECT status FROM Verification WHERE submissionId = Submission.id),
        "waiting"
    ) AS verificationStatus,
    (SELECT reportId FROM PartOfReport WHERE submissionId = Submission.id) AS reportId
FROM
    Submission