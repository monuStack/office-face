import LoginOption from "./LoginOption";
import styles from "./signup.module.css";
import userAuth from "../../hooks/userAuth";
import Navbar from "../navbar/Navbar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const { login, loading, error } = userAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    setFormData({
      // we are creating 'formData' object copy using spread operator and new property.
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    let user = await login(formData);
    if (user) {
      navigate("/desboard");
    }
  }

  return (
    <div className={styles.mainContainer}>
      {/* <Navbar/> */}
      <div className={styles.itemsContainer}>
        <div className={styles.headingContainer}>
          <h1>Log in</h1>
        </div>
        <div className={styles.fromContainer}>
          <p>{error}</p>
          <form className={styles.from} onSubmit={handleSubmit}>
            <label htmlFor="email">Enter your email address</label>
            <input
              type="text"
              placeholder="Enter email, Zoom Mail or Phone"
              id="email"
              name="username"
              onChange={handleChange}
              value={formData.username}
              required
            />
            <input
              type="password"
              placeholder="Enter Password"
              id="password"
              name="password"
              onChange={handleChange}
              value={formData.password}
              required
            />
            <button>Login</button>
          </form>
        </div>
        <p>or sign in with</p>
        <LoginOption />
        <h4>
          <a href="">Forgot password?</a>
        </h4>
        <div>
          <a href="">Help</a>
          <a href="">Terms</a>
          <a href="">Privacy</a>
        </div>
      </div>
    </div>
  );
}
