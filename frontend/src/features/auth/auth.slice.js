import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        isAuthenticated: false,
        user: null,
        accessToken: null,
        error: null,
        isLoading: false,
    },
    reducers: {
        setAuthState: (state, action) => {
            state.isAuthenticated = action.payload.isAuthenticated;
            state.user = action.payload.user;
            state.accessToken = action.payload.accessToken;
        },
        setAccessToken: (state, action) => {
            state.accessToken = action.payload;
        },
        setAuthError: (state, action) => {
            state.error = action.payload;
        },
        setAuthLoading: (state, action) => {
            state.isLoading = action.payload;
        },
    },
});

export const { setAuthState, setAccessToken, setAuthError, setAuthLoading } = authSlice.actions;
export default authSlice.reducer;