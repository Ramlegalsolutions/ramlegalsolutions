-- Sample data for local testing / demoing the dashboard.
-- Safe to run multiple times against a fresh database; dates are relative
-- to CURRENT_DATE so hearings and tasks always show up on the dashboard.
--
-- Ids are `uuid`, generated automatically on insert — there's no fixed
-- "row 1, row 2..." id to hardcode as a foreign key. Instead this links
-- clients -> matters -> tasks by name/title using CTEs, so it works
-- regardless of what ids Postgres happens to generate.

with new_clients as (
  insert into clients (name, phone, email, address, referral_source, notes)
  values
    ('Manoj Kumar Patra', '+91 98765 43210', 'manoj.patra@example.com', 'Bhubaneswar, Odisha', 'Referred by A. Mishra', 'Long-standing client, service matter against BSNL.'),
    ('Sunita Rani Sahoo', '+91 91234 56780', 'sunita.sahoo@example.com', 'Cuttack, Odisha', 'Walk-in', 'Property dispute with neighbour.'),
    ('Ashok Kumar Dash', '+91 90000 11122', 'ashok.dash@example.com', 'Puri, Odisha', 'Referred by Sunita Sahoo', 'Matrimonial matter.'),
    ('Green Valley Traders Pvt Ltd', '+91 87654 32109', 'accounts@greenvalley.example.com', 'Rourkela, Odisha', 'Corporate referral', 'Recurring commercial litigation.')
  returning id, name
),
new_matters as (
  insert into matters (client_id, title, case_reference, court, matter_type, status, next_hearing_date, notes, drive_folder_link)
  select nc.id, v.title, v.case_reference, v.court, v.matter_type, v.status, v.next_hearing_date, v.notes, v.drive_folder_link
  from (
    values
      ('Manoj Kumar Patra', 'Manoj Kumar Patra vs BSNL - Writ Petition', 'W.P.(C) No. 1234/2026', 'High Court of Orissa', 'private', 'active', CURRENT_DATE + INTERVAL '3 day', 'Writ petition for stay on tender cancellation.', 'https://drive.google.com/drive/folders/example-manoj-bsnl'),
      ('Manoj Kumar Patra', 'Manoj Kumar Patra - IA for Stay', 'I.A. No. 5678/2026', 'High Court of Orissa', 'private', 'active', CURRENT_DATE + INTERVAL '10 day', 'Interlocutory application for interim stay.', 'https://drive.google.com/drive/folders/example-manoj-ia'),
      ('Sunita Rani Sahoo', 'Sahoo vs Neighbour - Property Dispute', 'C.S. No. 45/2026', 'Civil Judge, Cuttack', 'private', 'pending', CURRENT_DATE + INTERVAL '20 day', 'Boundary dispute, awaiting survey report.', null),
      ('Ashok Kumar Dash', 'Dash Matrimonial Matter', 'M.C. No. 89/2026', 'Family Court, Puri', 'private', 'active', CURRENT_DATE + INTERVAL '6 day', 'Mutual consent divorce petition.', null),
      ('Green Valley Traders Pvt Ltd', 'Green Valley Traders - Recovery Suit', 'C.S. No. 210/2025', 'District Court, Rourkela', 'legal_aid', 'on_hold', null, 'Awaiting client instructions on settlement offer.', 'https://drive.google.com/drive/folders/example-green-valley')
  ) as v(client_name, title, case_reference, court, matter_type, status, next_hearing_date, notes, drive_folder_link)
  join new_clients nc on nc.name = v.client_name
  returning id, title
)
insert into tasks (matter_id, title, due_date, is_done, priority)
select nm.id, v.title, v.due_date, v.is_done, v.priority
from (
  values
    ('Manoj Kumar Patra vs BSNL - Writ Petition', 'Draft written submissions for writ petition', CURRENT_DATE + INTERVAL '1 day', false, 'high'),
    ('Manoj Kumar Patra vs BSNL - Writ Petition', 'Collect certified copies of tender documents', CURRENT_DATE - INTERVAL '1 day', false, 'high'),
    ('Manoj Kumar Patra - IA for Stay', 'File rejoinder to counter affidavit', CURRENT_DATE + INTERVAL '2 day', false, 'medium'),
    ('Sahoo vs Neighbour - Property Dispute', 'Review survey report with client', CURRENT_DATE + INTERVAL '4 day', false, 'medium'),
    ('Dash Matrimonial Matter', 'Prepare mutual consent affidavit', CURRENT_DATE + INTERVAL '2 day', false, 'high'),
    ('Dash Matrimonial Matter', 'Confirm hearing date with family court registry', CURRENT_DATE, false, 'low'),
    ('Green Valley Traders - Recovery Suit', 'Follow up with client on settlement decision', CURRENT_DATE + INTERVAL '5 day', false, 'medium'),
    ('Manoj Kumar Patra vs BSNL - Writ Petition', 'Send fee invoice to client', CURRENT_DATE - INTERVAL '3 day', true, 'low')
) as v(matter_title, title, due_date, is_done, priority)
join new_matters nm on nm.title = v.matter_title;

-- One task with no matter at all (matter_id is nullable).
insert into tasks (matter_id, title, due_date, is_done, priority)
values (null, 'Renew bar council membership', CURRENT_DATE + INTERVAL '12 day', false, 'low');
