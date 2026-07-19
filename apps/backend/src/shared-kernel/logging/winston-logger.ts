import { LoggerService, Injectable } from '@nestjs/common';
import * as winston from 'winston';

@Injectable()
export class WinstonLogger implements LoggerService {
  private readonly logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger({
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, context, ...meta }) => {
              const ctx = context ? ` [${context}]` : '';
              const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
              return `${timestamp} ${level}:${ctx} ${message}${metaString}`;
            }),
          ),
        }),
      ],
    });
  }

  log(message: string, context?: string, ...meta: unknown[]) {
    this.logger.info(message, { context, ...meta });
  }

  error(message: string, trace?: string, context?: string, ...meta: unknown[]) {
    this.logger.error(message, { trace, context, ...meta });
  }

  warn(message: string, context?: string, ...meta: unknown[]) {
    this.logger.warn(message, { context, ...meta });
  }

  debug(message: string, context?: string, ...meta: unknown[]) {
    this.logger.debug(message, { context, ...meta });
  }

  verbose(message: string, context?: string, ...meta: unknown[]) {
    this.logger.verbose(message, { context, ...meta });
  }
}
