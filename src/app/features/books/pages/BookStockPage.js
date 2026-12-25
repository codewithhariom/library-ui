import InterfaceIcon from "app/shared/components/InterfaceIcon";
import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Alert, Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import DataTable from "app/shared/components/DataTable";
import { getRequest, postRequest } from "app/shared/services/httpService";

const commands = {
  add: "Add copies", adjust: "Adjust available copies", damage: "Mark available copies damaged",
  lose: "Mark available copies lost", repair: "Return damaged copies to stock",
  recover: "Recover lost copies", threshold: "Set low-stock alert level",
};
const movementLabels = {
  opening: "Opening stock", issue: "Issued", "issue-cancelled": "Issue cancelled", returned: "Returned", damaged: "Returned damaged", lost: "Loan closed as lost",
  ...commands,
};
const movementFields = {
  title: "Book", date: "Date", actionName: "Movement", amount: "Copies", actorName: "Staff",
  loanId: "Loan ID", charge: "Charge", noteText: "Reason", remaining: "Available after",
};
const stockFields = {
  title: "Book", barcode: "Barcode", quantity: "Total", availableQuantity: "Available",
  issuedQuantity: "Issued", returnedQuantity: "Returned", damagedQuantity: "Damaged", lostQuantity: "Lost", alert: "Stock level",
};
function toMovement(entry) {
  return {
    ...entry, title: entry.book?.title, date: entry.createdAt && new Date(entry.createdAt).toLocaleString(),
    actionName: movementLabels[entry.kind], actorName: entry.actor?.username,
    loanId: entry.loan?._id || entry.loan, charge: entry.loan?.conditionCharge,
    noteText: entry.kind === "issue" ? "" : entry.note, remaining: entry.stock?.availableQuantity,
  };
}

export default function BookStockPage() {
  const [params] = useSearchParams();
  const mode = params.get("view");
  const lossHistory = mode === "loss-history";
  const [rows, setRows] = useState([]);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);
  const [kind, setKind] = useState("add");
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [canUpdate, setCanUpdate] = useState(false);

  useEffect(() => {
    let active = true;
    const result = async () => {
      try {
        const { data } = await getRequest(lossHistory ? "/book/stock/loss-history" : "/book/stock");
        if (!active) return;
        setRows(data);
      } catch (error) {
        if (active) setFeedback({ severity: "error", message: error.message });
      }
    };
    result();
    getRequest("/auth/me").then(({ data }) => {
      if (active) setCanUpdate(data.role === "admin" || data.permissions?.includes("books:update"));
    }).catch(() => {});
    return () => { active = false; };
  }, [lossHistory]);

  async function selectBook(book) {
    setSelected(book);
    setHistory([]);
    setRequest(null);
    setBusy(true);
    setFeedback(null);
    try {
      setHistory((await getRequest(`/book/stock/${book._id}`)).data);
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const payload = { kind, amount: Number(fields.get("amount")), note: fields.get("note").trim() };
    const signature = JSON.stringify([selected._id, payload]);
    const key = signature === request?.signature ? request.key : crypto.randomUUID();
    setRequest({ signature, key });
    setBusy(true);
    setFeedback(null);
    try {
      await postRequest(`/book/stock/${selected._id}`, { ...payload, requestId: key });
      const [stock, movements] = await Promise.all([getRequest("/book/stock"), getRequest(`/book/stock/${selected._id}`)]);
      setRows(stock.data);
      setSelected(stock.data.find(({ _id }) => _id === selected._id));
      setHistory(movements.data);
      setRequest(null);
      setFeedback({ severity: "success", message: "Stock updated." });
    } catch (error) {
      setFeedback({ severity: "error", message: error.message });
    } finally {
      setBusy(false);
    }
  }

  const columns = (fields) => Object.entries(fields).map(([accessor, Header]) => ({ Header, accessor }));
  const visible = mode === "lost" ? rows.filter((book) => book.lostQuantity > 0) : rows;
  const totals = Object.fromEntries(["quantity", "availableQuantity", "issuedQuantity", "damagedQuantity", "lostQuantity"]
    .map((key) => [key, visible.reduce((sum, book) => sum + (book[key] || 0), 0)]));
  const lowStock = visible.filter((book) => book.lowStock).length;

  return (
    <Stack spacing={2}>
      <PageHeading title={lossHistory ? "Lost-book history" : mode === "lost" ? "Lost books" : "Book"}>
        {mode ? <Link className="secondary-button" to="/books/stock">Manage stock</Link> : <Link className="secondary-button" to="/books">Browse catalog</Link>}
      </PageHeading>
      {feedback && <Alert severity={feedback.severity}>{feedback.message}</Alert>}
      {!lossHistory && <dl className="record-details ui-panel" aria-label="Stock totals">
        {Object.entries({ quantity: "Total copies", availableQuantity: "Available", issuedQuantity: "Issued", damagedQuantity: "Damaged", lostQuantity: "Lost" })
          .map(([field, label]) => <div key={field}><dt>{label}</dt><dd>{new Intl.NumberFormat().format(totals[field])}</dd></div>)}
      </dl>}
      {lowStock > 0 && !lossHistory && <Alert severity="warning">{lowStock} title(s) at or below their low-stock level.</Alert>}
      <Box sx={{ overflowX: "auto" }}>
        {lossHistory ? <DataTable columns={columns(movementFields)} data={rows.map(toMovement)} /> : (
          <DataTable columns={[...columns(stockFields), {
            Header: "Actions", accessor: "action", Cell: ({ row }) => (
              <Button size="small" variant="outlined" disabled={busy} onClick={() => selectBook(row)}
                startIcon={<InterfaceIcon name={canUpdate ? "layers" : "view"} />}
                sx={{ width: "max-content", whiteSpace: "nowrap" }}>
                {canUpdate ? "Manage stock" : "Stock history"}
              </Button>
            ),
          }]} data={visible.map((book) => ({ ...book, alert: book.lowStock ? "Low stock" : "" }))} />
        )}
      </Box>
      {selected && (
        <>
          <Typography component="h2" variant="h6">{selected.title} · Stock history</Typography>
          {canUpdate && (
            <Stack className="ui-panel" component="form" key={selected._id} spacing={1} onSubmit={save} sx={{ maxWidth: 480 }}>
              <TextField select label="Stock action" value={kind} onChange={(event) => setKind(event.target.value)}>
                {Object.entries(commands).map(([key, label]) => <MenuItem key={key} value={key}>{label}</MenuItem>)}
              </TextField>
              <TextField key={kind} name="amount" label={kind === "threshold" ? "Low-stock alert level" : "Quantity"}
                type="number" defaultValue={kind === "threshold" ? selected.lowStockThreshold : ""} required />
              <TextField name="note" label="Reason" required={kind !== "add" && kind !== "threshold"} />
              <Button type="submit" variant="contained" disabled={busy}>Save stock change</Button>
            </Stack>
          )}
          <Box sx={{ overflowX: "auto" }}>
            <DataTable key={selected._id} columns={columns(movementFields)} data={history.map((entry) =>
              toMovement({ ...entry, book: selected }))} />
          </Box>
        </>
      )}
    </Stack>
  );
}
