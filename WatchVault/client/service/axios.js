import axios from 'axios'
const api= axios.create({
    baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api`,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true,
})
api.interceptors.request.use((config) => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    } else {
        delete config.headers.Authorization;
    }
    return config;
});
export default api