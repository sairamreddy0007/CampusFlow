CRITICAL_KEYWORDS = [
    "fire",
    "spark",
    "sparking",
    "short circuit",
    "electric shock",
    "gas leak",
    "smoke",
    "harassment",
    "ragging",
    "assault",
    "medical",
    "emergency",
    "injury",
    "unsafe",
    "collapse",
    "security breach",
]

HIGH_KEYWORDS = [
    "electricity",
    "power outage",
    "blackout",
    "no power",
    "water",
    "no water",
    "pipe burst",
    "leakage",
    "flood",
    "drainage",
    "wifi down",
    "internet down",
    "broken lock",
    "door broken",
    "urgent",
    "exam",
]

LOW_KEYWORDS = [
    "inquiry",
    "question",
    "feedback",
    "suggestion",
    "information",
    "clarification",
    "general query",
]

SLA_HOURS_BY_PRIORITY = {
    "Critical": 4,
    "High": 12,
    "Medium": 48,
    "Low": 72,
}


def evaluate_priority(category_name: str, title: str, description: str) -> dict:
    """
    Transparent, deterministic rule-based priority engine.
    Returns priority, human-readable rule explanation, and target SLA hours.
    """
    text = f"{title or ''} {description or ''}".lower()
    category = (category_name or "").strip()

    matched_critical = [kw for kw in CRITICAL_KEYWORDS if kw in text]
    if matched_critical:
        return {
            "priority": "Critical",
            "priority_reason": (
                f"Safety/emergency rule matched keyword(s): {', '.join(matched_critical[:3])}."
            ),
            "sla_hours": SLA_HOURS_BY_PRIORITY["Critical"],
        }

    matched_high = [kw for kw in HIGH_KEYWORDS if kw in text]
    if matched_high:
        return {
            "priority": "High",
            "priority_reason": (
                f"Essential utility/urgency rule matched keyword(s): {', '.join(matched_high[:3])}."
            ),
            "sla_hours": SLA_HOURS_BY_PRIORITY["High"],
        }

    matched_low = [kw for kw in LOW_KEYWORDS if kw in text]
    if matched_low or category == "General Complaints":
        reason = (
            f"General inquiry rule matched ({', '.join(matched_low[:2])})."
            if matched_low
            else "Default baseline rule for General Complaints without urgent keywords."
        )
        return {
            "priority": "Low",
            "priority_reason": reason,
            "sla_hours": SLA_HOURS_BY_PRIORITY["Low"],
        }

    return {
        "priority": "Medium",
        "priority_reason": (
            f"Standard operational rule for '{category or 'Campus Request'}' with no emergency triggers."
        ),
        "sla_hours": SLA_HOURS_BY_PRIORITY["Medium"],
    }
