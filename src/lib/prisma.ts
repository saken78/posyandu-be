import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "./env.js";
import { PrismaClient } from "../generated/client.js";
import { winstonlogger } from "../common/format.logger.js";

const adapter = new PrismaMariaDb({
  host: env.DATABASE_HOST,
  user: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
  database: env.DATABASE_NAME,
  connectionLimit: 5,
});

const prisma = new PrismaClient({
  adapter: adapter,
  log: [
    {
      emit: "event",
      level: "query",
    },
    {
      emit: "event",
      level: "error",
    },
    {
      emit: "event",
      level: "info",
    },
    {
      emit: "event",
      level: "warn",
    },
  ],
});

prisma.$on("query", (e) => {
  winstonlogger.info(e);
});

prisma.$on("error", (e) => {
  winstonlogger.error(e);
});

prisma.$on("info", (e) => {
  winstonlogger.info(e);
});

prisma.$on("warn", (e) => {
  winstonlogger.warn(e);
});

export { prisma };
