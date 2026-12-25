const paths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  book: "M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14 M8 7h8 M8 11h5",
  layers: "m12 3 9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  issue: "M4 19V5a2 2 0 0 1 2-2h9v5 M10 12h11m-4-4 4 4-4 4 M4 19a2 2 0 0 1 2-2h7m-7 4h13",
  returned: "M9 10l-5 5 5 5 M4 15h11a5 5 0 0 0 0-10h-3",
  view: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  edit: "m13 6 5 5 M4 20l4-1 12-12-4-4L4 15l-1 5z",
  delete: "M3 6h18 M8 6V3h8v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7",
  check: "M9 3h6v3H9z M8 5H5v16h14V5h-3 M8 13l3 3 5-6",
  card: "M3 5h18v14H3z M3 9h18 M7 14h4 M15 14h2",
  users: "M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2 M16 4a3 3 0 0 1 0 6 M18 14a4 4 0 0 1 3 4v2 M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  user: "M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  missing: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z M9 9l6 6 M15 9l-6 6",
  student: "m2 10 10-5 10 5-10 5-10-5z M6 12v5c3 3 9 3 12 0v-5 M22 10v6",
  document: "M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h6",
  employee: "M4 8h16v13H4z M9 8V5h6v3 M4 13h16 M10 13v2h4v-2",
  chart: "M4 4v16h16 M8 16v-4 M13 16V8 M18 16v-6",
  bell: "M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3z M10 20a2 2 0 0 0 4 0",
  log: "M10 4H5v16h5 M9 12h11m-4-4 4 4-4 4",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z m-2 5 5 5",
  chevron: "m6 9 6 6 6-6",
};

export default function InterfaceIcon({ name, className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
