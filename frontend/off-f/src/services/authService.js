const API_URL = "/user/api/auth";
import axios from "axios";

export async function loginUser(userData) {
  const Options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(userData),
  };

  const res = await fetch(`${API_URL}/login`, Options);
  const data = await res.json();

  if (!res.ok) {
    // this will help to catch error in the userAuth Hook
    throw new Error(data.message);
  }
  return data;
}

// Get Current User.
export async function getCurrentUser() {
  const res = await fetch(`${API_URL}/me`, {
    credentials: "include",
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "User not authenticated");
  }

  return data;
}

// signupUser logic
export async function signupUser(userData) {
  const Options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(userData),
  };

  const res = await fetch(`${API_URL}/signup`, Options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message);
  }
  return data;
}

// logoutUser logic
export const logoutUser = async () => {
  const response = await axios.post(
    `${API_URL}/logout`,
    {},
    { withCredentials: true },
  );

  return response.data;
};
