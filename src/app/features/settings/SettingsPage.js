import { Link } from "react-router-dom";
import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Alert, Button, TextField } from "@mui/material";
import { getRequest, putRequest } from "app/shared/services/httpService";
import Loader from "app/shared/components/Loader";

const fields = {
  institution: "Institution", phone: "Phone", email: "Email", address: "Address",
  loanDays: "Loan period in days", dailyFine: "Daily overdue fine", damageCharge: "Damaged book charge", lostCharge: "Lost book charge",
};

export default function SettingsPage() {
  const [values, setValues] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getRequest("/library-settings").then(
      ({ data }) => { if (active) setValues(data); },
      (error) => { if (active) setFeedback({ severity: "error", message: error.message }); }
    );
    return () => { active = false; };
  }, []);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    try {
      setValues((await putRequest("/library-settings", payload)).data);
      setFeedback({ severity: "success", message: "Settings saved." });
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
    <PageHeading title="Library settings" description="Manage library details, loan periods, and charges.">
      <Link className="secondary-button" to="/master-entry">Master Entry</Link>
    </PageHeading>
    <form className="ui-panel ui-form" onSubmit={save}>
      {feedback && <Alert className="ui-form-wide" severity={feedback.severity}>{feedback.message}</Alert>}
      {!values && !feedback && <div className="ui-form-wide"><Loader /></div>}
      {values && Object.entries(fields).map(([name, label]) => (
        <TextField key={name} name={name} label={label} defaultValue={values[name] ?? ""}
          required={["loanDays", "dailyFine"].includes(name)} />
      ))}
      {values && <div className="ui-form-actions"><Button type="submit" variant="contained" disabled={busy}>Save settings</Button></div>}
    </form>
    </>
  );
}
