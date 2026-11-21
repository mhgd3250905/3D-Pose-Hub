"""Schedule the authored r2 warm-up using the pinned SDK timing rules."""

from __future__ import annotations

import math
import re

from flare_plans_pack import is_int, require


SDK_COMMIT = "7ba0db822399ffd84aead01b07f2f9f21e947f13"
TRANSITION_SECONDS = 5
SWITCH_SECONDS = 5
ANNOUNCED_PREP_SECONDS = 5
FALLBACK_PREP_SECONDS = 10
COUNTED_KINDS = {"rep_updown", "rep_hold", "rep_cycle", "rep_alternate"}
PHASE = re.compile(r"([a-z][a-z0-9_.-]*)\s*=\s*([0-9]+(?:\.[0-9]+)?)s(?:@[a-z0-9_.-]+)?")


def _catalog_rhythm(catalog, action_id):
    action = catalog.get(action_id)
    require(action is not None, f"Missing counted training action {action_id}")
    rhythm = action.get("rhythm", {}).get("execution")
    require(isinstance(rhythm, dict), f"Missing catalog execution for {action_id}")
    default_hold = action.get("defaultDose", {}).get("holdSeconds")
    if is_int(default_hold, 1):
        return {**rhythm, "holdSeconds": default_hold}
    return rhythm


def _counted_seconds(reps, rhythm, hold, action_id):
    require(is_int(reps, 1), f"Invalid repetition count for {action_id}")
    require(isinstance(rhythm, dict) and rhythm.get("kind") in COUNTED_KINDS,
            f"Unsupported repetition cadence for {action_id}")
    lead = rhythm.get("leadSeconds", 1)
    require(type(lead) in (int, float) and math.isfinite(lead) and lead >= 0,
            f"Invalid leadSeconds for {action_id}")
    effective_hold = hold if hold is not None else rhythm.get("holdSeconds")
    if effective_hold is not None:
        require(is_int(effective_hold, 1), f"Invalid integer hold override for {action_id}")
    phases = rhythm.get("phases")
    require(isinstance(phases, str) and phases.strip(), f"Missing cadence phases for {action_id}")
    seconds_per_side = 0.0
    for phase in phases.split(";"):
        match = PHASE.fullmatch(phase.strip())
        require(match is not None, f"Unsupported cadence phase for {action_id}: {phase!r}")
        phase_id, seconds_text = match.groups()
        seconds = float(seconds_text)
        require(math.isfinite(seconds) and seconds > 0, f"Invalid cadence duration for {action_id}")
        seconds_per_side += effective_hold if phase_id == "hold" and effective_hold is not None else seconds

    alternating = rhythm["kind"] == "rep_alternate" or rhythm.get("perSide") == "alternate"
    alternating_pair = alternating and rhythm.get("repUnit") == "left+right"
    cycle = seconds_per_side * (2 if alternating_pair else 1)
    # Rhythm.sideSeconds rounds up each SDK work phase separately.
    return math.ceil(lead + reps * cycle - 1e-9), alternating_pair


def _segments(item, actions, action_id):
    """Mirror Flare's work segments before the SDK expands unilateral work."""
    training_id = item.get("trainingDrill", action_id)
    movement = item.get("movement")
    if movement == "bothCircleDirections":
        require(not item.get("workSegments") and item.get("seconds") is None,
                f"Unsupported directional work for {action_id}")
        # The intended r2 pelvis circles are bilateral: two directional
        # segments, with no left/right side switch.
        rhythm = item.get("rhythm") or _catalog_rhythm(actions, training_id)
        return [
            {"id": direction, "reps": item.get("reps"), "rhythm": rhythm}
            for direction in ("clockwise", "counterclockwise")
        ]
    if movement == "alternatingHipSwitch":
        require(action_id == "s-9090" and not item.get("workSegments"),
                f"Unsupported hip switch for {action_id}")
        return [{
            "id": "hip-switches", "reps": item.get("reps"),
            "rhythm": {"kind": "rep_alternate", "repUnit": "left+right",
                       "phases": "go=2s; hold=1s"},
        }]
    require(movement is None, f"Unsupported movement for {action_id}: {movement}")
    if "workSegments" in item:
        parts = item["workSegments"]
        require(isinstance(parts, list) and parts and not item.get("perSide"),
                f"Unsupported segmented sides for {action_id}")
        return parts
    if item.get("seconds") is not None:
        return [{"id": "work", "seconds": item["seconds"]}]
    return [{
        "id": "work", "reps": item.get("reps"), "holdSeconds": item.get("holdSeconds"),
        "rhythm": item.get("rhythm") or _catalog_rhythm(actions, training_id),
    }]


def estimate_warmup(items, catalog):
    """Return the intended played timeline without requiring an App build.

    Each row reports work plus side changes. Item transitions and initial
    countdown are separate. This covers the r2 prescription and fails closed
    if a later recipe adds an execution mode it cannot model.
    """
    require(isinstance(items, list) and len(items) == 22, "Expected 22 r2 warm-up movements")
    actions = {action["id"]: action for action in catalog["actions"]}
    rows = []
    for item in items:
        action_id = item["drill"]
        require(action_id in actions, f"Missing r2-v22 movement {action_id}")
        require(item.get("sets") == 1 and item.get("restSeconds") == 0,
                f"Unsupported set or rest prescription for {action_id}")
        require(not any(item.get(field) is not None for field in (
            "bodyweight", "home", "bodyweightDose", "homeDose",
            "secondaryStretchDrill", "pnfSeconds", "repPositions",
        )), f"Unsupported alternate or supplementary work for {action_id}")
        work = switches = 0
        sub = []
        for part in _segments(item, actions, action_id):
            seconds = part.get("seconds")
            if seconds is None:
                seconds, alternating_pair = _counted_seconds(
                    part.get("reps"), part.get("rhythm"),
                    part.get("holdSeconds"), action_id,
                )
            else:
                require(is_int(seconds, 1) and part.get("reps") is None,
                        f"Invalid timed phase for {action_id}")
                alternating_pair = False
            switches_in_part = int(bool(item.get("perSide")) and not alternating_pair)
            work_in_part = seconds * (1 + switches_in_part)
            work += work_in_part
            switches += switches_in_part
            sub.append({"id": part["id"], "workSeconds": work_in_part,
                        "sideSwitches": switches_in_part})
        rows.append({"drill": action_id, "workSeconds": work, "sideSwitches": switches,
                     "sideSwitchSeconds": switches * SWITCH_SECONDS,
                     "totalSeconds": work + switches * SWITCH_SECONDS, "segments": sub})

    work = sum(row["workSeconds"] for row in rows)
    switches = sum(row["sideSwitches"] for row in rows)
    transitions = (len(rows) - 1) * TRANSITION_SECONDS
    plan = work + switches * SWITCH_SECONDS + transitions
    return {
        "sdkCommit": SDK_COMMIT,
        "planSeconds": plan,
        "estimatedMinutes": math.ceil(plan / 60),
        "workSeconds": work,
        "sideSwitches": switches,
        "sideSwitchSeconds": switches * SWITCH_SECONDS,
        "betweenMovementsSeconds": transitions,
        "announcedCountdownSeconds": ANNOUNCED_PREP_SECONDS,
        "fallbackCountdownSeconds": FALLBACK_PREP_SECONDS,
        "withAnnouncedCountdownSeconds": plan + ANNOUNCED_PREP_SECONDS,
        "withFallbackCountdownSeconds": plan + FALLBACK_PREP_SECONDS,
        "method": (
            "Flare warm-up schedule and SDK SessionBuilder. Each counted work phase uses "
            "ceil(lead + reps × cycle); a left+right cycle includes both sides. "
            "Each unilateral switch and movement transition is 5 s. "
            "Standing hip circles use one bilateral phase per direction. "
            "planSeconds excludes the initial countdown."
        ),
        "items": rows,
    }
