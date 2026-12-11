CREATE TABLE IF NOT EXISTS Submission (
    id INT UNSIGNED AUTO_INCREMENT,
    description TEXT NOT NULL,
    time BIGINT NOT NULL,
    picture LONGBLOB NULL,
    isArchived BOOLEAN NOT NULL DEFAULT FALSE,

    districtId INT UNSIGNED NOT NULL,
    citizenId INT UNSIGNED NOT NULL,
    disasterTypeId INT UNSIGNED NOT NULL,

    FOREIGN KEY (districtId)
        REFERENCES District(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (citizenId)
        REFERENCES Account(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (disasterTypeId)
        REFERENCES DisasterType(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    PRIMARY KEY (id),

    INDEX (citizenId, time),
    INDEX (districtId),
    INDEX (disasterTypeId)
)
ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_bin;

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
    ) AS verificationStatus
FROM
    Submission