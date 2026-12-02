import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ZodValidationPipe } from "../auth/zod-validation.pipe.js";
import { CookiesChecker } from "../common/auth-guard.js";
import {
  CreatePeriksaRemajaSchema,
  type CreatePeriksaRemajaRequest,
} from "./remaja.model.js";
import { RemajaService } from "./remaja.service.js";
import { jsonCreated } from "../lib/response.js";

@Controller()
export class RemajaController {
  constructor(private readonly remajaService: RemajaService) {}

  @Post("/remaja/:nik/screening")
  @UseGuards(CookiesChecker)
  async createScreening(
    @Param("nik") nik: string,
    @Body(new ZodValidationPipe(CreatePeriksaRemajaSchema))
    request: CreatePeriksaRemajaRequest,
  ) {
    const result = await this.remajaService.createScreening(nik, request);
    return jsonCreated(result);
  }
}
