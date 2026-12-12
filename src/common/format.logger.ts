import winston, { format } from "winston";
const { printf } = format;

export const myFormat = printf(({ level, message, label, timestamp }) => {
  return `${timestamp} [${label}] ${level}: ${message}`;
});

export const winstonlogger = winston.createLogger({
  level: "debug",
  format: winston.format.combine(
    winston.format.label({ label: "LOGGER" }),
    winston.format.timestamp(),
    winston.format.colorize({ all: true }),
    myFormat,
  ),
  transports: [new winston.transports.Console()],
});
