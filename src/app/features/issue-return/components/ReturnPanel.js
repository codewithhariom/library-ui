import { useState } from "react";
import { Alert, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from "@mui/material";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import DataTable from "app/shared/components/DataTable";
import { getRequest, postRequest } from "app/shared/services/httpService";
import { amount, CirculationSearch, formatLoan, outcomes, useCirculationTask } from "./CirculationScreen";

function charges(items, disposition) {
  return items.reduce((sum, loan) => ({
    fine: sum.fine + (loan.fine || 0),
    condition: sum.condition + (disposition === "lost" ? loan.lostCharge || 0
      : disposition === "damaged" ? loan.damageCharge || 0 : 0),
  }), { fine: 0, condition: 0 });
}

export default function ReturnPanel() {
  const { busy, feedback, run } = useCirculationTask();
  const [results, setResults] = useState(null);
  const [selection, setSelection] = useState([]);
  const [disposition, setDisposition] = useState("returned");
  const [review, setReview] = useState(false);
  const [receipts, setReceipts] = useState([]);

  const chosen = (results || []).filter((loan) => selection.includes(loan._id));
  const borrower = chosen[0]?.borrowerKey;
  const selectable = (results || []).filter((loan) => loan.borrowerKey && (!borrower || loan.borrowerKey === borrower));
  const canSelectAll = selectable.length > 0 && new Set(selectable.map((loan) => loan.borrowerKey)).size === 1;
  const quote = charges(chosen, disposition);

  function completeReturn() {
    run(async () => {
      const { data: response } = await postRequest("/circulation/return", { loanIds: selection, disposition });
      const returned = response.data;
      setReceipts(returned);
      setResults((items) => items.filter((item) => !returned.some(({ _id }) => item._id === _id)));
      setSelection([]);
      setReview(false);
    });
  }

  const columns = [
    { Header: "Borrower", accessor: "member" }, { Header: "Library card / user", accessor: "card" },
    { Header: "Book", accessor: "title" }, { Header: "Barcode", accessor: "barcode" },
    { Header: "Accession", accessor: "accession" }, { Header: "Issue ID", accessor: "issueId" },
    { Header: "Issued", accessor: "issued" }, { Header: "Issued by", accessor: "issuedBy" },
    { Header: "Due date", accessor: "due" }, { Header: "Overdue days", accessor: "overdueDays" },
    { Header: "Overdue fine", accessor: "fine" },
    { Header: "Select", accessor: "action", Cell: ({ row }) => (
      <Checkbox checked={selection.includes(row._id)} disabled={busy || !row.borrowerKey || Boolean(borrower && row.borrowerKey !== borrower)}
        slotProps={{ input: { "aria-label": `Select ${row.title}` } }}
        onChange={(_, checked) => setSelection((items) =>
          checked ? [...items, row._id] : items.filter((id) => id !== row._id))}
      />
    ) },
  ];

  return (
    <Stack spacing={2}>
      {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
      <Stack component="section" className="ui-panel circulation-form-panel return-search-panel" spacing={1.5}>
        <div className="circulation-panel-heading">
          <span className="circulation-panel-icon"><InterfaceIcon name="returned" /></span>
          <Typography component="h2" variant="h6">Find open loans</Typography>
        </div>
        <CirculationSearch label="Member, issue ID, accession number or barcode" disabled={busy}
          onSearch={(q) => run(async () => {
            const { data } = await getRequest("/circulation/loans", { q });
            setResults(data.map(formatLoan));
            setSelection([]);
            setReceipts([]);
          })} />
      </Stack>
      {results && <DataTable columns={columns} data={results} />}
      {results?.length > 0 && (
        <Stack className="ui-panel" spacing={1.5}>
          <Typography component="h2" variant="h6">Return selection</Typography>
          <Typography color="text.secondary">
            {chosen.length} selected{borrower ? ` · ${chosen[0].member}` : " · Select loans for one borrower."}
          </Typography>
          <div className="ui-actions">
            <Button disabled={busy || !canSelectAll} onClick={() => setSelection(selectable.map(({ _id }) => _id))}>Select all matching loans</Button>
            <Button disabled={busy || !selection.length} onClick={() => setSelection([])}>Clear selection</Button>
            <TextField select label="Book status" value={disposition} disabled={busy}
              onChange={(event) => setDisposition(event.target.value)} sx={{ minWidth: 140 }}>
              {Object.entries(outcomes).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
            <Button variant="contained" disabled={busy || !selection.length} onClick={() => setReview(true)}>Review return</Button>
          </div>
        </Stack>
      )}
      {receipts.length > 0 && (
        <section className="ui-panel" aria-label="Return receipts" aria-live="polite">
          <h2 className="module-section-title">Return receipts</h2>
          {[...new Set(receipts.map(({ receiptNumber }) => receiptNumber))].map((number) => {
            const group = receipts.filter((receipt) => receipt.receiptNumber === number);
            const fine = group.reduce((sum, loan) => sum + (loan.fine || 0), 0);
            const condition = group.reduce((sum, loan) => sum + (loan.conditionCharge || 0), 0);
            return <Typography key={number}>
              Receipt <strong>{number}</strong> · {group.length} {group.length === 1 ? "copy" : "copies"} marked {outcomes[group[0].disposition || "returned"].toLowerCase()}
              {" · "}Overdue fine {amount.format(fine)} · Condition charge {amount.format(condition)} · Total {amount.format(fine + condition)}
            </Typography>;
          })}
        </section>
      )}
      <Dialog open={review} onClose={busy ? undefined : () => setReview(false)} aria-labelledby="return-review-title" fullWidth maxWidth="xs">
        <DialogTitle id="return-review-title">Review return</DialogTitle>
        <DialogContent dividers>
          <Typography>{chosen[0]?.member} · {outcomes[disposition]}</Typography>
          <ul>{chosen.map(({ _id, title, barcode }) => <li key={_id}>{title} · {barcode}</li>)}</ul>
          <Typography>Estimated overdue fine {amount.format(quote.fine)}</Typography>
          <Typography>Estimated condition charge {amount.format(quote.condition)}</Typography>
          <Typography>Total estimate {amount.format(quote.fine + quote.condition)}</Typography>
          {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setReview(false)}>Back</Button>
          <Button disabled={busy || !selection.length} variant="contained" onClick={completeReturn}>Confirm return</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
