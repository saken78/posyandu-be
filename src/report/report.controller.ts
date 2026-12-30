import { Controller, Get, Query, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { ZodValidationPipe } from "../auth/zod-validation.pipe.js";
import { CookiesChecker } from "../common/auth-guard.js";
import { jsonOk } from "../lib/response.js";
import {
  ReportQuerySchema,
  type ReportModelQuery,
  type RenderedReport,
} from "./report.model.js";
import { ReportService } from "./report.service.js";

type AuthRequest = Request & {
  user?: { id?: string; username?: string; fullname?: string | null };
};

@Controller()
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  private getGeneratedBy(req: AuthRequest): string | null {
    return req.user?.fullname ?? null;
  }

  @Get("/report/data")
  @UseGuards(CookiesChecker)
  async data(
    @Req() req: AuthRequest,
    @Query(new ZodValidationPipe(ReportQuerySchema)) query: ReportModelQuery,
  ) {
    const dataset = await this.reportService.buildDataset(
      query,
      this.getGeneratedBy(req),
    );
    return jsonOk(dataset);
  }

  @Get("/report/excel")
  @UseGuards(CookiesChecker)
  async exportExcel(
    @Req() req: AuthRequest,
    @Query(new ZodValidationPipe(ReportQuerySchema)) query: ReportModelQuery,
    @Res() res: Response,
  ): Promise<void> {
    const file: RenderedReport = await this.reportService.generateExcel(
      query,
      this.getGeneratedBy(req),
    );
    res.setHeader("Content-Type", file.contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.filename}"`,
    );
    res.send(file.buffer);
  }
}
