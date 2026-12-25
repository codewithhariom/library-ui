export const masterGroups = [
  { label: "Academic", records: [
    ["sessions", "Sessions"], ["subjects", "Subjects"], ["classes", "Classes / Courses"], ["levels", "Levels"],
    ["student-types", "Student types"], ["semesters", "Semesters"],
  ] },
  { label: "Catalog", records: [
    ["authors", "Authors"], ["publishers", "Publishers"], ["categories", "Categories"],
    ["editions", "Editions"], ["book-types", "Book types"], ["sources", "Sources"],
  ] },
  { label: "Staff", records: [
    ["designations", "Designations"], ["appointment-types", "Nature of appointment"],
  ] },
  { label: "Library Settings", records: [
    ["settings", "Library settings"], ["blood-groups", "Blood groups"], ["castes", "Castes"],
    ["genders", "Genders"], ["disability-options", "Disability options"],
  ] },
  { label: "Website", records: [
    ["website-content", "Website content"], ["front-banner", "Front banner"], ["administration", "Our administration"],
    ["e-paper", "E-paper"], ["social-media-maps", "Social media & Google Map"],
  ] },
];

export const memberTypes = { students: "Students", employees: "Employees" };

export const masterTypes = Object.fromEntries(
  masterGroups.flatMap(({ label, records }) =>
    records.filter(([type]) => type !== "settings").map(([type, title]) => [type, { group: label, title }]))
);

export function masterLink(type) {
  return type === "settings" ? "/settings" : `/directory?type=${type}`;
}
