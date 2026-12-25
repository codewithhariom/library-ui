import React from "react";
import { Alert, Button } from "@mui/material";
import { Link } from "react-router-dom";
import PageHeading from "app/shared/components/PageHeading";
import DashboardCharts from "../components/DashboardCharts";
import { getRequest } from "app/shared/services/httpService";
import DashboardSummary from "../components/DashboardSummary";
import MainContent from "../components/MainContent";
import BookDetailsPanel from "../components/BookDetailsPanel";

export default function DashboardPage() {
    const [selectedBook, setSelectedBook] = React.useState(null);

    const [catalog, setCatalog] = React.useState(null);
    const [catalogError, setCatalogError] = React.useState("");
    const [totals, setTotals] = React.useState(null);
    const [error, setError] = React.useState("");
    React.useEffect(() => {
        let active = true;
        getRequest("/reports/totals").then(
            ({ data }) => { if (active) setTotals(data); },
            (failure) => { if (active) setError(failure.message); }
        );
        getRequest("/book").then(
            ({ data }) => {
                if (active) setCatalog([...data.data].sort((first, second) =>
                    (second.createdAt || "").localeCompare(first.createdAt || "")
                ));
            },
            (failure) => { if (active) setCatalogError(failure.message); }
        );
        return () => { active = false; };
    }, []);

    const handleBookSelect = (book) => {
        setSelectedBook(book);
    };

    return (
        <>
            <PageHeading title="Dashboard">
                <Button component={Link} to="/issue-return" variant="contained">Issue / Return</Button>
            </PageHeading>
            <div className="ui-stack">
            {error && <Alert severity="error">{error}</Alert>}
            <DashboardSummary totals={totals} />
            <DashboardCharts totals={totals} />
            {catalogError && <Alert severity="error">{catalogError}</Alert>}
            {catalog && <MainContent books={catalog} onBookSelect={handleBookSelect} />}
            {selectedBook && <BookDetailsPanel book={selectedBook} onClose={() => setSelectedBook(null)} />}
            </div>
        </>
    );
}
