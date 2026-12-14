# Database change history

This folder should mirror the database changes applied to the **CLEAR CRM** Supabase
project (`hoyilsqwbdkbxismiatf`). The source of truth is the project's own migration
history (`supabase_migrations.schema_migrations`), checked on December 14, 2026.

- **65** changes have been applied to the live database.
- **19** of them are in `supabase/migrations/`, named `<version>_<name>.sql` to match
  the live history exactly. Each was checked against the applied SQL (ignoring comments
  and whitespace).
- **46** are not in the repo yet. Fetch them with the steps below.

Files that were *not* exact copies of anything applied (drafts, an earlier version,
and one mislabeled duplicate) were moved to `supabase/archive/`. **Never apply files
from the archive.** See `supabase/archive/README.md`.

## Pull the missing changes

From a computer that has Node and is signed in to the Supabase account that owns the project:

```bash
npx supabase login
npx supabase link --project-ref hoyilsqwbdkbxismiatf
npx supabase migration fetch
```

`migration fetch` writes every applied change into `supabase/migrations/` using the same
file names as above. The 19 files already here will be rewritten with equivalent content.

**Review before committing. This repository is public.** Check the new files for anything
you would not want published: keys, tokens, private contact details or notes.

## Making new changes

1. Create the file first: `npx supabase migration new <short_name>`.
2. Apply it with `npx supabase db push`, or paste the same SQL into the dashboard and
   then run `npx supabase migration repair --status applied <version>`.
3. Commit the file in the same pull request as the code that needs it.

One-off operational changes (backups, releasing held follow-ups, one-day sending windows)
are recorded in the history too. Keep them: removing them from this folder would make
the repo disagree with the database again.

## Applied changes

| # | Version | Name | In this repo |
|---|---|---|---|
| 1 | `20260906194847` | add_crm_full_record_storage | — missing |
| 2 | `20261001034705` | website_inquiries | — missing |
| 3 | `20261001204809` | speaking_command_center | ✅ |
| 4 | `20261001205847` | command_history_snapshots | ✅ |
| 5 | `20261001210314` | command_inquiry_metadata_access | ✅ |
| 6 | `20261002000459` | progress_record_backup_20261001 | — missing |
| 7 | `20261002000625` | progress_record_sync_trigger | — missing |
| 8 | `20261004024428` | recommendation_action_queue | ✅ |
| 9 | `20261004024946` | phase_2_ai_action_preparation | ✅ |
| 10 | `20261005151943` | phase_3_ai_action_execution | — missing |
| 11 | `20261012155625` | create_outreach_queue_controls | — missing |
| 12 | `20261012171125` | safe_outreach_queue_claims | — missing |
| 13 | `20261012192655` | bulk_initial_sender_control_disabled | — missing |
| 14 | `20261013152748` | sync_confirmed_initial_queue_sends | — missing |
| 15 | `20261013152910` | protect_confirmed_outreach_from_resend | — missing |
| 16 | `20261013164117` | guard_approved_initial_outreach_claims | ✅ |
| 17 | `20261013164556` | expire_unconfirmed_outreach_claims_to_hold | ✅ |
| 18 | `20261013190915` | initial_recipient_claim_safety | ✅ |
| 19 | `20261013194440` | crm_workflow_transitions_and_queue_safety | — missing |
| 20 | `20261013194958` | normalize_verified_confidence_for_workflow_saves | ✅ |
| 21 | `20261013195240` | handle_repeated_pricing_requests_and_outbound_proposals | — missing |
| 22 | `20261013195357` | advance_answered_website_inquiries | ✅ |
| 23 | `20261013195428` | fix_workflow_pricing_event_alias | ✅ |
| 24 | `20261013202036` | threaded_school_followup_rollback_preflight | — missing |
| 25 | `20261013202108` | threaded_school_followups | ✅ |
| 26 | `20261014162100` | record_ready_to_send_review_approval_atomically | — missing |
| 27 | `20261014162427` | preserve_not_before_dates_when_approving_outreach | ✅ |
| 28 | `20261014175242` | separate_draft_approval_from_send_eligibility | — missing |
| 29 | `20261015160419` | gmail_offline_connection | ✅ |
| 30 | `20261015163347` | gmail_existing_worker_transport | — missing |
| 31 | `20261015163728` | fix_gmail_worker_request_identity | — missing |
| 32 | `20261015164743` | schedule_existing_gmail_outreach_worker | ✅ |
| 33 | `20261015165323` | gmail_worker_sent_metadata_cache | ✅ |
| 34 | `20261015165653` | secure_crm_backup_table_access | ✅ |
| 35 | `20261016152730` | gmail_worker_followup_controls | — missing |
| 36 | `20261016153355` | claim_approved_threaded_school_followup | — missing |
| 37 | `20261016153407` | threaded_school_candidates_and_inflight_copy | — missing |
| 38 | `20261016154005` | respect_finite_followup_timer_authorization | — missing |
| 39 | `20261016154126` | approved_followup_pending_preflight_support | — missing |
| 40 | `20261020172534` | secure_oct16_backup_tables_rls | — missing |
| 41 | `20261024073329` | remove_district_per_day_rule_20261024 | — missing |
| 42 | `20261026172428` | no_monday_sends_and_move_to_tue_20261026 | — missing |
| 43 | `20261027164535` | release_send_evidence_review_followups_20261027 | — missing |
| 44 | `20261027172156` | secure_nine_recent_backup_tables | — missing |
| 45 | `20261027201131` | release_held_followups_gabe_20261027 | — missing |
| 46 | `20261027201735` | extend_followup_window_to_5pm_20261027_only | — missing |
| 47 | `20261027203512` | release_vera_reverified_48_20261027 | — missing |
| 48 | `20261027211415` | initial_sending_wed_oct28_only_20261027 | — missing |
| 49 | `20261028144818` | followups_first_with_canary_20261028 | — missing |
| 50 | `20261028151453` | narrow_initial_candidates_to_log_matched_20261028 | — missing |
| 51 | `20261028181213` | sales_workspace_activities_and_opportunities | — missing |
| 52 | `20261028200505` | inquiry_spam_and_trash | — missing |
| 53 | `20261028200559` | inquiry_moderation_preserve_source_tracking | ✅ |
| 54 | `20261028202937` | unify_crm_stages_booking_workshops_and_inquiries | ✅ |
| 55 | `20261103170719` | secure_exposed_crm_backup_tables_20261103 | — missing |
| 56 | `20261103170830` | automatically_enforce_rls_on_new_public_tables | — missing |
| 57 | `20261104144318` | gmail_daily_mix_followups_then_initials_20261104 | — missing |
| 58 | `20261105172555` | fn_backup_20261105_and_auto_quarantine | — missing |
| 59 | `20261105172622` | gmail_auto_quarantine_notice | — missing |
| 60 | `20261105172635` | gmail_auto_quarantine_notice_no_workflow | — missing |
| 61 | `20261117185403` | backup_sender_20261117 | — missing |
| 62 | `20261117185452` | sender_followups_only_staggered_20261117 | — missing |
| 63 | `20261117210915` | backup_fresh17_20261117 | — missing |
| 64 | `20261117212135` | backup_idaho_20261117 | — missing |
| 65 | `20261212213709` | bizchurch_initials_20261212 | — missing |
