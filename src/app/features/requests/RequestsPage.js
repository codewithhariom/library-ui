import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import DataTable from "app/shared/components/DataTable";
import { getRequest, postRequest, putRequest } from "app/shared/services/httpService";

export default function RequestsPage() {
  const [params] = useSearchParams();
  const [type, setType] = useState(() => {
    const initial = params.get("type");
    return ["book", "registration"].includes(initial) ? initial : "book";
  });
  const [review, setReview] = useState(null);
  const [notice, setNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState(() => {
    const initial = params.get("status");
    return ["pending", "accepted", "rejected"].includes(initial) ? initial : "";
  });
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setItems([]);
    setError("");
    getRequest("/library-requests", { type, ...(statusFilter && { status: statusFilter }) }).then(
      ({ data }) => { if (active) setItems(data); },
      (failure) => { if (active) setError(failure.message); }
    ).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [type, statusFilter]);

  async function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries([...new FormData(form)].filter(([, value]) => value.trim()));
    setLoading(true);
    setError("");
    try {
      const { data } = await postRequest("/library-requests", { type, ...fields });
      if (!statusFilter || statusFilter === "pending") setItems((previous) => [data.data, ...previous]);
      form.reset();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  async function update(id, status) {
    setLoading(true);
    setError("");
    try {
      const { data } = await putRequest(`/library-requests/${id}/status`, { status });
      setItems((previous) => previous.flatMap((item) => {
        if (item._id !== id) return [item];
        return !statusFilter || data.status === statusFilter ? [data] : [];
      }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveReview(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const { row, action } = review;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const data = action === "register"
        ? (await postRequest(`/library-requests/${row._id}/student`, fields)).data.data
        : (await putRequest(`/library-requests/${row._id}/notification-draft`, fields)).data;
      setItems((previous) => previous.map((item) => item._id === row._id ? data : item));
      setNotice(action === "register" ? `Student registered with library card ${data.cardNumber}.` : "Notification draft saved.");
      setReview(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    { Header: "Request ID", accessor: "_id" },
    { Header: "Name", accessor: "name" },
    { Header: "Library card", accessor: "cardNumber" },
    ...(type === "book" ? [{ Header: "Book title", accessor: "bookTitle" }] : []),
    { Header: "Email", accessor: "email" },
    { Header: "Status", accessor: "status" },
    {
      Header: "Review", accessor: "action", Cell: ({ row }) => (
        <Stack>
          <Button disabled={loading} onClick={() => setReview({ row, action: "draft" })}>
            {row.notificationDraft?.preparedAt ? "Edit notification draft" : "Prepare notification"}
          </Button>
          {row.type === "registration" && row.status === "accepted" && !row.student && (
            <Button disabled={loading} onClick={() => setReview({ row, action: "register" })}>Register student</Button>
          )}
          {row.student && <Typography variant="body2">Student registered</Typography>}
          {row.status !== "accepted" && <Button disabled={loading} onClick={() => update(row._id, "accepted")}>Accept</Button>}
          {row.status !== "rejected" && <Button disabled={loading} onClick={() => update(row._id, "rejected")}>Reject</Button>}
          {row.status !== "pending" && <Button disabled={loading} onClick={() => update(row._id, "pending")}>Reopen</Button>}
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      <PageHeading title="Library requests" description="Review book and student registration requests." />
      {error && <Alert severity="error">{error}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}
      <TextField sx={{ maxWidth: 320 }} select label="Request type" disabled={loading} value={type} onChange={(event) => { setReview(null); setType(event.target.value); }}>
        <MenuItem value="book">Book requests</MenuItem>
        <MenuItem value="registration">Student registration requests</MenuItem>
      </TextField>
      <Stack className="ui-panel" key={type} component="form" spacing={2} onSubmit={create} sx={{ maxWidth: 640 }}>
        <Typography component="h2" variant="h6">Add request</Typography>
        <TextField name="name" label="Requester’s name" required />
        <TextField name="cardNumber" label="Library card number" />
        <TextField name="email" label="Email" type="email" />
        {type === "book" && <TextField name="bookTitle" label="Book title" required />}
        {type === "book" && <TextField name="author" label="Author" />}
        <TextField name="notes" label="Notes" multiline />
        <Button type="submit" variant="contained" disabled={loading}>Add request</Button>
      </Stack>
      <TextField sx={{ maxWidth: 320 }} select label="Request status" disabled={loading} value={statusFilter}
        onChange={(event) => { setReview(null); setStatusFilter(event.target.value); }}>
        <MenuItem value="">All statuses</MenuItem>
        <MenuItem value="pending">Pending</MenuItem>
        <MenuItem value="accepted">Accepted</MenuItem>
        <MenuItem value="rejected">Rejected</MenuItem>
      </TextField>
      {review && (
        <Stack className="ui-panel" key={review.row._id + review.action} component="form" spacing={2} onSubmit={saveReview} sx={{ maxWidth: 480 }}>
          <Typography component="h2" variant="h6">
            {review.action === "register" ? "Register student" : "Notification draft"} for {review.row.name}
          </Typography>
          {review.action === "register" ? (
            <Typography>A library card number will be assigned automatically.</Typography>
          ) : (
            <>
              <TextField name="email" label="Recipient email" type="email"
                defaultValue={review.row.notificationDraft?.to || review.row.email || ""} required />
              <TextField name="subject" label="Subject"
                defaultValue={review.row.notificationDraft?.subject || "Library request update"} required />
              <TextField name="message" label="Message" multiline minRows={3}
                defaultValue={review.row.notificationDraft?.message || ""} required />
            </>
          )}
          <Button type="submit" variant="contained" disabled={loading}>
            {review.action === "register" ? "Register student" : "Save draft"}
          </Button>
          <Button type="button" disabled={loading} onClick={() => setReview(null)}>Cancel</Button>
        </Stack>
      )}
      <DataTable key={type + statusFilter} columns={columns} data={items} />
    </Stack>
  );
}
