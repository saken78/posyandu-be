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
  CreatePeriksaIbuHamilSchema,
  SearchPeriksaIbuHamilSchema,
  type CreatePeriksaIbuHamilRequest,
  type SearchPeriksaIbuHamilQuery,
} from "./ibu_hamil.model.js";
import { IbuHamilService } from "./ibu_hamil.service.js";

@Controller()
export class IbuHamilController {
  constructor(private readonly ibuHamilService: IbuHamilService) {}

  @Post("/ibuhamil/:nik/screening")
  @UseGuards(CookiesChecker)
  async createScreening(
    @Param("nik") nik: string,
    @Body(new ZodValidationPipe(CreatePeriksaIbuHamilSchema))
    request: CreatePeriksaIbuHamilRequest,
  ) {
    const result = await this.ibuHamilService.createScreening(nik, request);
    return jsonCreated(result);
  }

  @Get("/ibuhamil")
  @UseGuards(CookiesChecker)
  async getAll(
    @Query(new ZodValidationPipe(SearchPeriksaIbuHamilSchema))
    query: SearchPeriksaIbuHamilQuery,
  ) {
    const result = await this.ibuHamilService.getAll(query);
    return jsonList(result);
  }

  @Delete("/ibuhamil/screening/:id")
  @UseGuards(CookiesChecker)
  async deleteScreening(
    @Param("id") id: string,
  ): Promise<{ data: { message: string } }> {
    const result = await this.ibuHamilService.deleteScreening(id);
    return jsonOk(result);
  }
}
