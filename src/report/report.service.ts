import { Inject, Injectable } from "@nestjs/common";
import { WINSTON_MODULE_PROVIDER } from "nest-winston";
import type { Logger } from "winston";
import { renderExcel } from "./renderer/excel.renderer.js";
import type {
  RenderedReport,
  ReportDataset,
  ReportModelQuery,
} from "./report.model.js";
import { ReportQuery as ReportQueryProvider } from "./report.query.js";

@Injectable()
export class ReportService {
  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private logger: Logger,
    private readonly reportQuery: ReportQueryProvider,
  ) {}

  async buildDataset(
    query: ReportModelQuery,
    generatedBy: string | null,
  ): Promise<ReportDataset> {
    this.logger.info("ReportService-buildDatase: executed...");
    const rowsByKategori = await this.reportQuery.collectByKategori(query);
    const semuaBaris = Object.values(rowsByKategori).flat();

    const per_kategori: Record<string, number> = {};
    for (const [kategori, rows] of Object.entries(rowsByKategori)) {
      per_kategori[kategori] = rows.length;
    }

    return {
      filter: query,
      generated_at: new Date(),
      generated_by: generatedBy,
      summary: {
        total_warga: new Set(semuaBaris.map((r) => r.nik)).size,
        total_pemeriksaan: semuaBaris.length,
        per_kategori,
      },
      rowsByKategori,
    };
  }

  async generateExcel(
    query: ReportModelQuery,
    generatedBy: string | null,
  ): Promise<RenderedReport> {
    const dataset = await this.buildDataset(query, generatedBy);
    return {
      filename: this.filename(query),
      contentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer: await renderExcel(dataset),
    };
  }

  private filename(query: ReportModelQuery): string {
    const periode = (query.periode_survey ?? "semua").replace(
      /[^a-zA-Z0-9_-]/g,
      "_",
    );
    const kategori = (query.kategori ?? "semua").replace(
      /[^a-zA-Z0-9_-]/g,
      "_",
    );
    return `laporan-posyandu-${kategori}-${periode}.xlsx`;
  }
}
