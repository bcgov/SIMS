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
        'ILUR',
        'Institution Location Under Review',
        'Institution',
        ARRAY[
            'Stop part-time application eligibility',
            'Stop full-time application eligibility',
            'Stop full-time accept assessment',
            'Stop part-time accept assessment'
        ]::sims.restriction_action_types[],
        'Error'::sims.restriction_notification_types,
        '{
            "messages": {
                "institutionBanner": "One or more of your institutions locations is currently restricted.",
                "studentAcceptAssessment": "Your assessment cannot be accepted at this time because the institution location associated with your application is currently restricted."
            },
            "institutionRestrictionScope": "institution",
            "fieldRequirements": {
                "location": "required",
                "program": "not allowed"
            }
        }'::JSONB
    );