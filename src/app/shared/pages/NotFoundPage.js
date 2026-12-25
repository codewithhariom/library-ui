import { Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="ui-empty" style={{ maxWidth: 480, margin: "12vh auto 0" }}>
      <h1>Page not found</h1>
      <p>Check the address or return to the dashboard.</p>
      <Button component={Link} to="/" variant="contained">Back to dashboard</Button>
    </main>
  );
}
