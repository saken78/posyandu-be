import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { CommonModule } from "../common/common.module.js";
import { IbuHamilController } from "./ibu_hamil.controller.js";
import { IbuHamilService } from "./ibu_hamil.service.js";

@Module({
  imports: [JwtModule.register({}), CommonModule],
  controllers: [IbuHamilController],
  providers: [IbuHamilService],
})
export class IbuHamilModule {}
