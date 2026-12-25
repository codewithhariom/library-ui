import { useEffect, useRef, useState } from "react";
import { Alert, Tab, Tabs } from "@mui/material";
import InterfaceIcon from "app/shared/components/InterfaceIcon";
import IssuePanel from "./IssuePanel";
import LoanRegister from "./LoanRegister";
import ReturnPanel from "./ReturnPanel";
import "./IssueReturn.css";

const tabs = [
  { value: "issue", label: "Issue books", icon: "issue" },
  { value: "return", label: "Return books", icon: "returned" },
  { value: "active", label: "Issued Books", icon: "book" },
  { value: "closed", label: "Return History", icon: "document" },
];

export default function IssueReturn() {
  const [revision, setRevision] = useState(0);
  const changed = () => setRevision((value) => value + 1);
  const [tab, setTab] = useState("issue");
  const [issueReceipt, setIssueReceipt] = useState(null);
  const issuedTab = useRef(null);

  useEffect(() => {
    if (issueReceipt) issuedTab.current?.focus();
  }, [issueReceipt]);

  function finishIssue(receipt) {
    setIssueReceipt(receipt);
    changed();
    setTab("active");
  }
  return (
    <>
      <Tabs value={tab} onChange={(_, next) => setTab(next)} aria-label="Circulation workflow" variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile className="circulation-tabs">
        {tabs.map(({ value, label, icon }) => (
          <Tab key={value} label={label} value={value} id={`${value}-tab`} aria-controls={`${value}-panel`}
            ref={value === "active" ? issuedTab : undefined} icon={<InterfaceIcon name={icon} />} iconPosition="start" />
        ))}
      </Tabs>
      <div role="tabpanel" id="issue-panel" aria-labelledby="issue-tab" hidden={tab !== "issue"}>
        <IssuePanel key={issueReceipt?.id} onIssued={finishIssue} />
      </div>
      <div role="tabpanel" id="return-panel" aria-labelledby="return-tab" hidden={tab !== "return"}>
        <ReturnPanel onChanged={changed} />
      </div>
      {["active", "closed"].map((status) => (
        <div key={status} role="tabpanel" id={`${status}-panel`} aria-labelledby={`${status}-tab`} hidden={tab !== status}>
          {tab === "active" && status === "active" && issueReceipt && (
            <Alert severity="success" sx={{ overflowWrap: "anywhere", mb: 1.5 }}>
              Issued {issueReceipt.copies} {issueReceipt.copies === 1 ? "copy" : "copies"}.
              {" "}Issue ID <strong>{issueReceipt.id}</strong> · Issued {issueReceipt.date} · Due {issueReceipt.due}
            </Alert>
          )}
          {tab === status && <LoanRegister status={status} revision={revision} onChanged={changed} />}
        </div>
      ))}
    </>
  );
}
