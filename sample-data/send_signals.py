import json
import time
import urllib.request

API_URL = "http://localhost:8000/signals"

with open("sample-data/signals.json", "r", encoding="utf-8") as file:
    signals = json.load(file)

# Send repeated cache signals to demonstrate debouncing.
expanded_signals = []
for signal in signals:
    expanded_signals.append(signal)

for _ in range(90):
    expanded_signals.append({
        "component_id": "CACHE_CLUSTER_01",
        "component_type": "CACHE",
        "message": "Cache node not responding",
        "metadata": {"test": "debounce-demo"}
    })

for index, signal in enumerate(expanded_signals, start=1):
    data = json.dumps(signal).encode("utf-8")
    request = urllib.request.Request(
        API_URL,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            print(index, response.status, response.read().decode("utf-8"))
    except Exception as error:
        print(index, "ERROR", error)
    time.sleep(0.1)
