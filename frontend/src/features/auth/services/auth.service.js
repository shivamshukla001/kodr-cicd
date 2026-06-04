import axios from "axios";


const API_URL = "/api/auth/";

export async function login(email, password) {
    try {
        const response = await axios.post(API_URL + "login", { email, password }, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("Network Error");
    }
}

export async function register(name, email, password) {
    try {
        const response = await axios.post(API_URL + "register", { name, email, password }, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : new Error("Network Error");
    }
}