import requests
import time

BASE_URL = "http://localhost:8000/api"

print("--- Testing Ottran AI Backend APIs ---")

# 1. Test Alerts Creation
print("\n1. Creating a new Alert...")
alert_payload = {
    "camera_id": 1,
    "alert_type": "High Crowd Density",
    "severity": "HIGH",
    "description": "Crowd exceeded threshold in Zone A"
}
resp = requests.post(f"{BASE_URL}/alerts/", json=alert_payload)
if resp.status_code == 201:
    alert_id = resp.json()['id']
    print(f"SUCCESS: Alert created with ID {alert_id}")
else:
    print(f"FAILED: {resp.status_code} - {resp.text}")

# 2. Test Get Alerts
print("\n2. Fetching Alerts...")
resp = requests.get(f"{BASE_URL}/alerts/")
if resp.status_code == 200:
    alerts = resp.json()
    print(f"SUCCESS: Found {len(alerts)} alerts.")
else:
    print(f"FAILED: {resp.status_code} - {resp.text}")

# 3. Test Update Alert Status
print("\n3. Updating Alert Status...")
resp = requests.put(f"{BASE_URL}/alerts/{alert_id}/status", json={"status": "ACKNOWLEDGED"})
if resp.status_code == 200:
    print(f"SUCCESS: Alert {alert_id} status updated to {resp.json()['status']}")
else:
    print(f"FAILED: {resp.status_code} - {resp.text}")

# 4. Test Reports Summary
print("\n4. Fetching Reports Summary...")
resp = requests.get(f"{BASE_URL}/reports/summary")
if resp.status_code == 200:
    print(f"SUCCESS: Summary data -> {resp.json()}")
else:
    print(f"FAILED: {resp.status_code} - {resp.text}")

# 5. Test CSV Download
print("\n5. Downloading Alerts CSV...")
resp = requests.get(f"{BASE_URL}/reports/alerts/csv")
if resp.status_code == 200:
    csv_data = resp.text
    print(f"SUCCESS: CSV Data received ({len(csv_data)} bytes). First line: {csv_data.splitlines()[0] if csv_data else 'EMPTY'}")
else:
    print(f"FAILED: {resp.status_code} - {resp.text}")

print("\n--- All tests completed! ---")
