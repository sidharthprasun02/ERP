import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [auth, setAuth] = useState({
    token: localStorage.getItem("token") || null,
    username: localStorage.getItem("username") || null,
  });

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setAuth({ username: null, token: null });
    navigate("/login");
  };

  useEffect(() => {
    if (!auth.token) return;

    try {
      const parts = auth.token.split(".");
      if (parts.length !== 3) throw new Error("Invalid token format");

      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const padded = base64.padEnd(
        base64.length + ((4 - (base64.length % 4)) % 4),
        "="
      );

      const tokenData = JSON.parse(atob(padded));
      const exp = tokenData.exp * 1000;
      const now = Date.now();

      if (exp < now) {
        logout();
      } else {
        const timeout = setTimeout(logout, exp - now);
        return () => clearTimeout(timeout);
      }
    } catch (err) {
      console.error("Failed to decode token:", err);
      logout();
    }
  }, [auth.token]);

  const login = (username, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    setAuth({ username, token });
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
