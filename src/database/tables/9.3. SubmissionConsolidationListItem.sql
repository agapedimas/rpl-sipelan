-- For submission consolidation, not showing picture
CREATE OR REPLACE VIEW SubmissionConsolidationListItem AS
SELECT
    Submission.id AS id,
    Submission.description AS description,
    Submission.time AS time,
    Submission.isArchived AS isArchived,
    Submission.districtId AS districtId,
    Submission.citizenId AS citizenId,
    (SELECT name FROM Account WHERE id = Submission.citizenId) AS citizenName,
    Submission.disasterTypeId AS disasterTypeId,
    -- Check if submission can be added to a report
    (
        -- Make sure not already added to another report
        NOT EXISTS (
            SELECT 1
            FROM PartOfReport
            WHERE PartOfReport.submissionId = Submission.id
        )
        -- Make sure verification status is verified
        AND EXISTS (
            SELECT 1
            FROM Verification
            WHERE Verification.submissionId = Submission.id AND Verification.status = "verified"
        )
    ) AS isConsolidable,
    COALESCE(
        (SELECT status FROM Verification WHERE submissionId = Submission.id),
        "waiting"
    ) AS verificationStatus,
    (SELECT reportId FROM PartOfReport WHERE submissionId = Submission.id) AS reportId
FROM
    Submission