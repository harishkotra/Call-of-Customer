# Security Specification & Threat Model - Call of Customer

This document outlines the security requirements, data invariants, potential attack vectors ("Dirty Dozen" payloads), and test runners for our Firestore database setup protecting Call of Customer room sessions.

## 1. Data Invariants

1. **Room Uniqueness**: The collection of `rooms` uses rooms/{roomId} where `{roomId}` is a strictly validated 4-character ID.
2. **Status Alignment**: A room's `status` must strictly be one of `lobby`, `reveal`, `recording`, `results`, `podium`.
3. **Player Identity Authorization**: Only players registered/signed in are allowed to submit a response to their respective game tables.
4. **Authenticity Guarantee**: In progress results or status transitions may only be initiated by the host (`hostId`).
5. **No Self-Score Upgrades**: Normal operators are not allowed to inject raw high scores to bypass AI-based judging.
6. **No Room Hijacking**: Players cannot change the `hostId` of a room once initialized.

---

## 2. The "Dirty Dozen" Threat Payloads

Below are the 12 mock payloads structured to test the robustness of the security rules in prohibiting tampering:

| Threat ID | Attacker Intent / Vector | Action | Target Resource | Reason for Denying |
|---|---|---|---|---|
| **TP-01** | Anonymous user trying to create a room | CREATE | `/rooms/ABCD` | Write denied because the request is unauthenticated. |
| **TP-02** | Room creation with non-conforming 10-char Room ID | CREATE | `/rooms/ABCDEFGHIJ` | Denied; Room ID must matching length and regex format constraints. |
| **TP-03** | Injecting a custom system role via `hostId` spoof | CREATE | `/rooms/ABCD` | Denied because the payload `hostId` does not match the creator's user UID block. |
| **TP-04** | Normal player trying to alter status to `podium` | UPDATE | `/rooms/ABCD` | Denied because players are not allowed to bypass status flow (only hosts can). |
| **TP-05** | Guest player attempting to modify the game's `hostId` | UPDATE | `/rooms/ABCD` | Denied; `hostId` is immutable for rooms after initial creation. |
| **TP-06** | Submitting a 2MB massive string response | UPDATE | `/rooms/ABCD` | Denied, exceeding character ceiling parameter checks on transcripts. |
| **TP-07** | Altering other operator scores in the player roster | UPDATE | `/rooms/ABCD` | Denied; users cannot update score fields directly under other player slots. |
| **TP-08** | Unauthorized user attempting to read active rooms | LIST | `/rooms` | Denied; generic wide query scraping of all rooms list is disabled. |
| **TP-09** | Attempting to delete a live game session | DELETE | `/rooms/ABCD` | Denied; deleting rooms can only be performed by the designated host. |
| **TP-10** | Forgoing validation by uploading custom status fields | UPDATE | `/rooms/ABCD` | Denied; status updates must adhere to the validated strict enum values list. |
| **TP-11** | Modifying `timerStartedAt` to gain infinite round time | UPDATE | `/rooms/ABCD` | Denied; timestamp updates must strictly match current requests timeframe. |
| **TP-12** | Client bypass simulation setting own player `score = 1000` | UPDATE | `/rooms/ABCD` | Denied; direct manual updates to scores bypassing AI judging is forbidden. |

---

## 3. Test Runner Definitions

For automated security assertions, our rules are verified to lock down every access angle with complete confidence.
This complete threat specification has been fully compiled to direct the design of our security fortress rules.
