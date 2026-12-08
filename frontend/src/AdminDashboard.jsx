import { useEffect, useRef, useState } from 'react'
import './App.css'
import { apiFetch } from './api'

// Admin view: pick a faculty member and see the courses they teach
function AdminDashboard() {
  const [facultyList, setFacultyList] = useState([])
  const [selectedFacultyId, setSelectedFacultyId] = useState('')
  const [courses, setCourses] = useState([])

  const [facultyLoading, setFacultyLoading] = useState(true)
  const [courseLoading, setCourseLoading] = useState(false)
  const [error, setError] = useState('')

  // Faculty ID of the latest request, so a slow response for a previously
  // selected faculty member does not overwrite the current one
  const latestFacultyId = useRef('')

  // Fetch all faculty members for the dropdown
  useEffect(() => {
    apiFetch('/api/admin/faculty')
      .then(setFacultyList)
      .catch(error => setError(error.message))
      .finally(() => setFacultyLoading(false))
  }, [])

  // Fetch the selected faculty member's courses
  const handleFacultyChange = event => {
    const facultyId = event.target.value

    latestFacultyId.current = facultyId
    setSelectedFacultyId(facultyId)
    setCourses([])
    setError('')
    setCourseLoading(Boolean(facultyId))

    if (!facultyId) return

    const isLatest = () => latestFacultyId.current === facultyId

    apiFetch(`/api/admin/faculty/${facultyId}/courses`)
      .then(data => {
        if (isLatest()) setCourses(data)
      })
      .catch(error => {
        if (isLatest()) setError(error.message)
      })
      .finally(() => {
        if (isLatest()) setCourseLoading(false)
      })
  }

  const selectedFaculty = facultyList.find(
    faculty => String(faculty.facultyId) === selectedFacultyId
  )

  const facultyName = faculty => `${faculty.firstName} ${faculty.lastName}`

  return (
    <>
      <h2>Admin Dashboard</h2>

      <p className="subtitle">
        Select a faculty member to see the courses they teach.
      </p>

      <section className="course-section">
        <label htmlFor="faculty">Select a faculty member</label>

        {facultyLoading ? (
          <p>Loading faculty...</p>
        ) : facultyList.length === 0 && !error ? (
          <p>No faculty members found.</p>
        ) : (
          <select
            id="faculty"
            value={selectedFacultyId}
            onChange={handleFacultyChange}
          >
            <option value="">Choose a faculty member</option>

            {facultyList.map(faculty => (
              <option key={faculty.facultyId} value={faculty.facultyId}>
                {facultyName(faculty)}
                {faculty.title ? ` (${faculty.title})` : ''}
              </option>
            ))}
          </select>
        )}
      </section>

      {error && <p className="error">{error}</p>}

      {selectedFaculty && !error && (
        <section className="students-section">
          <h3>Courses taught by {facultyName(selectedFaculty)}</h3>

          <p className="faculty-meta">
            {selectedFaculty.title && <span>{selectedFaculty.title} · </span>}
            {selectedFaculty.email}
          </p>

          {courseLoading ? (
            <p>Loading courses...</p>
          ) : courses.length === 0 ? (
            <p>This faculty member is not assigned to any courses.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Course Code</th>
                    <th>Course Name</th>
                    <th>Term</th>
                    <th>Year</th>
                    <th>Credits</th>
                    <th>Capacity</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map(course => (
                    <tr key={course.courseId}>
                      <td>{course.courseCode}</td>
                      <td>{course.name}</td>
                      <td>{course.term ?? '-'}</td>
                      <td>{course.year ?? '-'}</td>
                      <td>{course.credits ?? '-'}</td>
                      <td>{course.capacity ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  )
}

export default AdminDashboard
