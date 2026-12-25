import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { userLogin } from "../services/authService";
import { constants } from "app/shared/utils/constant";

import { Alert, Button, CircularProgress, TextField } from "@mui/material";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const account = identifier.trim();
      const credentials = account.includes("@") ? { email: account } : { username: account };
      const response = await userLogin({ ...credentials, password });
      if (response) {
        toast.success("Login successful!");
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || constants.LOGIN_FEATURE);
      toast.error(err.message || constants.LOGIN_FEATURE);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand"><InterfaceIcon name="book" />My Library</div>
        <h1 id="login-title">Sign in</h1>
        <form className="login-form" onSubmit={handleSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField required fullWidth label="Email address or username" autoComplete="username"
            value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
          <TextField required fullWidth label="Password" type="password" autoComplete="current-password"
            value={password} onChange={(event) => setPassword(event.target.value)} />
          <Button type="submit" fullWidth variant="contained" disabled={loading}>
            {loading ? <><CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />Signing in</> : "Sign in"}
          </Button>
        </form>
      </section>
    </main>
  );
}
