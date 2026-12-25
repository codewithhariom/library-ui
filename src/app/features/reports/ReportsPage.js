import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import DataTable from "app/shared/components/DataTable";
import { getRequest } from "app/shared/services/httpService";

const studentFields = {
  name: "Name", cardNumber: "Library card", rollNumber: "Roll number", session: "Session",
  className: "Class", subject: "Subject", semester: "Semester",
};
const loanFields = {
  name: "Borrower", cardNumber: "Library card", barcode: "Barcode", title: "Title",
  issueDate: "Issue date", dueDate: "Due date",
};

export default function ReportsPage() {
  const [params] = useSearchParams();
  const [report, setReport] = useState(() => {
    const initial = params.get("report");
    return ["students", "issued", "returned"].includes(initial) ? initial : "students";
  });
  const [studentHistory, setStudentHistory] = useState(null);
  const [historyError, setHistoryError] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setRows([]);
    setError("");
    setLoading(true);
    const path = report === "students" ? "/reports/students" : `/reports/loans/${report}`;
    const filters = report === "students" ? {} : { ...(from && { from }), ...(to && { to }) };
    getRequest(path, filters).then(
      ({ data }) => { if (active) setRows(data); },
      (failure) => { if (active) setError(failure.message); }
    ).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [report, from, to]);

  async function lookupStudent(event) {
    event.preventDefault();
    const card = String(new FormData(event.currentTarget).get("card")).trim();
    setStudentHistory(null);
    setHistoryError("");
    setHistoryLoading(true);
    try {
      const { data } = await getRequest(`/reports/students/${encodeURIComponent(card)}`);
      setStudentHistory(data);
    } catch (error) {
      setHistoryError(error.message);
    } finally {
      setHistoryLoading(false);
    }
  }

  const fields = report === "students" ? studentFields : { ...loanFields,
    ...(report === "returned" && { returnDate: "Return date", receiptNumber: "Receipt", fine: "Fine" }),
  };

  return (
    <Stack spacing={2}>
      <PageHeading title="Library reports" description="Filter and export student or circulation records." />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack className="ui-panel" spacing={1.5}>
      <TextField sx={{ maxWidth: 320 }} select label="Report" value={report} onChange={(event) => setReport(event.target.value)}>
        <MenuItem value="students">Students</MenuItem>
        <MenuItem value="issued">Book issues</MenuItem>
        <MenuItem value="returned">Book returns</MenuItem>
      </TextField>
      {report === "students" && (
        <>
          <Stack component="form" direction={{ xs: "column", sm: "row" }} spacing={2} onSubmit={lookupStudent}>
            <TextField name="card" label="Student library card" required />
            <Button type="submit" disabled={historyLoading} variant="contained">View loan history</Button>
          </Stack>
          {historyError && <Alert severity="error">{historyError}</Alert>}
          {studentHistory && (
            <section>
              <Typography component="h2" variant="h6">
                {studentHistory.student.name} · {studentHistory.student.cardNumber}
              </Typography>
              <Typography>{studentHistory.totalIssued} issued · {studentHistory.activeLoans} active</Typography>
              {[studentHistory.student.session, studentHistory.student.studentType, studentHistory.student.className]
                .filter(Boolean).join(" · ")}
              <DataTable key={studentHistory.student.cardNumber}
                data={studentHistory.history}
                columns={Object.entries({
                  barcode: "Barcode", title: "Title", issueDate: "Issue date", dueDate: "Due date",
                  returnDate: "Return date", receiptNumber: "Receipt", fine: "Fine",
                }).map(([accessor, Header]) => ({ accessor, Header }))}
              />
            </section>
          )}
        </>
      )}
      {report !== "students" && <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField label="From" type="date" value={from} onChange={(event) => setFrom(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }} />
        <TextField label="Through" type="date" value={to} onChange={(event) => setTo(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }} />
      </Stack>}
      </Stack>
      {loading && <Typography role="status">Loading report…</Typography>}
      {!error && !loading && <DataTable key={report} data={rows}
        columns={Object.entries(fields).map(([accessor, Header]) => ({ accessor, Header }))} />}
    </Stack>
  );
}
