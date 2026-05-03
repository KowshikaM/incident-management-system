def get_severity(component_type: str) -> str:
    normalized = (component_type or "").upper()
    if normalized == "RDBMS":
        return "P0"
    if normalized in ["API", "MCP", "NOSQL"]:
        return "P1"
    if normalized in ["CACHE", "QUEUE"]:
        return "P2"
    return "P3"


def get_alert_type(severity: str) -> str:
    mapping = {
        "P0": "CRITICAL",
        "P1": "ALERT",
        "P2": "WARN",
        "P3": "INFO",
    }
    return mapping.get(severity, "INFO")
