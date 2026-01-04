from flask import Blueprint, render_template, request, redirect, url_for, flash
from flask_login import login_required, current_user
from models import db, ForumPost, Course, Enrollment

bp = Blueprint('forum', __name__, url_prefix='/forum')

@bp.route('/<int:course_id>')
@login_required
def course_forum(course_id):
    course = Course.query.get_or_404(course_id)
    # Check if user is enrolled or instructor
    if current_user.role == 'student':
        enrollment = Enrollment.query.filter_by(student_id=current_user.id, course_id=course_id).first()
        if not enrollment:
            flash('You are not enrolled in this course')
            return redirect(url_for('dashboard.index'))
    elif current_user.id != course.instructor_id:
        flash('Access denied')
        return redirect(url_for('dashboard.index'))
    
    posts = ForumPost.query.filter_by(course_id=course_id).order_by(ForumPost.timestamp.desc()).all()
    return render_template('forum.html', course=course, posts=posts)

@bp.route('/<int:course_id>/post', methods=['POST'])
@login_required
def post_message(course_id):
    course = Course.query.get_or_404(course_id)
    # Check permissions
    if current_user.role == 'student':
        enrollment = Enrollment.query.filter_by(student_id=current_user.id, course_id=course_id).first()
        if not enrollment:
            flash('You are not enrolled in this course')
            return redirect(url_for('forum.course_forum', course_id=course_id))
    elif current_user.id != course.instructor_id:
        flash('Access denied')
        return redirect(url_for('forum.course_forum', course_id=course_id))
    
    content = request.form['content']
    post = ForumPost(course_id=course_id, user_id=current_user.id, content=content)
    db.session.add(post)
    db.session.commit()
    return redirect(url_for('forum.course_forum', course_id=course_id))
