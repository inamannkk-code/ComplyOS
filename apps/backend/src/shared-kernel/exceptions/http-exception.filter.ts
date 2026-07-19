import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProblemDetailsError } from '@complyos/shared-types';
import { DomainException } from './domain-exception';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred on the server.';
    let code = 'INTERNAL_SERVER_ERROR';
    let invalidParams: { name: string; reason: string }[] | undefined;

    if (exception instanceof DomainException) {
      status = exception.status;
      title = 'Business Rule Violation';
      detail = exception.message;
      code = exception.code;
      invalidParams = exception.invalidParams;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resPayload = exception.getResponse();
      title = exception.name || 'HTTP Error';
      code = `HTTP_${status}`;

      if (typeof resPayload === 'string') {
        detail = resPayload;
      } else if (typeof resPayload === 'object' && resPayload !== null) {
        detail = (resPayload as any).message || JSON.stringify(resPayload);
        if (Array.isArray((resPayload as any).message)) {
          invalidParams = (resPayload as any).message.map((msg: string) => {
            const parts = msg.split(' ');
            return { name: parts[0] || 'field', reason: msg };
          });
        }
      }
    } else if (exception instanceof Error) {
      detail = exception.message;
      if (process.env.NODE_ENV !== 'production') {
        title = exception.name || title;
      }
    }

    const problemDetail: ProblemDetailsError = {
      type: `https://api.complyos.com/errors/${code.toLowerCase().replace(/_/g, '-')}`,
      title,
      status,
      detail,
      instance: request.url,
      code,
      invalidParams,
    };

    response.status(status).json(problemDetail);
  }
}
