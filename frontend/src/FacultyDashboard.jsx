
import { useEffect, useRef, useState } from 'react'
import './App.css'
import { apiFetch, apiPut } from './api'

// Faculty view: pick a course, see enrolled students, assign grades
function FacultyDashboard() {
  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [students, setStudents] = useState([])
  const [grades, setGrades] = useState([])

  const [selectedStudentIds, setSelectedStudentIds] = useState([])
  const [selectedGradeId, setSelectedGradeId] = useState('')
  const [comments, setComments] = useState('')

  const [studentDropdownOpen, setStudentDropdownOpen] = useState(false)

  const [courseLoading, setCourseLoading] = useState(true)
  const [studentLoading, setStudentLoading] = useState(false)
  const [gradeLoading, setGradeLoading] = useState(true)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Messages are shown near the top; scroll to them so an error or success
  // after clicking "Save Grades" (bottom of the page) is actually seen
  const messageRef = useRef(null)

  useEffect(() => {
    if (error || success) {
      messageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [error, success])

  // Fetch faculty courses
  useEffect(() => {
    apiFetch('/api/faculty/courses')
      .then(setCourses)
      .catch(error => setError(error.message))
      .finally(() => setCourseLoading(false))
  }, [])

  // Fetch available grades
  useEffect(() => {
    apiFetch('/api/grades')
      .then(setGrades)
      .catch(error => setError(error.message))
      .finally(() => setGradeLoading(false))
  }, [])

  // Fetch students whenever course changes
  useEffect(() => {
    if (!selectedCourse) {
      setStudents([])
      return
    }

    setStudentLoading(true)
    setError('')
    setSuccess('')
    setSelectedStudentIds([])
    setSelectedGradeId('')
    setComments('')
    setStudentDropdownOpen(false)

    apiFetch(`/api/faculty/courses/${selectedCourse}/students`)
      .then(setStudents)
      .catch(error => setError(error.message))
      .finally(() => setStudentLoading(false))
  }, [selectedCourse])

  // Add or remove a student from the selection
  const handleStudentSelection = studentId => {
    setSelectedStudentIds(currentIds =>
      currentIds.includes(studentId)
        ? currentIds.filter(id => id !== studentId)
        : [...currentIds, studentId]
    )
  }

  // Get selected student details
  const selectedStudents = students.filter(student =>
    selectedStudentIds.includes(student.studentId)
  )

  // Save grades
  const handleSaveGrades = async event => {
    event.preventDefault()

    if (selectedStudentIds.length === 0) {
      setError('Please select at least one student')
      return
    }

    if (!selectedGradeId) {
      setError('Please select a grade')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const isBulk = selectedStudentIds.length > 1

      const url = isBulk
        ? `/api/faculty/courses/${selectedCourse}/grades`
        : `/api/faculty/courses/${selectedCourse}/students/${selectedStudentIds[0]}/grade`

      const body = isBulk
        ? {
            studentIds: selectedStudentIds,
            gradeId: Number(selectedGradeId),
            comments,
          }
        : {
            gradeId: Number(selectedGradeId),
            comments,
          }
      // apiPut fetches a CSRF token, then sends the request
      await apiPut(url, body)

      setSuccess(
        isBulk
          ? 'Grades assigned successfully to all selected students!'
          : 'Grade assigned successfully!'
      )

      // Refresh the student list
      setStudents(
        await apiFetch(`/api/faculty/courses/${selectedCourse}/students`)
      )

      setSelectedStudentIds([])
      setSelectedGradeId('')
      setComments('')
      setStudentDropdownOpen(false)

    } catch (error) {
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
        <h2>Faculty Dashboard</h2>

        <p className="subtitle">
          Manage your courses and student grades.
        </p>

        <section className="course-section">
          <label htmlFor="course">Select a course</label>

          {courseLoading ? (
            <p>Loading courses...</p>
          ) : (
            <select
              id="course"
              value={selectedCourse}
              onChange={event => setSelectedCourse(event.target.value)}
            >
              <option value="">Choose a course</option>

              {courses.map(course => (
                <option key={course.courseId} value={course.courseId}>
                  {course.courseCode} - {course.name}
                </option>
              ))}
            </select>
          )}
        </section>

        <div ref={messageRef}>
          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
        </div>

        {selectedCourse && (
          <>
            <section className="students-section">
              <h3>Enrolled Students</h3>

              {studentLoading ? (
                <p>Loading students...</p>
              ) : students.length === 0 ? (
                <p>No students enrolled in this course.</p>
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Roll Number</th>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Grade Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map(student => (
                        <tr key={student.studentId}>
                          <td>{student.rollNumber}</td>
                          <td>
                            {student.firstName} {student.lastName}
                          </td>
                          <td>{student.email}</td>
                          <td>
                            {student.gradeId
                              ? student.letterGrade
                              : 'Not graded'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="grade-section">
              <h3>Assign Grades</h3>

              <form onSubmit={handleSaveGrades}>
                <label>Select Students</label>

                <div className="student-dropdown">
                  <button
                    type="button"
                    className="student-dropdown-button"
                    onClick={() =>
                      setStudentDropdownOpen(!studentDropdownOpen)
                    }
                    disabled={studentLoading || students.length === 0}
                  >
                    <span>
                      {selectedStudentIds.length === 0
                        ? 'Choose students'
                        : `${selectedStudentIds.length} student(s) selected`}
                    </span>

                    <span className="dropdown-arrow">
                      {studentDropdownOpen ? '▲' : '▼'}
                    </span>
                  </button>

                  {studentDropdownOpen && (
                    <div className="student-dropdown-options">
                      {students.map(student => (
                        <label
                          key={student.studentId}
                          className="student-option"
                        >
                          <input
                            type="checkbox"
                            checked={selectedStudentIds.includes(
                              student.studentId
                            )}
                            onChange={() =>
                              handleStudentSelection(student.studentId)
                            }
                          />

                          <span>
                            {student.rollNumber} - {student.firstName}{' '}
                            {student.lastName}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {selectedStudents.length > 0 && (
                  <div className="selected-students">
                    <strong>Selected:</strong>

                    {selectedStudents.map(student => (
                      <span key={student.studentId} className="selected-tag">
                        {student.rollNumber}
                      </span>
                    ))}
                  </div>
                )}

                <label htmlFor="grade">Select Grade</label>

                <select
                  id="grade"
                  value={selectedGradeId}
                  onChange={event => setSelectedGradeId(event.target.value)}
                  disabled={gradeLoading}
                >
                  <option value="">Choose a grade</option>

                  {grades.map(grade => (
                    <option key={grade.gradeId} value={grade.gradeId}>
                      {grade.letterGrade} ({grade.gradePoints} points)
                    </option>
                  ))}
                </select>

                <label htmlFor="comments">Comments</label>

                <textarea
                  id="comments"
                  value={comments}
                  onChange={event => setComments(event.target.value)}
                  placeholder="Enter comments for the selected students"
                  rows="3"
                  maxLength={1000}
                />

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Grades'}
                </button>
              </form>
            </section>
          </>
        )}
    </>
  )
}

export default FacultyDashboard
