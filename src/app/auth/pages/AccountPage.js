import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { getRequest, putRequest } from "app/shared/services/httpService";
import { clearAuth } from "../hooks/useAuth";

export default function AccountPage() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    getRequest("/auth/me").then(({ data }) => {
      if (active) setAdmin(data.role === "admin");
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function changePassword(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (values.newPassword !== values.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await putRequest("/auth/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      clearAuth();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="ui-stack">
      <PageHeading title="Account" />
      {admin && <nav className="ui-panel ui-actions" aria-label="Administration">
        <Link className="secondary-button" to="/users">Manage users</Link>
        <Link className="secondary-button" to="/settings">Library settings</Link>
        <Link className="secondary-button" to="/reports">Library reports</Link>
        <Link className="secondary-button" to="/requests">Requests</Link>
        <Link className="secondary-button" to="/directory">Library directory</Link>
      </nav>}
      <Stack className="ui-panel" component="form" spacing={2} sx={{ maxWidth: 530 }} onSubmit={changePassword}>
      <Typography variant="h6" component="h2">Change password</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <TextField name="currentPassword" label="Current password" type="password" autoComplete="current-password" required />
      <TextField name="newPassword" label="New password" type="password" autoComplete="new-password" required />
      <TextField name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" required />
      <Button type="submit" variant="contained" disabled={saving}>Change password</Button>
    </Stack>
    </div>
  );
}
