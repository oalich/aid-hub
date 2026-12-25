# Failure Entry: <Short Descriptive Title>

- **ID:** `FAIL-NNNN`
- **Date:** `YYYY-MM-DD`
- **Status:** `OPEN | CLOSED`
- **Repository:** `<aid-hub | service-repo | widget-repo>`
- **Class:** `Gate Escape | Repeated Loop | Gate-Bypass Attempt | Manual Code Exception`
- **Owner:** `<@handle>`

## 1. What Happened
Concise summary of the escaped defect, loop, bypass attempt, or emergency manual patch (link PR/commit if available).

## 2. Why Current Specs / Harnesses Missed It
Identify the exact missing constraint, ambiguous spec, stale reference slice, or blind spot.

## 3. Permanent Fix (Gate over Prose)
- **Fix location:** `<file / gate / spec / contract>`
- **Actionable agent remediation message:** `<exact message emitted on failure>`

## 4. Red → Green Sabotage Proof
- **RED (fault injected):** `<exact command & failure output snippet>`
- **GREEN (fault reverted):** `<exact command & pass output>`
