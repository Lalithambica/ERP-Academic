
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8080'
function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) {
    return parts.pop().split(';').shift()
  }
  return null
}

function getCsrfToken() {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

function checkResponse(response, fallbackMessage) {
  if (response.status === 403) {
    throw new Error(
      'Unauthorized Access: You do not have permission to access the faculty portal.'
    )
  }

  if (response.status === 401) {
    throw new Error('Please log in to continue.')
  }

  if (!response.ok) {
    throw new Error(fallbackMessage)
  }

  return response
}

function App() {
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

  // Fetch faculty courses
  useEffect(() => {
    fetch(`${API_URL}/api/faculty/courses`, {
      credentials: 'include',
    })
      .then(response => checkResponse(response, 'Unable to load courses'))
      .then(response=>response.json())
      .then(setCourses)
      .catch(error => setError(error.message))
      .finally(() => setCourseLoading(false))
  }, [])

  // Fetch available grades
  useEffect(() => {
    fetch(`${API_URL}/api/grades`, {
      credentials: 'include',
    })
      .then(response => checkResponse(response, 'Unable to load grades'))
      .then(response => response.json())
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

    fetch(
      `${API_URL}/api/faculty/courses/${selectedCourse}/students`,
      { credentials: 'include' }
    )
      .then(response => {
        if (!response.ok) throw new Error('Unable to load students')
        return response.json()
      })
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
        ? `${API_URL}/api/faculty/courses/${selectedCourse}/grades`
        : `${API_URL}/api/faculty/courses/${selectedCourse}/students/${selectedStudentIds[0]}/grade`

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
      // First, fetch a fresh CSRF token from the backend
      const csrfResponse = await fetch(`${API_URL}/api/csrf`, {
        credentials: 'include',
      })

      if (!csrfResponse.ok) {
        throw new Error('Unable to obtain security token. Please refresh and try again.')
      }

      const csrfData = await csrfResponse.json()

      // Now submit the grade with the CSRF token
      const response = await fetch(url, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          [csrfData.headerName]: csrfData.token,
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        throw new Error('Unable to save grades')
      }

      setSuccess(
        isBulk
          ? 'Grades assigned successfully to all selected students!'
          : 'Grade assigned successfully!'
      )

      // Refresh the student list
      const refreshResponse = await fetch(
        `${API_URL}/api/faculty/courses/${selectedCourse}/students`,
        { credentials: 'include' }
      )

      if (refreshResponse.ok) {
        setStudents(await refreshResponse.json())
      }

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
    <div className="app">
      <header className="header">
        <h1>Academic ERP</h1>
        <a href={`${API_URL}/logout`}>Logout</a>
      </header>

      <main className="dashboard">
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

        {error && (
          <div className="unauthorized-message">
            <h2>🚫 Unauthorized Access</h2>
            <p>{error}</p>
            <p>Please sign in using an authorized faculty account.</p>
          </div>
        )}
        {success && <p className="success">{success}</p>}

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
                />

                <button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Grades'}
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
