-- For account list, not showing picture
CREATE OR REPLACE VIEW AccountView AS
SELECT
    id, 
    name, 
    nik,
    phone, 
    role,
    districtId,
    (SELECT displayName FROM Domicile WHERE Domicile.districtId = Account.districtId ) AS domicile,
    isActive,
    CASE
        WHEN 
            NOT EXISTS (SELECT 1 FROM Log WHERE Log.reporterId = Account.id)
            AND NOT EXISTS (SELECT 1 FROM Submission WHERE Submission.citizenId = Account.id)
            AND NOT EXISTS (SELECT 1 FROM Verification WHERE Verification.verifierId = Account.id)
        THEN TRUE
        ELSE FALSE
    END AS isDeleteable
FROM
    Account;