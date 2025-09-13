import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";
import { login as loginRequest } from "../utils/auth";

import "./Login.css";

function Login() {
  const { login } = useContext(AuthContext);

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginCredentials = {
      username: username,
      password: password,
    };

    try {
      const data = await loginRequest(loginCredentials);
      login(data.username, data.token);
      alert("Signup successful! Welcome to CampusOS.");
      navigate("/academic");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }

    setUsername("");
    setPassword("");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">CampusOS Login</h2>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
