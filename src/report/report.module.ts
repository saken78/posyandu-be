import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { CommonModule } from "../common/common.module.js";
import { ReportController } from "./report.controller.js";
import { ReportQuery } from "./report.query.js";
import { ReportService } from "./report.service.js";

@Module({
  imports: [JwtModule.register({}), CommonModule],
  controllers: [ReportController],
  providers: [ReportService, ReportQuery],
})
export class ReportModule {}
