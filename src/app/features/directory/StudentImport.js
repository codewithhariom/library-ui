import { useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { postRequest } from "app/shared/services/httpService";
import { parseCsvRows } from "app/shared/utils/csv";

export default function StudentImport({ onImport }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("file");
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const lines = parseCsvRows(await file.text());
      const header = (lines[0] || []).map((field) => field.toLowerCase().replace(/[^a-z]/g, ""));
      const cardIndex = header.findIndex((field) => ["cardnumber", "librarycard", "librarycardno", "librarycardnumber"].includes(field));
      const nameIndex = header.indexOf("name");
      const hasHeader = nameIndex !== -1;
      const rows = (hasHeader ? lines.slice(1) : lines).map((line) => ({
        cardNumber: (hasHeader ? line[cardIndex] : line.length > 1 ? line[0] : undefined)?.trim() || undefined,
        name: line[hasHeader ? nameIndex : line.length > 1 ? 1 : 0]?.trim(),
      }));
      const response = await postRequest("/library-records/students/import", { rows });
      setResult(response.data.data);
      await onImport();
      form.reset();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack className="ui-panel" spacing={1} component="form" onSubmit={upload} sx={{ maxWidth: 480 }}>
      <Typography component="h2" variant="h6">Import students</Typography>
      <Typography>Upload up to 500 rows with student names. Supply a card number only to preserve an existing card.</Typography>
      <input className="ui-field-file" name="file" type="file" aria-label="Student CSV file" accept=".csv,text/csv" required />
      <Button type="submit" variant="contained" disabled={busy}>Import students</Button>
      {error && <Alert severity="error">{error}</Alert>}
      {result && <Alert severity={result.errors.length ? "warning" : "success"}>
        Imported {result.imported} students.
        {result.errors.length > 0 && <ul>{result.errors.map(({ row, message }) => (
          <li key={row}>Student row {row}: {message}</li>
        ))}</ul>}
      </Alert>}
    </Stack>
  );
}
