import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { CommonModule } from "../common/common.module.js";
import { RemajaController } from "./remaja.controller.js";
import { RemajaService } from "./remaja.service.js";

@Module({
  imports: [JwtModule.register({}), CommonModule],
  controllers: [RemajaController],
  providers: [RemajaService],
})
export class RemajaModule {}
