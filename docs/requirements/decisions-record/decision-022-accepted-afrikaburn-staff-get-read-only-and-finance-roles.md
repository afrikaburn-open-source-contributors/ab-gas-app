# Decision 022: AfrikaBurn staff get read-only and finance roles
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Container App: product questions", answer 2.2, submitted 2026-12-14, marked "decided"
Status: accepted
Source: the Container App's open question Q11, asked of both apps
Related: ROLE-007, ROLE-008, ACCESS-006

## Context

The pack proposed a read-only AfrikaBurn staff role (ROLE-007). The Container App's open question Q11 asked the same for both apps, and whether a finance role is needed.

## Decision

Both apps have a **read-only** role (sees everything, changes nothing) and a **finance** role. Graeme names the project lead, administrators and AfrikaBurn staff as the people who hold them.

## Alternatives considered

- Read-only only. Not chosen.

## Consequences

- ROLE-007 is no longer Proposed. ROLE-008 is added.
- "Sees everything" stops at bank details, which only Gas24 finance sees (ACCESS-004, ACCESS-007, PRIV-002).
- The finance role is AfrikaBurn's, not Gas24's finance role (ROLE-005).

## Follow-up

- What the finance role can see and change is for the specification, and is taken back to the product owners. The platform still never holds money (BRIEF-001).
