import ExcelJS from "exceljs";
import {
  formatCell,
  KOLOM_PER_KATEGORI,
  type Kolom,
} from "../report.columns.js";
import type { ReportDataset, ReportRow } from "../report.model.js";

function isiBarisRingkasan(
  sheet: ExcelJS.Worksheet,
  dataset: ReportDataset,
): void {
  const f = dataset.filter;
  const baris: Array<[string, string | number]> = [
    ["Judul", "Laporan Posyandu"],
    ["Dicetak", dataset.generated_at.toISOString()],
    ["Petugas", dataset.generated_by ?? "-"],
    ["Kategori", f.kategori ?? "Semua"],
    ["Periode survey", f.periode_survey ?? "Semua"],
    ["Tanggal dari", f.tanggal_dari?.toISOString().slice(0, 10) ?? "-"],
    ["Tanggal sampai", f.tanggal_sampai?.toISOString().slice(0, 10) ?? "-"],
    ["Tipe kunjungan", f.tipe_kunjungan ?? "Semua"],
    ["Pencarian (q)", f.q ?? "-"],
    ["Total warga (unik)", dataset.summary.total_warga],
    ["Total pemeriksaan", dataset.summary.total_pemeriksaan],
  ];

  for (const [kategori, jumlah] of Object.entries(
    dataset.summary.per_kategori,
  )) {
    baris.push([`Jumlah ${kategori}`, jumlah]);
  }

  for (const [label, nilai] of baris) {
    sheet.addRow({ label, nilai });
  }
  sheet.getColumn(1).font = { bold: true };
}

function isiSheetKategori(
  sheet: ExcelJS.Worksheet,
  cols: Kolom[],
  rows: ReportRow[],
): void {
  sheet.columns = cols.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width,
  }));

  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E3A5F" },
  };
  header.alignment = { vertical: "middle", wrapText: true };
  header.height = 28;

  sheet.views = [{ state: "frozen", ySplit: 1 }];
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: cols.length },
  };

  for (const row of rows) {
    const added = sheet.addRow(row);
    for (let i = 0; i < cols.length; i++) {
      const col = cols[i];
      if (!col) continue;
      const cell = added.getCell(i + 1);
      if (col.numFmt) cell.numFmt = col.numFmt;
      const value = row[col.key];
      if (value === null) cell.value = formatCell(value);
    }
  }
}

export async function renderExcel(dataset: ReportDataset): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = dataset.generated_by ?? "Posyandu API";
  workbook.created = dataset.generated_at;

  const ringkasan = workbook.addWorksheet("Ringkasan");
  ringkasan.columns = [
    { header: "Keterangan", key: "label", width: 32 },
    { header: "Nilai", key: "nilai", width: 40 },
  ];
  isiBarisRingkasan(ringkasan, dataset);

  for (const [kategori, rows] of Object.entries(dataset.rowsByKategori)) {
    if (rows.length === 0) continue;
    const cols = KOLOM_PER_KATEGORI[kategori];
    if (!cols) continue;
    const sheet = workbook.addWorksheet(kategori.slice(0, 31));
    isiSheetKategori(sheet, cols, rows);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
