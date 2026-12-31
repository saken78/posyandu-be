import { Injectable } from "@nestjs/common";
import { prisma } from "../lib/prisma.js";

@Injectable()
export class DashboardService {
  constructor() {}

  async totalPemeriksaanBalita(): Promise<number> {
    const data = await prisma.periksa_balita.count();
    return data;
  }

  async totalPemeriksaanPraSekolah(): Promise<number> {
    const data = await prisma.periksa_pra_sekolah.count();
    return data;
  }

  async totalPemeriksaanDewasa(): Promise<number> {
    const data = await prisma.periksa_dewasa.count();
    return data;
  }

  async totalPemeriksaanLansia(): Promise<number> {
    const data = await prisma.periksa_lansia.count();
    return data;
  }

  async totalPemeriksaanRemaja(): Promise<number> {
    const data = await prisma.periksa_remaja.count();
    return data;
  }

  async totalPemeriksaanIbuHamil(): Promise<number> {
    const data = await prisma.periksa_ibu_hamil.count();
    return data;
  }

  async totalWarga(): Promise<number> {
    const data = await prisma.warga.count();
    return data;
  }
}
