import ConfirmDialog from "app/shared/components/ConfirmDialog";
import PageHeading from "app/shared/components/PageHeading";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, Button, MenuItem, Stack, TextField } from "@mui/material";
import Loader from "app/shared/components/Loader";
import { masterGroups, masterTypes, masterLink, memberTypes } from "./directoryCatalog";
import "./MasterEntryPage.css";
import StudentImport from "./StudentImport";
import RecordPhoto from "./RecordPhoto";
import DataTable from "app/shared/components/DataTable";
import { deleteRequest, getRequest, postRequest, putRequest } from "app/shared/services/httpService";

const contentTypes = ["website-content", "front-banner", "administration", "e-paper", "social-media-maps"];
const person = {
  fatherName: "Father’s name", dateOfBirth: "Date of birth", bloodGroup: "Blood group",
  phone: "Phone", email: "Email", identityNumber: "Identity number",
};
const fields = {
  students: {
    ...person, session: "Session", studentType: "Student type",
    className: "Class", subject: "Subject", semester: "Semester", rollNumber: "Roll number",
    motherName: "Mother’s name", caste: "Caste", gender: "Gender", disability: "Disability",
    permanentAddress: "Permanent address",
  },
  employees: {
    ...person, staffType: "Staff type", designation: "Designation",
    joiningDate: "Joining date", specialization: "Specialization", department: "Department", education: "Education",
  },
};

const optionTypes = {
  bloodGroup: "blood-groups", session: "sessions", studentType: "student-types",
  className: "classes", subject: "subjects", semester: "semesters", caste: "castes",
  gender: "genders", disability: "disability-options",
};
const address = { country: "Country", pinCode: "Pincode", state: "State", cityDistrict: "City / District" };

function DirectoryField({ name, label, existing, options, busy }) {
  const type = optionTypes[name];
  const value = existing[name] || "";
  const common = { name, label, defaultValue: value, disabled: busy };
  if (type) {
    const choices = [...new Set([...(options?.[type] || []), value].filter(Boolean))];
    return (
      <TextField {...common} select slotProps={{ inputLabel: { shrink: true } }}>
        <MenuItem value="">Not specified</MenuItem>
        {choices.map((choice) => <MenuItem key={choice} value={choice}>{choice}</MenuItem>)}
      </TextField>
    );
  }
  return (
    <TextField {...common} fullWidth required={name === "name"}
      multiline={["address", "permanentAddress", "content"].includes(name)}
      minRows={["address", "permanentAddress", "content"].includes(name) ? 2 : undefined}
      type={["dateOfBirth", "joiningDate"].includes(name) ? "date" : name === "email" ? "email" : "text"}
      slotProps={{ inputLabel: { shrink: true } }}
    />
  );
}

export default function DirectoryPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = params.get("type");
  const master = Object.hasOwn(masterTypes, initial) ? masterTypes[initial] : null;
  const type = (master || initial === "employees") ? initial : "students";
  const group = master && masterGroups.find(({ label }) => label === master.group);
  const [items, setItems] = useState([]);
  const [showImport, setShowImport] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState(null);
  const [editing, setEditing] = useState(null);
  const [options, setOptions] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState("");
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const url = `/library-records/${type}`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadFailed(false);
    setError("");
    getRequest(url).then(
      ({ data }) => { if (active) setItems(data); },
      (failure) => {
        if (active) {
          setError(failure.message);
          setLoadFailed(true);
        }
      }
    ).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [url, loadAttempt]);

  const needsOptions = Boolean(editing && fields[type] && !options);
  useEffect(() => {
    if (!needsOptions) return;
    let active = true;
    setLoadingOptions(true);
    setOptionsError("");
    postRequest("/library-records/member-options/initialize").then(
      ({ data }) => { if (active) { setOptions(data.data); setLoadingOptions(false); } },
      (failure) => { if (active) { setOptionsError(failure.message); setLoadingOptions(false); } }
    );
    return () => { active = false; };
  }, [needsOptions, optionsAttempt]);

  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(event.currentTarget)].filter(([, value]) => value.trim())
    );
    setBusy(true);
    setError("");
    try {
      if (editing._id) await putRequest(`${url}/${editing._id}`, values);
      else await postRequest(url, values);
      setItems((await getRequest(url)).data);
      setEditing(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(row) {
    setBusy(true);
    setError("");
    try {
      await deleteRequest(`${url}/${row._id}`);
      setPendingRemoval(null);
      setItems((items) => items.filter(({ _id }) => _id !== row._id));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { Header: "Name", accessor: "name" },
    ...(contentTypes.includes(type) ? [{ Header: "Content or URL", accessor: "content" }] : []),
    ...(fields[type] ? [
      { Header: "Library card", accessor: "cardNumber" },
      { Header: "Email", accessor: "email" },
      { Header: "Phone", accessor: "phone" },
    ] : []),
    {
      Header: "Actions", accessor: "action",
      Cell: ({ row }) => (
        <>
          <Button disabled={busy} onClick={() => setEditing(row)}>Edit</Button>
          <Button disabled={busy} color="error" onClick={() => setPendingRemoval(row)}>Remove</Button>
        </>
      ),
    },
  ];

  return (
    <Stack spacing={2}>
      {master && <nav className="directory-context" aria-label="Master Entry location">
        <Link to="/master-entry">Master Entry</Link><span aria-hidden="true">/</span>
        <span>{master.group}</span>
      </nav>}
      <PageHeading title={master?.title || memberTypes[type]} description={master ? undefined : "Library directory"}>
        <Button variant="contained" disabled={busy || loading || loadFailed || Boolean(editing)}
          onClick={() => { setError(""); setEditing({}); }}>Add record</Button>
        {type === "students" && !editing && !loadFailed && <Button variant="outlined" disabled={loading || busy}
          onClick={() => setShowImport((visible) => !visible)}>{showImport ? "Close import" : "Import students from CSV"}</Button>}
      </PageHeading>
      {error && <Alert severity="error">{error}</Alert>}
      <div className="directory-controls">
        <TextField select label={master ? `${master.group} record type` : "Member records"} value={type} disabled={busy}
          onChange={(event) => navigate(masterLink(event.target.value))}>
          {(group?.records || Object.entries(memberTypes)).map(([value, label]) => (
            <MenuItem key={value} value={value}>{label}</MenuItem>
          ))}
        </TextField>
        {loadFailed && <Button onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Retry</Button>}
      </div>
      {editing && (
        <form key={editing._id || "new"} className="ui-panel ui-form" onSubmit={save}>
          <h2 className="module-section-title ui-form-wide">{editing._id ? "Edit record" : "Add record"}</h2>
          {fields[type] && <TextField label="Library card number" value={editing.cardNumber || ""}
            placeholder="Generated on save" helperText={editing.cardNumber ? undefined : "Assigned automatically when you save."}
            slotProps={{ input: { readOnly: true }, inputLabel: { shrink: true } }} />}
          {optionsError && needsOptions && <Alert severity="error" className="ui-form-wide"
            action={<Button onClick={() => setOptionsAttempt((count) => count + 1)}>Retry</Button>}>{optionsError}</Alert>}
          {loadingOptions && needsOptions && <div className="ui-form-wide"><Loader /></div>}
          {Object.entries({ name: "Name", ...fields[type], ...(contentTypes.includes(type) && { content: "Content or URL" }) })
            .filter(([name]) => name !== "permanentAddress").map(([name, label]) => (
              <DirectoryField key={name} name={name} label={label} existing={editing} options={options}
                busy={busy || (needsOptions && Boolean(optionTypes[name]))} />
            ))}
          {fields[type] && <>
            <h3 className="ui-form-wide module-section-title">Address</h3>
            {Object.entries(address).map(([name, label]) => (
              <DirectoryField key={name} name={name} label={label} existing={editing} busy={busy} />
            ))}
            <div className="ui-form-wide"><DirectoryField name="address" label="Street address" existing={editing} busy={busy} /></div>
            {type === "students" && <div className="ui-form-wide">
              <DirectoryField name="permanentAddress" label="Permanent address" existing={editing} busy={busy} />
            </div>}
          </>}
          {editing._id && fields[type] && <div className="ui-form-wide"><RecordPhoto type={type} id={editing._id} hasPhoto={editing.hasPhoto}
            onChange={(hasPhoto) => {
              setItems((previous) => previous.map((item) => item._id === editing._id ? { ...item, hasPhoto } : item));
              setEditing((previous) => ({ ...previous, hasPhoto }));
            }} /></div>}
          <div className="ui-form-actions">
            <Button type="submit" disabled={busy || needsOptions} variant="contained">Save</Button>
            <Button type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      )}
      {type === "students" && !editing && showImport && (
        <StudentImport onImport={async () => setItems((await getRequest(url)).data)} />
      )}
      <ConfirmDialog open={Boolean(pendingRemoval)} title="Remove record" message={pendingRemoval && `Remove “${pendingRemoval.name}” from the directory?`}
        action="Remove record" busy={busy} onClose={() => setPendingRemoval(null)} onConfirm={() => remove(pendingRemoval)} />
      {loading ? <Loader /> : !loadFailed && <DataTable key={type} columns={columns}
        data={items.map(({ _id, values, hasPhoto }) => ({ _id, ...values, hasPhoto }))} />}
    </Stack>
  );
}
