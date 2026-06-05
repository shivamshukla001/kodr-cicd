import axios from "axios";
import { store } from "../../../app/app.store";
import { setAccessToken } from "../auth.slice";


const api = axios.create({
    baseURL: "/api/auth",
    withCredentials: true,
});


// REQUEST interceptor — attach access token to headers
api.interceptors.request.use((config) => {
    const state = store.getState();
    const token = state.auth.accessToken;

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
})

// RESPONSE interceptor — silent refresh on 401
api.interceptors.response.use(
    (response) => response, // pass through success
    async (error) => {
        const original = error.config;

        // If 401 and we haven't retried yet
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            try {
                // Get a new access token silently
                const { data } = await api.post('/refresh');

                // Update the global token reference
                store.dispatch(setAccessToken(data.accessToken));

                // Retry the original request with new token
                original.headers.Authorization = `Bearer ${data.accessToken}`;
                return api(original);
            } catch {
                // Refresh failed — session truly expired, redirect to login
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export async function login(email, password) {
    try {
        const response = await api.post("/login", { email, password });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("Network Error");
    }
}

export async function register({ name, email, password }) {
    try {
        const response = await api.post("/register", { name, email, password });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("Network Error");
    }
}

export async function getUser() {

    const response = await api.get("/user", );

    return response.data;
}