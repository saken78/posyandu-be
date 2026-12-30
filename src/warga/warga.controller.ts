import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ZodValidationPipe } from "../auth/zod-validation.pipe.js";
import { CookiesChecker } from "../common/auth-guard.js";
import { jsonCreated, jsonList, jsonOK } from "../lib/response.js";
import {
  CreateWargaSchema,
  SearchWargaSchema,
  UpdateWargaSchema,
  WargaResponse,
  type CreateWargaRequest,
  type SearchWargaQuery,
  type UpdateWargaRequest,
} from "./warga.model.js";
import { WargaService } from "./warga.service.js";

@Controller()
export class WargaController {
  constructor(private readonly wargaService: WargaService) {}

  @Post("/warga")
  @UseGuards(CookiesChecker)
  async addWarga(
    @Body(new ZodValidationPipe(CreateWargaSchema)) request: CreateWargaRequest,
  ): Promise<{ data: WargaResponse }> {
    const result = await this.wargaService.create(request);
    return jsonCreated(result);
  }

  @Get("/warga")
  @UseGuards(CookiesChecker)
  async search(
    @Query(new ZodValidationPipe(SearchWargaSchema)) query: SearchWargaQuery,
  ) {
    const result = await this.wargaService.search(query);
    return jsonList(result);
  }

  @Get("/warga/:nik")
  @UseGuards(CookiesChecker)
  async getByNIK(@Param("nik") nik: string): Promise<{ data: WargaResponse }> {
    const result = await this.wargaService.getByNIK(nik);
    return jsonOK(result);
  }

  @Patch("/warga/:nik")
  @UseGuards(CookiesChecker)
  async updateWarga(
    @Param("nik") nik: string,
    @Body(new ZodValidationPipe(UpdateWargaSchema)) request: UpdateWargaRequest,
  ) {
    const result = await this.wargaService.updateWarga(nik, request);
    return jsonOK(result);
  }

  @Delete("/warga/:id")
  @UseGuards(CookiesChecker)
  async deleteWarga(
    @Param("id") id: string,
  ): Promise<{ data: { message: string } }> {
    const result = await this.wargaService.deleteWarga(id);
    return jsonOK(result);
  }
}
