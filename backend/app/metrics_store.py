import time
import threading

_signal_count = 0
_last_count = 0
_last_ts = time.time()
_lock = threading.Lock()


def increment_signals():
    global _signal_count
    with _lock:
        _signal_count += 1


def get_metrics():
    with _lock:
        return {"total_signals_received": _signal_count}


def start_metrics_logger():
    def log_loop():
        global _last_count, _last_ts
        while True:
            time.sleep(5)
            with _lock:
                now = time.time()
                delta_count = _signal_count - _last_count
                delta_time = max(now - _last_ts, 1)
                rate = delta_count / delta_time
                print(f"[METRICS] Signals in last 5 sec: {delta_count}, Signals/sec: {rate:.2f}")
                _last_count = _signal_count
                _last_ts = now
    thread = threading.Thread(target=log_loop, daemon=True)
    thread.start()
