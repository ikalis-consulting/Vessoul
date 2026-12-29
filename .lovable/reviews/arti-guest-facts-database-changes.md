# Guest Arti facts: one more server-only database routine

To meet “for guests, never load unrevealed results, names or private comments”, the guest's facts must be stripped **before they leave the database**, not merely before Claude sees them.

Approved and applied Dec 29 2026.

This adds `arti_guest_atlas`, a routine only the site's server can call. It returns the public questions and options plus:
- For hidden rounds, just enough to count valid rankings: the group, the option set, and an arbitrary alphabetical order, **never the actual order**. The existing view rules use them only for the count, never a group result.
- For shown rounds, only rankings and the yes/no Live-With choice needed for totals, **never names, roles, reasons or comments**.

No table or existing data changes. Visitors cannot call the routine directly. The existing group-result calculation is unchanged.
