import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye } from 'lucide-react'
import "./Auth.css";


const Login = () => {

  const [formData, setFormData] = useState({
    email: "aditya@gmail.com",
    password: "Aditya@12",
  });

  const [serverError, setServerError] = useState("");
  const [pass, setPass] = useState('password')
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (serverError) setServerError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`/user/login`, {
        method: "POST",
        body: JSON.stringify(formData),
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await response.json();

      if (data.error) {
        setServerError(data.error);
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Error:", error);
      setServerError("Something went wrong. Please try again.");
    }
  };

  const hasError = Boolean(serverError);

  return (
    <div className="container">
      <h2 className="heading">Login</h2>
      <form className="form" onSubmit={handleSubmit}>
        {/* Email */}
        <div className="form-group">
          <label htmlFor="email" className="label">Email</label>
          <input
            className={`input ${hasError ? "input-error" : ""}`}
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete='email'
          />
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="password" className="label">Password</label>
          <input
            className={`input ${hasError ? "input-error" : ""}`}
            type={pass}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />
          <Eye className="eye" onClick={() => setPass((prev) => prev ? '' : 'password')} width={20} height={20} />
          {serverError && <span className="error-msg">{serverError}</span>}
        </div>

        <button type="submit" className="submit-button">Login</button>
      </form>

      <p className="link-text">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;