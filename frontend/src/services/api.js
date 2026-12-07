
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/",
  timeout: 180000, // 3 minutes
});

export const checkBackendHealth = async () => {
  const response = await api.get("health/");
  return response.data;
};

export const analyzeProjectRequest = async (requestText) => {
  const response = await api.post("analyze/", {
    request_text: requestText,
  });

  return response.data;
};

export default api;
