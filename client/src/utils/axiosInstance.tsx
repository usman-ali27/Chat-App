import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // ← Yeh bohot zaroori hai
  headers: {
    "Content-Type": "application/json",
  },
});

export default axiosInstance;
