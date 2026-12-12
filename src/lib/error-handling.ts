import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { type Response } from "express";
import { ZodError } from "zod";
import { winstonlogger } from "../common/format.logger.js";
import { Prisma } from "../generated/client.js";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();

    // 1. HTTP Exception
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      const errors =
        typeof exceptionResponse === "string"
          ? exceptionResponse
          : exceptionResponse;

      return response.status(status).json({
        errors,
      });
    }

    // 2. Zod Validation Error
    if (exception instanceof ZodError) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        errors: exception.issues,
      });
    }

    // 3. Invalid JSON Body
    if (exception instanceof SyntaxError) {
      return response.status(HttpStatus.BAD_REQUEST).json({
        errors: "Invalid JSON Body",
      });
    }

    // 4. Prisma Error
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        return response.status(HttpStatus.CONFLICT).json({
          errors: "There is a unique constraint violation",
        });
      }

      winstonlogger.error(
        `[Prisma ${exception.code}] ${exception.message}\n${exception.stack ?? ""}`,
      );

      return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        errors: "Internal Server Error",
      });
    }

    // 5. Unknown Error
    if (exception instanceof Error) {
      winstonlogger.error(
        `${exception.name}: ${exception.message}\n${exception.stack ?? ""}`,
      );
    } else {
      winstonlogger.error(`Unknown error: ${String(exception)}`);
    }

    // 6. Fallback
    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      errors: "Internal Server Error",
    });
  }
}
