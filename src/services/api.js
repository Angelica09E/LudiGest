const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

async function request(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
    })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que `npm run dev:api` este activo.')
  }

  if (response.status === 204) {
    return null
  }

  const raw = await response.text()
  let data = null

  if (raw) {
    try {
      data = JSON.parse(raw)
    } catch {
      if (!response.ok) {
        throw new Error('El servidor respondio con un formato inesperado.')
      }
    }
  }

  if (!response.ok) {
    throw new Error(data?.message ?? 'No se pudo completar la solicitud')
  }

  return data
}

export const api = {
  bootstrap: () => request('/bootstrap'),
  login: (credentials) =>
    request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  createStudent: (payload) =>
    request('/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStudent: (studentId, payload) =>
    request(`/students/${studentId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteStudent: (studentId) =>
    request(`/students/${studentId}`, {
      method: 'DELETE',
    }),
  createGame: (payload) =>
    request('/games', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNextGameCode: () => request('/games/next-code'),
  updateGame: (gameId, payload) =>
    request(`/games/${gameId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteGame: (gameId) =>
    request(`/games/${gameId}`, {
      method: 'DELETE',
    }),
  createLoan: (payload) =>
    request('/loans', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getNextLoanFolio: () => request('/loans/next-folio'),
  returnLoan: (loanId) =>
    request(`/loans/${loanId}/return`, {
      method: 'PUT',
    }),
  deleteLoan: (loanId) =>
    request(`/loans/${loanId}`, {
      method: 'DELETE',
    }),
}
