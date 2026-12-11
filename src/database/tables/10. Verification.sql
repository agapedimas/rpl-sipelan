CREATE TABLE IF NOT EXISTS Verification (
    id INT UNSIGNED AUTO_INCREMENT,
    status ENUM('verified', 'rejected') NOT NULL,
    time BIGINT NOT NULL,
    reason TEXT,

    submissionId INT UNSIGNED NOT NULL,
    verifierId INT UNSIGNED NOT NULL,

    FOREIGN KEY (submissionId)
        REFERENCES Submission(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    FOREIGN KEY (verifierId)
        REFERENCES Account(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    PRIMARY KEY (id),

    INDEX (submissionId, time),
    INDEX (verifierId)
)
ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_bin;


CREATE OR REPLACE VIEW VerificationView AS
SELECT
    Verification.id,
    Verification.status,
    Verification.time,
    Verification.reason,
    Verification.submissionId,
    Verification.verifierId,
    (SELECT name FROM Account WHERE Account.id = Verification.verifierId) AS verifierName
FROM
    Verification;