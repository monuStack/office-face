import LoginOption from "./LoginOption";
import styles from "./signup.module.css";
import { Link } from "react-router-dom";
import userAuth from "../../hooks/userAuth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Signup() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const { signup, loading, error } = userAuth();

  function handleChange(e) {
    setFormData({
      // we are creating 'formData' object copy using spread operator and new property.
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // data forword to api function
  async function handleSubmit(e) {
    e.preventDefault();
    let user = await signup(formData);
    if (user) {
      navigate("/desboard");
    }
  }

  return (
    <div className={styles.mainContainer}>
      <div className={styles.itemsContainer}>
        <div className={styles.headingContainer}>
          <h1>Sign up for free</h1>
          <p>No credit card required</p>
        </div>
        <div className={styles.fromContainer}>
          <form method="get" className={styles.from} onSubmit={handleSubmit}>
            <label htmlFor="email">Username </label>
            <input
              type="text"
              placeholder="Username"
              id="username"
              name="username"
              onChange={handleChange}
            />
            <label htmlFor="email">Email </label>
            <input
              type="email"
              placeholder="Email address"
              id="email"
              name="enmail"
              onChange={handleChange}
            />
            <label htmlFor="email">Password </label>
            <input
              type="password"
              placeholder="Password"
              id="password"
              name="password"
              onChange={handleChange}
            />
            <button>Continue</button>
          </form>
        </div>
        <p>or sign up with</p>
        <LoginOption />
        <div>
          <h4>
            Already have an account? <Link to="/login">Log In</Link>
          </h4>
        </div>
      </div>
    </div>
  );
}
