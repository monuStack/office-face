// hooks/useAuth.js
import { useState } from "react";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";
import { loginUser, signupUser,logoutUser } from "../services/authService";

export default function userAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user, setUser } = useContext(AuthContext);

  // login user hook
  async function login(formData) {
    try {
      setLoading(true);
      setError("");
      const data = await loginUser(formData);

      setUser(data.user);

      return data; // Here we call authservice
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }


 // Signup user hook
  async function signup(formData) {
    try {
      setLoading(true);
      setError("");

      const data = await signupUser(formData);

      setUser(data.user);

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }


 // Logout user hook
  async function logout() {
    try {
      setLoading(true);
      setError("");

      await logoutUser();

      setUser(null);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { signup, login,logout, loading, error, user };
}
