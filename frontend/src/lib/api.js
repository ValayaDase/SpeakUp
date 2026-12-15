import axios from "axios";

// Base URL for the Express backend API
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Create a shared Axios instance so every API call automatically sends cookies
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Sends HTTP-only JWT cookie automatically
  headers: {
    "Content-Type": "application/json",
  },
});

// Clean up error messages so UI components can display them easily
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const friendlyMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Something went wrong. Please try again.";

    error.userMessage = friendlyMessage;
    return Promise.reject(error);
  }
);

export default api;
