import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8700/api",  // change to your backend live URL later
});

// attach token automatically if stored
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  // let replace this ="if (token) config.headers["x-auth-token"] = token;"" to ....
  //needs to update according to backend auth middleware
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
},
   (error) => Promise.reject(error)
);
// optional: handle expired/invalid tokens centrally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login"; // brute‑force redirect to login
    }
    return Promise.reject(error);
  }
);

export default api;
