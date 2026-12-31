import { Controller, Get, UseGuards } from "@nestjs/common";
import { DashboardService } from "./dashboard.service.js";
import { jsonOK } from "../lib/response.js";
import { CookiesChecker } from "../common/auth-guard.js";

@Controller()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("/dashboard/total-balita")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanBalita() {
    const result = await this.dashboardService.totalPemeriksaanBalita();
    return jsonOK(result);
  }

  @Get("/dashboard/total-prasekolah")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanPraSekolah() {
    const result = await this.dashboardService.totalPemeriksaanPraSekolah();
    return jsonOK(result);
  }

  @Get("/dashboard/total-dewasa")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanDewasa() {
    const result = await this.dashboardService.totalPemeriksaanDewasa();
    return jsonOK(result);
  }

  @Get("/dashboard/total-remaja")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanRemaja() {
    const result = await this.dashboardService.totalPemeriksaanRemaja();
    return jsonOK(result);
  }

  @Get("/dashboard/total-lansia")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanLansia() {
    const result = await this.dashboardService.totalPemeriksaanLansia();
    return jsonOK(result);
  }

  @Get("/dashboard/total-ibuhamil")
  @UseGuards(CookiesChecker)
  async totalPemeriksaanIbuhamil() {
    const result = await this.dashboardService.totalPemeriksaanIbuHamil();
    return jsonOK(result);
  }

  @Get("/dashboard/total-warga")
  @UseGuards(CookiesChecker)
  async totalWarga() {
    const result = await this.dashboardService.totalWarga();
    return jsonOK(result);
  }
}
