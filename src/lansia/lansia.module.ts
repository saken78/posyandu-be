import { Module } from "@nestjs/common";
import { LansiaController } from "./lansia.controller.js";
import { LansiaService } from "./lansia.service.js";
import { JwtModule } from "@nestjs/jwt";
import { CommonModule } from "../common/common.module.js";

@Module({
  imports: [JwtModule.register({}), CommonModule],
  controllers: [LansiaController],
  providers: [LansiaService],
})
export class LansiaModule {}
