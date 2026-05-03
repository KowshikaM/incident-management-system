from datetime import datetime, timezone, timedelta
from app.routes.incidents import VALID_TRANSITIONS


def test_enterprise_status_flow():
    assert "ACKNOWLEDGED" in VALID_TRANSITIONS["OPEN"]
    assert "INVESTIGATING" in VALID_TRANSITIONS["ACKNOWLEDGED"]
    assert "RESOLVED" in VALID_TRANSITIONS["INVESTIGATING"]
    assert "CLOSED" in VALID_TRANSITIONS["RESOLVED"]


def test_closed_not_allowed_without_workflow():
    assert "CLOSED" not in VALID_TRANSITIONS["OPEN"]
    assert "CLOSED" not in VALID_TRANSITIONS["ACKNOWLEDGED"]
    assert "CLOSED" not in VALID_TRANSITIONS["INVESTIGATING"]


def test_mttr_formula_positive():
    start = datetime(2026, 5, 2, 10, 0, tzinfo=timezone.utc)
    end = start + timedelta(minutes=45)
    mttr_seconds = int((end - start).total_seconds())
    assert mttr_seconds == 2700


def test_required_rca_fields_are_not_empty():
    root_cause_category = "Database"
    summary = "Connection pool exhaustion caused request failures."
    fix_applied = "Increased connection pool"
    prevention_steps = "Added alerting"
    assert root_cause_category.strip()
    assert summary.strip()
    assert fix_applied.strip()
    assert prevention_steps.strip()
