export function parseCsvRows(content) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let position = 0; position < content.length; position += 1) {
    const char = content[position];
    if (quoted && char === '"' && content[position + 1] === '"') {
      field += '"';
      position += 1;
    } else if (char === '"' && (quoted || !field)) {
      quoted = !quoted;
    } else if (!quoted && [",", "\r", "\n"].includes(char)) {
      row.push(field);
      field = "";
      if (char !== ",") {
        rows.push(row);
        row = [];
        if (char === "\r" && content[position + 1] === "\n") position += 1;
      }
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error("The CSV contains an unclosed quote.");
  if (row.length || field) rows.push([...row, field]);
  return rows.filter((cells) => cells.some((value) => value.trim()));
}
