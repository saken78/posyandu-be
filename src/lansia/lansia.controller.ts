import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ZodValidationPipe } from "../auth/zod-validation.pipe.js";
import { CookiesChecker } from "../common/auth-guard.js";
import { jsonCreated, jsonList, jsonOk } from "../lib/response.js";
import {
  CreatePeriksaLansiaSchema,
  SearchPeriksaLansiaSchema,
  type CreatePeriksaLansiaRequest,
  type SearchPeriksaLansiaQuery,
} from "./lansia.model.js";
import { LansiaService } from "./lansia.service.js";

@Controller()
export class LansiaController {
  constructor(private readonly lansiaService: LansiaService) {}

  @Post("/lansia/:nik/screening")
  @UseGuards(CookiesChecker)
  async createScreening(
    @Param("nik") nik: string,
    @Body(new ZodValidationPipe(CreatePeriksaLansiaSchema))
    request: CreatePeriksaLansiaRequest,
  ) {
    const result = await this.lansiaService.createScreening(nik, request);
    return jsonCreated(result);
  }

  @Get("/lansia")
  @UseGuards(CookiesChecker)
  async getAll(
    @Query(new ZodValidationPipe(SearchPeriksaLansiaSchema))
    query: SearchPeriksaLansiaQuery,
  ) {
    const result = await this.lansiaService.getAll(query);
    return jsonList(result);
  }

  @Delete("/lansia/screening/:id")
  @UseGuards(CookiesChecker)
  async deleteScreening(
    @Param("id") id: string,
  ): Promise<{ data: { message: string } }> {
    const result = await this.lansiaService.deleteScreening(id);
    return jsonOk(result);
  }
}
