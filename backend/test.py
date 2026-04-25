import requests
try:
    res = requests.post("http://127.0.0.1:5000/api/attendance", json={
        "className": "1st Year CSE",
        "date": "2026-04-06",
        "period": "1",
        "subject": "Math",
        "totalStudents": 60,
        "attendanceData": {}
    })
    print(res.status_code)
    print(res.text)
except Exception as e:
    print("Error:", e)
