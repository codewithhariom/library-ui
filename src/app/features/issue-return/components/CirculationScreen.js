import { useRef, useState } from "react";
import { Button, Stack, TextField } from "@mui/material";

export const libraryDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
export const dateLabel = { inputLabel: { shrink: true } };
export const outcomes = { returned: "Returned", damaged: "Damaged", lost: "Lost" };
export const amount = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export function formatLoan(loan) {
  return {
    ...loan,
    member: loan.borrower?.values?.name || [loan.user?.first_name, loan.user?.last_name].filter(Boolean).join(" ") ||
      loan.user?.username || "Borrower unavailable",
    card: loan.borrower?.values?.cardNumber || loan.user?.username,
    issueId: loan.issueNumber || loan.issueBatch || loan._id,
    barcode: loan.issuedBarcode || loan.book?.barcode,
    accession: loan.issuedAccessionNumber || loan.book?.accessionNumber,
    title: loan.book?.title || "Book unavailable",
    issued: loan.loanDate && libraryDate.format(new Date(loan.loanDate)),
    issuedBy: loan.createdBy?.username,
    due: loan.returnDate && libraryDate.format(new Date(loan.returnDate)),
    closed: (loan.cancelledAt || loan.actualReturnDate) && libraryDate.format(new Date(loan.cancelledAt || loan.actualReturnDate)),
    status: loan.cancelledAt ? "Cancelled" : loan.isReturned ? outcomes[loan.disposition || "returned"] : "On loan",
  };
}

export function useCirculationTask() {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function run(operation) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setFeedback(null);
    try {
      await operation();
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return { busy, feedback, setFeedback, run };
}

export function CirculationSearch({ label, onSearch, disabled }) {
  return (
    <Stack component="form" className="circulation-search" direction={{ xs: "column", sm: "row" }} spacing={1} onSubmit={(event) => {
      event.preventDefault();
      const query = String(new FormData(event.currentTarget).get("query")).trim();
      if (query) onSearch(query);
    }}>
      <TextField name="query" label={label} required fullWidth disabled={disabled} />
      <Button type="submit" disabled={disabled} variant="outlined">Search</Button>
    </Stack>
  );
}
