import * as XLSX from "xlsx";

export function buildWorkbook(rows: Record<string, unknown>[]) {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, sheet, "ISJF Export");

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
