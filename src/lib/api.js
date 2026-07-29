const API_BASE = import.meta.env.VITE_API_BASE || '';

export async function apiFetch(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const error = new Error(data.message || 'حدث خطأ أثناء الاتصال بالخادم.');
    error.status = response.status;
    throw error;
  }

  return data;
}

