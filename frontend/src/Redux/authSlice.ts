import { createSlice } from "@reduxjs/toolkit";

const savedToken = localStorage.getItem("token");
const savedUserId = localStorage.getItem("userId");
const savedName = localStorage.getItem("userName");
const savedEmail = localStorage.getItem("userEmail");

export const isTokenValid = (token: string | null): boolean => {
  if (!token) {
    return false;
  }

  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );

    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

const authSlice = createSlice({
  name: "auth",

  initialState: {
    token: savedToken,
    userId: savedUserId,
    name: savedName,
    email: savedEmail,
    isAuthenticated: isTokenValid(savedToken),
  },

  reducers: {
    setUserId: (state, action) => {
      state.userId = action.payload;
      localStorage.setItem("userId", action.payload);
    },

    loginSuccess: (state, action) => {
      state.token = action.payload.token;
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.isAuthenticated = true;
      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("userName", action.payload.name);
      localStorage.setItem("userEmail", action.payload.email);
    },

    logout: (state) => {
      state.token = null;
      state.userId = null;
      state.name = null;
      state.email = null;
      state.isAuthenticated = false;

      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
    },
  },
});

export const { setUserId, loginSuccess, logout } = authSlice.actions;

export default authSlice.reducer;
