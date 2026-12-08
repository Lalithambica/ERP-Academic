// Shared helpers for calling the Spring Boot backend

export const API_URL = 'http://localhost:8080'

// Error that remembers the HTTP status (0 = server not reachable)
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function defaultMessage(status) {
  if (status === 401) return 'Please log in to continue.'
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested resource was not found.'
  if (status >= 500) return 'Something went wrong on the server. Please try again.'
  return 'Request failed. Please try again.'
}

// fetch() wrapper: sends the session cookie, and turns error responses into
// an ApiError carrying the backend's message (from ApiErrorResponse)
export async function apiFetch(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      credentials: 'include',
      ...options,
    })
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the server. Please make sure the backend is running.'
    )
  }

  if (!response.ok) {
    let message = defaultMessage(response.status)

    try {
      const body = await response.json()
      if (body?.message) message = body.message
    } catch {
      // Error body was not JSON; keep the default message
    }

    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return null

  return response.json()
}

// Fetch a fresh CSRF token (needed for PUT / POST requests)
function getCsrfToken() {
  return apiFetch('/api/csrf')
}

export async function apiPut(path, body) {
  const csrf = await getCsrfToken()

  return apiFetch(path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      [csrf.headerName]: csrf.token,
    },
    body: JSON.stringify(body),
  })
}

// Spring Security logs out on POST /logout with a CSRF token. Submitting a
// real form lets the browser follow the redirect back to the login page.
export async function logout() {
  try {
    const csrf = await getCsrfToken()

    const form = document.createElement('form')
    form.method = 'POST'
    form.action = `${API_URL}/logout`

    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = csrf.parameterName
    input.value = csrf.token

    form.appendChild(input)
    document.body.appendChild(form)
    form.submit()
  } catch {
    // Session already expired: just go back to the login page
    window.location.href = '/'
  }
}
