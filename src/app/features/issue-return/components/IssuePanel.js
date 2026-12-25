import { useRef, useState } from "react";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from "@mui/material";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import { getRequest, postRequest } from "app/shared/services/httpService";
import { CirculationSearch, dateLabel, formatLoan, libraryDate, useCirculationTask } from "./CirculationScreen";

function addDays(iso, days) {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? new Date(time + days * 86400000).toISOString().slice(0, 10) : "";
}

export default function IssuePanel({ onIssued }) {
  const { busy, feedback, setFeedback, run } = useCirculationTask();
  const [record, setRecord] = useState(null);
  const [members, setMembers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [books, setBooks] = useState([]);
  const [barcodes, setBarcodes] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const request = useRef(null);

  async function selectMember(cardNumber) {
    const { data } = await getRequest(`/circulation/cards/${encodeURIComponent(cardNumber)}`);
    setRecord({ ...data, cardNumber });
  }

  const limit = record?.borrowingLimit ?? 5;
  const activeLoans = (record?.loans || []).filter((loan) => !loan.isReturned && !loan.cancelledAt).map(formatLoan);
  const remaining = Math.max(0, limit - activeLoans.length);
  const enteredBarcodes = barcodes.split(/[,\n]/).map((value) => value.trim()).filter(Boolean);
  const copies = books.length || enteredBarcodes.length;
  const issueDay = issueDate || libraryDate.format(new Date());
  const dueDay = dueDate || (Number.isFinite(record?.loanDays) ? addDays(issueDay, record.loanDays) : "");
  const valid = copies > 0 && copies <= remaining && (!dueDay || dueDay >= issueDay);

  function confirmIssue() {
    run(async () => {
      const payload = {
        cardNumber: record.cardNumber,
        ...(books.length ? { bookIds: books.map(({ _id }) => _id) } : { barcodes: enteredBarcodes }),
        ...(issueDate && { issueDate }),
        ...(dueDate && { dueDate }),
      };
      const signature = JSON.stringify(payload);
      if (request.current?.signature !== signature) request.current = { signature, id: crypto.randomUUID() };
      const { data: response } = await postRequest("/circulation/issue", { ...payload, requestId: request.current.id });
      const issued = response.data;
      onIssued({
        id: issued[0].issueNumber || issued[0].issueBatch,
        date: libraryDate.format(new Date(issued[0].loanDate)),
        due: issued[0].returnDate.slice(0, 10),
        copies: issued.length,
      });
    });
  }

  const currentMemberListed = members.some(({ cardNumber }) => cardNumber === record?.cardNumber);

  return (
    <Stack spacing={2}>
      {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
      <div className="issue-workspace">
        <div className="issue-workspace-search">
          <Stack component="section" className="ui-panel circulation-form-panel" spacing={1.5}>
            <div className="circulation-panel-heading">
              <span className="circulation-panel-icon"><InterfaceIcon name="user" /></span>
              <div>
                <Typography component="h2" variant="h6">Borrower</Typography>
                {!record && <Typography variant="body2" color="text.secondary">Look up a student or employee to start an issue.</Typography>}
              </div>
            </div>
            <CirculationSearch label="Borrower name or card number" disabled={busy}
              onSearch={(q) => run(async () => {
                const { data } = await getRequest("/circulation/members", { q });
                setMembers(data);
                setRecord(null);
                if (data.length === 1) await selectMember(data[0].cardNumber);
                if (!data.length) setFeedback({ severity: "info", message: "No members found." });
              })} />
            {members.length > 0 && (
              <TextField select label="Select borrower" disabled={busy} className="circulation-field"
                value={currentMemberListed ? record.cardNumber : ""}
                onChange={(event) => run(() => selectMember(event.target.value))}>
                <MenuItem value="" disabled>Select a borrower</MenuItem>
                {members.map(({ name, cardNumber, type }) => (
                  <MenuItem key={cardNumber} value={cardNumber}>{name} · {cardNumber} · {type}</MenuItem>
                ))}
              </TextField>
            )}
            {record && <div className="ui-actions">
              <Typography>{!currentMemberListed && `${record.name} · ${record.cardNumber} · `}{activeLoans.length} of {limit} loan slots used</Typography>
              <Button disabled={busy} onClick={() => run(() => selectMember(record.cardNumber))}>Refresh borrower</Button>
            </div>}
            {record && (
              <section aria-labelledby="borrower-active-loans">
                <Typography component="h3" variant="subtitle2" id="borrower-active-loans">
                  Currently issued books
                </Typography>
                {activeLoans.length ? (
                  <ul className="circulation-results">
                    {activeLoans.map((loan) => (
                      <li key={loan._id}>
                        <div>
                          <strong>{loan.title}</strong>
                          <small>{[loan.barcode, loan.issueId].filter(Boolean).join(" · ")}</small>
                        </div>
                        {loan.due && <Typography variant="body2" color="text.secondary">Due {loan.due}</Typography>}
                      </li>
                    ))}
                  </ul>
                ) : <Typography variant="body2" color="text.secondary">No books currently issued.</Typography>}
              </section>
            )}
          </Stack>
          {record && (
            <Stack component="section" className="ui-panel circulation-form-panel" spacing={1.5}>
              <div className="circulation-panel-heading">
                <span className="circulation-panel-icon"><InterfaceIcon name="book" /></span>
                <Typography component="h2" variant="h6">Find books</Typography>
              </div>
              <CirculationSearch label="Title, ISBN, accession or barcode" disabled={busy}
                onSearch={(q) => run(async () => {
                  const { data } = await getRequest("/circulation/books", { q });
                  setMatches(data);
                  if (!data.length) setFeedback({ severity: "info", message: "No books found." });
                })} />
              {matches.length > 0 && <ul className="circulation-results">
                {matches.map((book) => {
                  const selected = books.filter(({ _id }) => _id === book._id).length;
                  const available = Math.max(0, book.availableQuantity - selected);
                  return (
                    <li key={book._id}>
                      <div><strong>{book.title}</strong><small>{book.barcode} · {available} available to add</small></div>
                      <Button aria-label={`Add a copy of ${book.title}`} disabled={busy || !available || books.length >= remaining}
                        onClick={() => { setBooks((items) => [...items, book]); setBarcodes(""); }}>Add copy</Button>
                    </li>
                  );
                })}
              </ul>}
            </Stack>
          )}
        </div>
        <Stack component="form" className="ui-panel circulation-form-panel issue-details" spacing={1.5}
          onSubmit={(event) => { event.preventDefault(); if (record && valid) setReviewOpen(true); }}>
          <div className="circulation-panel-heading">
            <span className="circulation-panel-icon"><InterfaceIcon name="document" /></span>
            <Typography component="h2" variant="h6">Issue details</Typography>
            <span className="issue-copy-count">{copies} {copies === 1 ? "copy" : "copies"}</span>
          </div>
          {record ? (
            <>
              {books.length > 0 && <ul className="circulation-results">
                {books.map((book, index) => (
                  <li key={`${book._id}-${index}`}><div><strong>{book.title}</strong><small>{book.barcode}</small></div>
                    <Button disabled={busy} onClick={() => setBooks((items) => items.filter((_, position) => index !== position))}>Remove</Button>
                  </li>
                ))}
              </ul>}
              {!books.length && <TextField className="circulation-field" label="Book barcodes" helperText="Optional alternative to book search. Separate barcodes with commas."
                value={barcodes} disabled={busy} onChange={(event) => setBarcodes(event.target.value)} />}
              <div className="circulation-dates">
                <TextField label="Issue date" type="date" value={issueDay} slotProps={dateLabel}
                  disabled={busy} onChange={(event) => setIssueDate(event.target.value)} />
                <TextField label="Due date" type="date" value={dueDay} slotProps={dateLabel}
                  disabled={busy} error={Boolean(dueDay && dueDay < issueDay)}
                  helperText={dueDay && dueDay < issueDay ? "Due date must be on or after the issue date." : "Defaults to the library loan period."}
                  onChange={(event) => setDueDate(event.target.value)} />
              </div>
              {copies > remaining && <Alert severity="warning">This borrower has {remaining} available loan {remaining === 1 ? "slot" : "slots"}.</Alert>}
              <div className="ui-actions"><Button type="submit" disabled={busy || !valid} variant="contained">Review issue</Button></div>
            </>
          ) : (
            <div className="issue-empty-selection">
              <Typography color="text.secondary">Select a borrower, then add books to review the issue here.</Typography>
            </div>
          )}
        </Stack>
      </div>
      <Dialog open={reviewOpen} onClose={busy ? undefined : () => setReviewOpen(false)} aria-labelledby="issue-review-title" fullWidth maxWidth="xs">
        <DialogTitle id="issue-review-title">Review issue</DialogTitle>
        <DialogContent dividers>
          <Typography>{record?.name} · {record?.cardNumber}</Typography>
          <Typography>Issue {issueDay} · Due {dueDay || "per library settings"}</Typography>
          <ul>
            {(books.length ? books.map(({ title, barcode }) => `${title} · ${barcode}`) : enteredBarcodes)
              .map((label, index) => <li key={`${index}-${label}`}>{label}</li>)}
          </ul>
          {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={busy} onClick={() => setReviewOpen(false)}>Back</Button>
          <Button disabled={busy || !valid} variant="contained" onClick={confirmIssue}>Confirm issue</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
