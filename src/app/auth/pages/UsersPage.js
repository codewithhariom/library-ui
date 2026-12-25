import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Alert, Button, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { getRequest, postRequest, putRequest } from "app/shared/services/httpService";
import Loader from "app/shared/components/Loader";

export default function UsersPage() {
  const [users, setUsers] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getRequest("/auth/users"), getRequest("/permissions")]).then(
      ([userResponse, permissionResponse]) => {
        if (active) {
          setUsers(userResponse.data);
          setPermissions(permissionResponse.data);
        }
      },
      (failure) => { if (active) setError(failure.message); }
    );
    return () => { active = false; };
  }, []);

  async function createUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await postRequest("/auth/users", Object.fromEntries(new FormData(form)));
      setUsers((await getRequest("/auth/users")).data);
      form.reset();
      setMessage("User created.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function savePermissions() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { data } = await putRequest(`/permissions/${selection._id}`, {
        permissions: selection.permissions,
      });
      setUsers((items) => items.map((item) => item._id === selection._id ? { ...item, permissions: data } : item));
      setMessage("Permissions updated.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function selectUser(event) {
    const user = users.find(({ _id }) => _id === event.target.value);
    setSelection(user ? { ...user, permissions: user.permissions || [] } : null);
    setMessage("");
  }

  if (!users) return error ? <Alert severity="error">{error}</Alert> : <Loader />;
  return (
    <Stack spacing={2} sx={{ maxWidth: 560 }}>
      <PageHeading title="Manage users" description="Create accounts and assign library permissions." />
      {error && <Alert severity="error">{error}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      <form className="ui-panel ui-form" onSubmit={createUser}>
        <Typography className="ui-form-wide" component="h2" variant="h6">Create user</Typography>
        <TextField name="username" label="Username" required />
        <TextField name="email" label="Email address" type="email" required />
        <TextField name="password" label="Temporary password" type="password" autoComplete="new-password" required />
        <TextField name="role" label="Role" select defaultValue="user">
          <MenuItem value="user">Staff</MenuItem>
          <MenuItem value="admin">Administrator</MenuItem>
          <MenuItem value="student">Student</MenuItem>
        </TextField>
        <div className="ui-form-actions"><Button disabled={busy} type="submit" variant="contained">Create user</Button></div>
      </form>
      <Stack className="ui-panel" spacing={2}>
      <Typography component="h2" variant="h6">User permissions</Typography>
      <TextField label="User" select value={selection?._id || ""} onChange={selectUser} disabled={busy}>
        <MenuItem value="">Select a user</MenuItem>
        {users.map((user) => <MenuItem key={user._id} value={user._id}>{user.username} ({user.role})</MenuItem>)}
      </TextField>
      {selection?.role === "admin" && <Typography>Administrators have all permissions.</Typography>}
      {selection && selection.role !== "admin" && (
        <Stack>
          {permissions.map((permission) => (
            <FormControlLabel key={permission} label={permission} control={
              <Checkbox
                disabled={busy}
                checked={selection.permissions.includes(permission)}
                onChange={(_, checked) => setSelection({
                  ...selection,
                  permissions: checked
                    ? [...selection.permissions, permission]
                    : selection.permissions.filter((item) => item !== permission),
                })}
              />
            } />
          ))}
          <Button disabled={busy} variant="contained" onClick={savePermissions}>Save permissions</Button>
        </Stack>
      )}
    </Stack>
    </Stack>
  );
}
