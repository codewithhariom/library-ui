import { useState } from "react";
import { Link } from "react-router-dom";
import { TextField } from "@mui/material";
import PageHeading from "app/shared/components/PageHeading";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import { masterGroups, masterLink } from "./directoryCatalog";
import "./MasterEntryPage.css";

export default function MasterEntryPage() {
  const [search, setSearch] = useState("");
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const groups = masterGroups.map(({ label, records }) => ({
    label,
    records: records.filter(([, title]) => words.every((word) =>
      `${label} ${title}`.toLowerCase().includes(word))),
  })).filter(({ records }) => records.length);

  return (
    <>
      <PageHeading title="Master Entry" description="Find and manage the reference records used across the library." />
      <div className="master-search">
        <TextField label="Search Master Entry" value={search} onChange={(event) => setSearch(event.target.value)} fullWidth />
      </div>
      <div aria-live="polite" className="master-groups">
        {groups.map(({ label, records }) => (
          <section className="ui-panel master-group" key={label} aria-label={label}>
            <h2 className="module-section-title">{label}</h2>
            <ul>
              {records.map(([type, title]) => (
                <li key={type}><Link to={masterLink(type)}>{title}<InterfaceIcon name="chevron" /></Link></li>
              ))}
            </ul>
          </section>
        ))}
        {!groups.length && <p className="ui-empty">No entries match your search.</p>}
      </div>
    </>
  );
}
