from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage for simplicity
attendances = []

@app.route('/api/attendance', methods=['GET', 'POST'])
def handle_attendance():
    if request.method == 'POST':
        data = request.json
        attendances.append(data)
        return jsonify({"message": "Attendance created successfully", "data": data}), 201
    
    return jsonify({"attendances": attendances}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)
