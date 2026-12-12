import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { SECRET } from "../lib/secret.js";
import type { JWTPayload } from "../token/token.model.js";
import { prisma } from "../lib/prisma.js";

@Injectable()
export class CookiesChecker implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const access_token = req?.signedCookies?.access_token;

    const secret = SECRET;

    if (!secret) {
      throw new HttpException("Secret not found", HttpStatus.NOT_FOUND);
    }

    if (!access_token) {
      throw new HttpException("CookiesChecker: access token not found", 401);
    }

    // verify token and get JWT payload
    const payload: JWTPayload = await this.jwtService.verify(access_token, {
      secret: SECRET,
      algorithms: ["HS256"],
    });

    if (!payload) {
      throw new HttpException("AdminGuard: Forbidden user", 403);
    }

    const user = await prisma.users.findUnique({
      where: {
        id: payload.sub,
      },
      select: {
        token_version: true,
      },
    });

    if (!user || user.token_version !== payload.token_version) {
      throw new HttpException(
        "Invalid or revoked token",
        HttpStatus.UNAUTHORIZED,
      );
    }

    req.user = {
      id: payload.sub,
      username: payload.email,
      fullname: payload.fullname,
    };

    return true;
  }
}
