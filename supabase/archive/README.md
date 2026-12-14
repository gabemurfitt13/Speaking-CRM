# Archive: do not apply

None of these files is an exact copy of a change that was applied to the live database.
They are kept for reference only.

| File | What it is |
|---|---|
| `*.draft.sql` | Earlier versions of changes that were later applied in a different form. The applied versions have the same names in `supabase/MIGRATIONS.md`. |
| `record_ready_to_send_review_approval_atomically.DUPLICATE-of-20261014162427.sql` | Mislabeled: its contents are identical to `20261014162427_preserve_not_before_dates_when_approving_outreach.sql`. The real `record_ready_to_send…` change is not in the repo yet. |
| `activate-existing-gmail-worker.sql`, `confirmed-initial-outreach-sync.sql`, `gmail-threaded-worker.sql`, `gmail-worker.sql`, `prepare-record-storage.sql`, `remove-followup-district-daily-limit.sql` | Hand-written SQL from the former `db/` and `supabase/sql/` folders. Each describes work that was applied, but not with this exact text. |

To see what is actually live, use `npx supabase migration fetch` (see `supabase/MIGRATIONS.md`).
Applying any of these files to the live database could undo or duplicate later changes.
