from flask import Blueprint, render_template
from flask_login import login_required, current_user
from models import Enrollment, Progress, Course

bp = Blueprint('dashboard', __name__)

@bp.route('/')
@login_required
def index():
    if current_user.role == 'student':
        enrollments = Enrollment.query.filter_by(student_id=current_user.id).all()
        courses = [enrollment.course for enrollment in enrollments]
        progress_data = []
        for course in courses:
            progress = Progress.query.filter_by(student_id=current_user.id, course_id=course.id).first()
            if progress:
                progress_data.append({
                    'course': course,
                    'completion': progress.completion_percentage,
                    'grade': progress.grade
                })
            else:
                progress_data.append({
                    'course': course,
                    'completion': 0.0,
                    'grade': None
                })
        return render_template('dashboard.html', progress_data=progress_data)
    else:  # instructor
        courses = Course.query.filter_by(instructor_id=current_user.id).all()
        return render_template('instructor_dashboard.html', courses=courses)
