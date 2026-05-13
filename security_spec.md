# Security Specification for Gestor de Jabas

## Data Invariants
- A movement cannot be created without a valid Unit, Driver, and Route.
- A unit's status must match its active movements.
- Only authenticated users can perform writes.
- `jvOut` and `jnOut` must be non-negative integers.
- `folio` must be a string and not empty.
- Timestamps must be valid strings or server timestamps.

## The Dirty Dozen Payloads (Rejection Targets)
1. **The Identity Spoof:** Writing a movement with a `driverId` that doesn't exist.
2. **The Inventory Cheat:** Setting `jvPending` to a negative number after reingreso.
3. **The Status Hijack:** Directly updating a movement from 'Active' to 'Completed' without providing `jvIn` and `jnIn`.
4. **The Ghost Unit:** Creating a movement for a Unit ID that doesn't exist in the 'units' collection.
5. **The Shadow Field:** Adding an `isAdmin: true` field to a user profile or document.
6. **The Time Travel:** Setting an `exitTime` in the future.
7. **The Resource Exhaustion:** Sending a 1MB string as a `folio`.
8. **The Orphan Write:** Updating a unit status to 'Available' while it still has an 'Active' movement.
9. **The Unauthorized Read:** Accessing another organization's data (if multi-tenancy was implemented, currently single tenant).
10. **The Negative Crate:** Setting `jvOut: -50`.
11. **The Terminal State Break:** Modifying a 'Completed' movement.
12. **The ID Poisoning:** Using a very long or special-character string as a document ID.

## Test Runner (Logic Outline)
- Pre-condition: User is authenticated.
- Test 1: `set` on `/movements/m1` with `jvOut < 0` -> DENY.
- Test 2: `update` on `/units/u1` changing `number` (immutable field) -> DENY.
- Test 3: `create` movement without checking `exists(/databases/$(database)/documents/units/$(unitId))` -> DENY (enforced by rules).
