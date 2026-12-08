const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const request = async (endpoint, { method = "GET", body, token, onUnauthorized } = {}) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  if (response.status === 401 && typeof onUnauthorized === "function") {
    onUnauthorized();
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const registerUser = (payload) =>
  request("/auth/register", { method: "POST", body: payload });

export const loginUser = (payload) =>
  request("/auth/login", { method: "POST", body: payload });

export const getDoctors = () => request("/doctors");

export const updateDoctor = (id, payload, token, onUnauthorized) =>
  request(`/doctors/${id}`, { method: "PATCH", body: payload, token, onUnauthorized });

export const bookAppointment = (payload, token, onUnauthorized) =>
  request("/appointments", { method: "POST", body: payload, token, onUnauthorized });

export const getMyAppointments = (token, onUnauthorized) =>
  request("/appointments/my", { token, onUnauthorized });

export const getAllAppointments = (token, onUnauthorized) =>
  request("/appointments", { token, onUnauthorized });

export const cancelAppointment = (id, token, onUnauthorized) =>
  request(`/appointments/${id}/cancel`, { method: "PATCH", token, onUnauthorized });

export const updateAppointmentStatus = (id, status, token, onUnauthorized) =>
  request(`/appointments/${id}/status`, {
    method: "PATCH",
    body: { status },
    token,
    onUnauthorized
  });
