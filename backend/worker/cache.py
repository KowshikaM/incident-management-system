from app.cache import clear_dashboard_cache


def refresh_dashboard_cache():
    # Cache is rebuilt lazily by GET /incidents.
    clear_dashboard_cache()
