import React from "react";
import { useState } from "react";
import axios from "axios";

import "./Signup.css";

function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [mobNo, setMobNo] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const signupCredentials = {
      email: email,
      mobNo: mobNo,
      username: username,
      password: password,
    };

    axios
      .post("http://localhost:8080/signup", signupCredentials)
      .then((response) => {
        console.log(response);
      });

    setUsername("");
    setPassword("");
    setEmail("");
    setMobNo("");
  };

  return (
    <div className="signup-container">
      <div className="signup-form">
        <h2>CampusOS Signup</h2>
        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
            }}
            placeholder="Enter your email"
            required
          />

          <label>Mobile Number</label>
          <input
            type="tel"
            pattern="[0-9]{10}"
            minLength="10"
            maxLength="10"
            value={mobNo}
            onChange={(e) => {
              setMobNo(e.target.value);
            }}
            placeholder="Enter your mobile number"
            required
          />

          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
            }}
            placeholder="Enter your username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            placeholder="Enter your mobile number"
            required
          />

          <button type="submit">Signup</button>
        </form>
      </div>
    </div>
  );
}

export default Signup;
