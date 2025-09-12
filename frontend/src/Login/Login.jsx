import { useState } from "react";
import axios from "axios";

import "./Login.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const loginCredentials = {
      username: username,
      password: password,
    };

    axios
      .post("http://localhost:8080/login", loginCredentials)
      .then((response) => {
        console.log(response);
      });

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
