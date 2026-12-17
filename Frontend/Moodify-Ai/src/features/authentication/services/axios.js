import axios from "axios";

const api = axios.create({
  baseURL: "https://moodify-backend-wk77.onrender.com/api",
  withCredentials: true,
});

export default api;