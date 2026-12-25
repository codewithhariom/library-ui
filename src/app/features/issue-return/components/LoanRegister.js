import { useEffect, useRef, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
import DataTable from "app/shared/components/DataTable";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import Loader from "app/shared/components/Loader";
import { getRequest, postRequest, putRequest } from "app/shared/services/httpService";
import { dateLabel, formatLoan, libraryDate } from "./CirculationScreen";

const fields = [
  ["member", "Borrower"], ["title", "Book"], ["barcode", "Barcode"], ["accession", "Accession"],
  ["issueId", "Issue ID"], ["issued", "Issue date"], ["due", "Due date"], ["status", "Status"],
];
const closingFields = [
  ["closed", "Return / cancellation date"], ["fine", "Overdue fine"], ["conditionCharge", "Condition charge"], ["receiptNumber", "Receipt"],
];
const detailsFields = [
  ["card", "Library card / account"], ["issuedBy", "Issued by"], ["cancellationReason", "Cancellation reason"],
];

function Action({ icon, label, onClick, disabled, description, color }) {
  return (
    <Tooltip title={description || label}>
      <span>
        <IconButton size="small" aria-label={label} onClick={onClick} disabled={disabled} color={color}>
          <InterfaceIcon name={icon} />
        </IconButton>
      </span>
    </Tooltip>
  );
}

export default function LoanRegister({ status, revision, onChanged }) {
  const [register, setRegister] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const history = status === "closed";
  const title = history ? "Return History" : "Issued Books";

  useEffect(() => {
    let active = true;
    setLoadError("");
    getRequest("/loans", { status }).then(
      ({ data }) => { if (active) setRegister({ permissions: data.permissions, rows: data.data.map(formatLoan) }); },
      (failure) => { if (active) setLoadError(failure.message); }
    );
    return () => { active = false; };
  }, [attempt, revision, status]);

  function open(mode, loan) {
    setError("");
    setDialog({ mode, loan });
  }

  async function save(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const url = `/loans/${dialog.loan._id}`;
    try {
      if (dialog.mode === "edit") {
        await putRequest(`${url}/due-date`, { dueDate: form.get("dueDate"), previousDueDate: dialog.loan.returnDate });
        setNotice("Due date updated.");
      } else {
        await postRequest(`${url}/cancel`, { reason: form.get("reason") });
        setNotice("Issue cancelled and the copy returned to available stock.");
      }
      setDialog(null);
      onChanged();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  const columns = [...fields, ...(history ? closingFields : [])].map(([accessor, Header]) => ({ Header, accessor }));
  columns.push({
    Header: "Actions", accessor: "action",
    Cell: ({ row }) => (
      <div className="loan-actions">
        <Action icon="view" label={`View ${row.title}`} description="View loan" onClick={() => open("view", row)} />
        {register.permissions.canEdit && <Action icon="edit" label={`Edit ${row.title}`}
          description={row.actions.edit ? "Edit due date" : "Due dates can only be edited on active issues"}
          disabled={!row.actions.edit} onClick={() => open("edit", row)} />}
        {register.permissions.canCancel && <Action icon="delete" label={`Cancel issue for ${row.title}`}
          description={row.actions.cancel ? "Cancel issue and restore stock" : "No safe stock reversal is available"}
          disabled={!row.actions.cancel} color="error" onClick={() => open("cancel", row)} />}
      </div>
    ),
  });

  const loan = dialog?.loan;
  const dialogTitle = dialog?.mode === "view" ? "Loan details" : dialog?.mode === "edit" ? "Edit due date" : "Cancel issue";

  return (
    <Stack className="loan-register" spacing={1.25}>
      <Typography component="h2" variant="h6">{title}</Typography>
      {notice && <Alert severity="success">{notice}</Alert>}
      {loadError && (
        <Alert severity="error" action={<Button onClick={() => setAttempt((value) => value + 1)}>Retry</Button>}>
          {loadError}
        </Alert>
      )}
      {!register && !loadError && <Loader />}
      {register && <DataTable columns={columns} data={register.rows} />}
      {loan && (
        <Dialog open fullWidth maxWidth={dialog.mode === "view" ? "sm" : "xs"}
          onClose={busy ? undefined : () => setDialog(null)} aria-labelledby="loan-action-title">
          <DialogTitle id="loan-action-title">{dialogTitle}</DialogTitle>
          {dialog.mode === "view" ? (
            <>
              <DialogContent dividers>
                <dl className="record-details loan-details">
                  {[...fields, ...closingFields, ...detailsFields].filter(([key]) => loan[key] != null && loan[key] !== "")
                    .map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{loan[key]}</dd></div>)}
                </dl>
                {loan.dueDateChanges?.length > 0 && <section>
                  <h3>Due date changes</h3>
                  <ul>{loan.dueDateChanges.map(({ from, to, at }, index) => (
                    <li key={`${at}-${index}`}>{libraryDate.format(new Date(from))} → {libraryDate.format(new Date(to))}</li>
                  ))}</ul>
                </section>}
              </DialogContent>
              <DialogActions><Button onClick={() => setDialog(null)}>Close</Button></DialogActions>
            </>
          ) : (
            <form onSubmit={save}>
              <DialogContent dividers>
                <Stack spacing={1.5}>
                  <Typography>{loan.title} · {loan.member}</Typography>
                  {error && <Alert severity="error">{error}</Alert>}
                  {dialog.mode === "edit" ? (
                    <TextField type="date" name="dueDate" label="Due date" defaultValue={loan.due}
                      required disabled={busy} slotProps={{ ...dateLabel, htmlInput: { min: loan.issued } }} />
                  ) : (
                    <>
                      <Typography color="text.secondary">This closes the issue, restores one copy to available stock, and keeps an audit record.</Typography>
                      <TextField name="reason" label="Cancellation reason" required multiline minRows={2} disabled={busy}
                        slotProps={{ htmlInput: { maxLength: 500 } }} />
                    </>
                  )}
                </Stack>
              </DialogContent>
              <DialogActions>
                <Button disabled={busy} onClick={() => setDialog(null)}>Back</Button>
                <Button type="submit" disabled={busy} variant="contained" color={dialog.mode === "cancel" ? "error" : "primary"}>
                  {dialog.mode === "edit" ? "Save due date" : "Confirm cancellation"}
                </Button>
              </DialogActions>
            </form>
          )}
        </Dialog>
      )}
    </Stack>
  );
}
