# Privacy (POPIA) and incident response

| Field                  | Value                                                                  |
| ---------------------- | ---------------------------------------------------------------------- |
| **Category**           | Security                                                               |
| **Doc status**         | Draft                                                                  |
| **Normative language** | RFC 2119 / RFC 8174 applies                                            |
| **Requirement IDs**    | Partial — `PRIV-*`, `ACCESS-*`, `AUDIT-*`                              |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                           |

_Not legal advice. Have someone with a POPIA mandate review this before real data is
collected, and before relying on it in a real incident._

The rules this app must follow are in [`requirements.md`](requirements/requirements.md)
§Personal data and §Access control. This document lists what personal data the app will
hold, why, who sees it and for how long, and what to do when something goes wrong.

## What the app will hold

"Not stated" in the last column means the requirements don't say yet; it is a question for
the product owners, not a gap to fill with a guess.

| Data | About whom | Why | Who sees it | Kept for |
| --- | --- | --- | --- | --- |
| Name, email | Camp Leads, alternates, Camp Gas Leads | Accounts, notifications | Their camp's leads; Fuel Management; the crew and Gas24 see the Camp Gas Lead's name; Gas24 may see the Camp Lead's name and email (RQ1) | Not stated |
| Phone number | Camp Leads, alternates, Camp Gas Leads | Reaching the camp during deliveries | The person; their camp's leads; Fuel Management; the crew (Camp Gas Leads only); Gas24 (Camp Gas Lead only) (PRIV-004) | Not stated |
| Signatures and photos at handover | Camp Gas Leads, anyone in frame | Proof of handover (RULE-003) | Fuel Management; the camp | **Proposed:** 2 editions (PRIV-006) |
| Bank details | Camp Leads asking for an EFT refund | Paying the refund | Gas24 finance only (ACCESS-007) | Until the refund is paid; **Proposed:** 60 days at most (PRIV-002) |
| Orders, payments, statements | Camps, and the people who placed them | The service, and accounting | The camp; Fuel Management; Gas24 | As long as Gas24 and AfrikaBurn need them for accounting (to confirm, PRIV-006) |
| Gas24 user accounts | Gas24 staff | Their access | Fuel Management can see who they are (`07-gas24.md` §7.1); AfrikaBurn admins | Not stated |
| Gas24 driver's name and signature (or photo) at the return handover | Gas24's driver | Proof of the return to Gas24 (`06-on-site.md` §6.8) | Fuel Management; Gas24 | Not stated |

No ID or passport numbers. No card details, ever.

## Lawful basis (to confirm)

Most of this data is needed to deliver the service a camp asks for, which points to
POPIA s11(1)(b) (necessary to carry out an agreement with the data subject) rather than
consent. Data about people other than the person who signs up (alternate contacts,
Camp Gas Leads) needs a basis too. Confirm both with someone with a POPIA mandate, and
record the outcome as a decision record.

## Third parties

- **Gas24** receives, for camps that ordered, the order, payments, tags, returns and statements, and the Camp Gas Lead's name and number. The pack's Gas24 flows also give it the Camp Lead's name and email, which its overview rules out (open question RQ1). Gas24 finance also receives bank details for EFT refunds. This is a transfer to a third party, and the privacy notice at ordering says so (PRIV-005). Gas24 is responsible for the payments and refunds it processes.
- **Gas24's payment gateway**, if used (G1), handles card details. The app never sees them.
- The hosting and email providers `ENG-001` chooses will process data on the operator's behalf.

## Breach notification — POPIA s22

- **Trigger:** reasonable grounds to believe an unauthorised person accessed or
  acquired personal information. There is **no materiality threshold**: one record is
  enough.
- **Who:** the Information Regulator **and** each affected person, unless they cannot
  be identified.
- **When:** as soon as reasonably possible after discovery. POPIA does not set a
  72-hour clock (that is GDPR).
- **How:** the Regulator's official Security Compromise notification form.

## Accountability

POPIA applies to volunteer and non-profit projects in full. Before real data is
collected, the responsible party (AfrikaBurn, or whoever operates the app) needs a
record of processing (each field, its purpose, basis, retention and who it is shared
with), an Information Officer registered with the Information Regulator, and a
published privacy notice. The app's own notice is required by the requirements; the
rest is outside this repository.

## Incident runbooks

### Personal data, a raw export or a secret was committed to this repository

The repository is public, so treat it as published.

1. **Contain:** for a secret, rotate it at once. For personal data, remove the file in a
   new commit straight away, then plan the history rewrite.
2. **Rewrite history** to remove it from every commit, and ask GitHub Support to purge
   cached views and pull-request references. Forks and clones made in the meantime keep
   their copy: assume it is out.
3. **Assess under s22** (above). A raw export of real people's details is a notifiable
   compromise.
4. **Record it**: what, when, who was affected, what was done. Not in a public issue.

### Suspected unauthorised access to the app (once deployed)

1. Contain: revoke the sessions and credentials involved; disable the affected path if
   needed.
2. Scope: which data, which people, from the audit log.
3. Notify per s22.
4. Fix with a regression test, and record what happened.

### A device with offline data is lost

A crew phone holds every camp's code, ERF and Camp Gas Lead contact for the edition, plus queued sign-offs. Revoke its session as soon as the loss is known, so it cannot sync. Queued actions that never synced are lost: re-enter them from paper as overrides marked "entered from paper" (OFFLINE-012), so statements stay right. How long data stays on a device, and whether it is encrypted there, is part of `ENG-001`.

The data on the lost phone is personal information that may now be in someone else's hands:
**assess it under s22** (above), the same as any other compromise.
