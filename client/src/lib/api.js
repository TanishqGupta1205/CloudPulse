const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .replace(/\/$/, '')

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
    throw new Error(`Unable to reach the CloudPulse API: ${error.message}`)
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message = data && typeof data === 'object' && data.message
      ? data.message
      : `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data
}

function jsonBody(value) {
  return JSON.stringify(value)
}

function resourceApi(resource) {
  const path = `/${resource}`
  return {
    list: () => request(path),
    get: (id) => request(`${path}/${encodeURIComponent(id)}`),
    create: (value) => request(path, { method: 'POST', body: jsonBody(value) }),
    update: (id, value) => request(`${path}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: jsonBody(value),
    }),
    remove: (id) => request(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  }
}

export const incidentsApi = resourceApi('incidents')
export const servicesApi = resourceApi('services')
