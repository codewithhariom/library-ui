import PageHeading from "app/shared/components/PageHeading";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { parseCsvRows } from "app/shared/utils/csv";
import { postRequest } from "app/shared/services/httpService";

const aliases = {
  title: "title", booktitle: "title", barcode: "barcode", isbn: "isbn", isbnno: "isbn",
  author: "author", authorname: "author", publisher: "publisher", publishername: "publisher",
  subject: "subject", booktype: "bookType", course: "course", source: "source", accessionno: "accessionNumber", isbnnnumber: "isbn", classificationno: "classificationNumber", accessionnumber: "accessionNumber",
  subtitle: "subtitle", language: "language", level: "level", edition: "edition",
  price: "price", quantity: "quantity", numberofpages: "numberOfPages", pageno: "numberOfPages",
  almira: "almira", selfnumber: "selfNumber", locationno: "selfNumber", almirano: "almira", lanaguage: "language",
  numofpage: "numberOfPages", bookprice: "price", classificationnumber: "classificationNumber",
  publicationdate: "publicationDate",
};

function parseCsv(content) {
  const rows = parseCsvRows(content);
  const headers = (rows.shift() || []).map((name) => aliases[name.toLowerCase().replace(/[^a-z0-9]/g, "")]);
  if (["title", "barcode", "author", "isbn"].some((name) => !headers.includes(name))) {
    throw new Error("Include Title, Barcode, Author and ISBN columns.");
  }
  return rows.map((cells) => {
    if (cells.length !== headers.length) throw new Error("A CSV row has a different number of columns than the header.");
    return Object.fromEntries(headers.flatMap((key, index) => {
      const value = cells[index]?.trim();
      return key && value ? [[key, value]] : [];
    }));
  });
}

export default function BookImportPage() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function upload(event) {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get("file");
    setBusy(true);
    setResult(null);
    setError("");
    try {
      const rows = parseCsv(await file.text());
      const response = await postRequest("/book/import", { rows });
      setResult(response.data.data);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
    <PageHeading title="Import books"><Link className="secondary-button" to="/books">Back to books</Link></PageHeading>
    <Stack className="ui-panel" spacing={2} component="form" onSubmit={upload} sx={{ maxWidth: 720 }}>
      <Typography>Use a CSV with Title, Barcode, Author and ISBN columns. Upload up to 500 rows at a time.</Typography>
      <input className="ui-field-file" type="file" name="file" aria-label="Book CSV file" accept=".csv,text/csv" required />
      <Button type="submit" disabled={busy} variant="contained">Import books</Button>
      {error && <Alert severity="error">{error}</Alert>}
      {result && <Alert severity={result.errors.length ? "warning" : "success"}>
        Imported {result.imported} books.
        {result.errors.length > 0 && <ul>{result.errors.map(({ row, message }) => <li key={row}>Row {row}: {message}</li>)}</ul>}
      </Alert>}
    </Stack>
    </>
  );
}
