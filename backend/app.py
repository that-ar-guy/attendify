import uuid
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
# Enable CORS for all routes and origins
CORS(app)

# Database Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'attendify.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Data Models
class TeacherConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    classes = db.Column(db.JSON, default=list)
    subjects = db.Column(db.JSON, default=list)

class Attendance(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    className = db.Column(db.String(100), nullable=False)
    date = db.Column(db.String(20), nullable=False)
    period = db.Column(db.String(50), nullable=False)
    subject = db.Column(db.String(100), nullable=False)
    totalStudents = db.Column(db.Integer, nullable=False)
    attendanceData = db.Column(db.JSON, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "className": self.className,
            "date": self.date,
            "period": self.period,
            "subject": self.subject,
            "totalStudents": self.totalStudents,
            "attendanceData": self.attendanceData
        }

# Create Database tables automatically
with app.app_context():
    db.create_all()

@app.route('/api/config', methods=['GET', 'POST'])
def handle_config():
    config = TeacherConfig.query.first()
    if request.method == 'POST':
        data = request.json or {}
        if not config:
            config = TeacherConfig(classes=data.get('classes', []), subjects=data.get('subjects', []))
            db.session.add(config)
        else:
            config.classes = data.get('classes', [])
            config.subjects = data.get('subjects', [])
        
        try:
            db.session.commit()
            return jsonify({"message": "Config saved successfully", "data": {"classes": config.classes, "subjects": config.subjects}}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500
    
    if config:
        return jsonify({"classes": config.classes, "subjects": config.subjects}), 200
    return jsonify({"classes": [], "subjects": []}), 200

@app.route('/api/attendance', methods=['GET', 'POST'])
def handle_attendance():
    if request.method == 'POST':
        data = request.json
        if not data:
            return jsonify({"message": "No data provided"}), 400
            
        try:
            new_record = Attendance(
                id=data.get('id', str(uuid.uuid4())),
                className=data.get('className'),
                date=data.get('date'),
                period=data.get('period'),
                subject=data.get('subject'),
                totalStudents=int(data.get('totalStudents', 60)),
                attendanceData=data.get('attendanceData', {})
            )
            db.session.add(new_record)
            db.session.commit()
            return jsonify({"message": "Attendance created successfully", "data": new_record.to_dict()}), 201
        except Exception as e:
            db.session.rollback()
            return jsonify({"message": "Error saving attendance", "error": str(e)}), 500
    
    # GET
    records = Attendance.query.all()
    return jsonify({"attendances": [r.to_dict() for r in records]}), 200

@app.route('/api/attendance/<attendance_id>', methods=['PUT', 'DELETE'])
def update_attendance(attendance_id):
    # In Flask-SQLAlchemy 3.0+, use db.session.get()
    record = db.session.get(Attendance, attendance_id)
    if not record:
        return jsonify({"message": "Attendance not found"}), 404

    if request.method == 'PUT':
        data = request.json or {}
        record.className = data.get('className', record.className)
        record.date = data.get('date', record.date)
        record.period = data.get('period', record.period)
        record.subject = data.get('subject', record.subject)
        if 'totalStudents' in data:
            record.totalStudents = int(data.get('totalStudents'))
        record.attendanceData = data.get('attendanceData', record.attendanceData)
        
        try:
            db.session.commit()
            return jsonify({"message": "Attendance updated successfully", "data": record.to_dict()}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500
        
    elif request.method == 'DELETE':
        try:
            db.session.delete(record)
            db.session.commit()
            return jsonify({"message": "Attendance deleted successfully"}), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
