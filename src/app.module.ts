import {
  Module,
  RequestMethod,
  type MiddlewareConsumer,
  type NestModule,
} from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthModule } from "./auth/auth.module.js";
import { BalitaModule } from "./balita/balita.module.js";
import { CommonModule } from "./common/common.module.js";
import { LogMiddleware } from "./common/log/log.middleware.js";
import { DewasaModule } from "./dewasa/dewasa.module.js";
import { LansiaModule } from "./lansia/lansia.module.js";
import { PraSekolahModule } from "./pra_sekolah/pra_sekolah.module.js";
import { RemajaModule } from "./remaja/remaja.module.js";
import { TokenModule } from "./token/token.module.js";
import { WargaModule } from "./warga/warga.module.js";

@Module({
  imports: [
    AuthModule,
    JwtModule.register({}),
    CommonModule,
    WargaModule,
    BalitaModule,
    PraSekolahModule,
    TokenModule,
    DewasaModule,
    RemajaModule,
    LansiaModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LogMiddleware).forRoutes({
      path: "/api/*path",
      method: RequestMethod.ALL,
    });
  }
}
