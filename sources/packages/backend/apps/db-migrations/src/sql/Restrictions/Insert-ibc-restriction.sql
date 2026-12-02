-- Please note, part-time does not include BC loans as they are not offered for part-time students.
INSERT INTO
    sims.restrictions (
        restriction_type,
        restriction_code,
        description,
        restriction_category,
        action_type,
        notification_type,
        metadata
    )
VALUES
    (
        'Institution'::sims.restriction_types,
        'IBC',
        'Institution BC Funding Control Restriction',
        'Institution',
        ARRAY[
            'Stop full-time BC loan',
            'Stop full-time BC grants',
            'Stop part-time BC grants'
        ]::sims.restriction_action_types[],
        'Warning'::sims.restriction_notification_types,
        '{
            "messages": {
                "institutionBanner": "BC funding is not available for your institution at this time."
            },
            "fieldRequirements": {
                "program": "not allowed",
                "location": "not allowed"
            },
            "institutionRestrictionScope": "institution"
        }'::JSONB
    );