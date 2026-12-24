#2230 - Ministry: Cancel application after COE and before disbursement

## Summary

Allow authorized Ministry users to cancel a completed application before its first disbursement is sent.

## Changes

- Add **Cancel application** to the Ministry application details action menu. The action is hidden for ineligible applications and disabled when the user lacks the cancellation role. Hide the menu when neither action is eligible.
- Require a confirmation and an application note for Ministry cancellations.
- Check eligibility on the server: the application must be completed and its first disbursement must exist and not have been sent.
- Cancel associated application-scoped form submissions.
- Record the application cancellation reason: student cancellation, Ministry cancellation, or mass offering change. Existing cancelled applications without a reason retain the previous tracker message.
- Show a Ministry-specific cancellation message on the student tracker and queue an email to the student only for Ministry cancellations.
- Continue displaying completed or declined enrolments for cancelled applications in the institution's upcoming and previous enrolments.
- Add database migrations and rollback scripts for the cancellation reason and notification templates.

## PROD Deployment

- Configure and assign the `aest-cancel-application` Keycloak role to service delivery full and business admin groups.

## Testing

- Verify an authorized Ministry user can cancel a completed application before the first disbursement is sent and must provide a note.
- Verify the Cancel action is hidden for ineligible or historical applications and disabled for an eligible user without the role. Verify the menu is hidden only when neither action is eligible.
- Verify cancellation updates the application, cancels associated application-scoped form submissions, and records the note and cancellation reason.
- Verify Ministry cancellation displays the Ministry-specific student tracker message and queues the student email with the correct name and application number. Verify student and mass offering change cancellations do not queue this Ministry-cancellation email.
- Verify completed and declined enrolments remain visible after cancellation.
- Verify existing student cancellation and change-request actions remain available as appropriate.

- The three application-details e2e assertions reported in the full API run were updated and passed when rerun.
- The Ministry cancellation e2e suite passed, including the notification assertion.
- The local application-details suite had a separate change-tracking failure: `selectedOffering` and `selectedOfferingName` were absent from the returned changes.
- The student cancellation suite had five failures due to HTTP 429 responses during the targeted run; it needs a clean rerun.
- Frontend build, lint, and formatting checks passed for the menu update.
