import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditLogMiddleware implements NestMiddleware {
  constructor(private readonly prisma: PrismaService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const writeMethods = ['POST', 'PUT', 'DELETE'];

    // Process write actions asynchronously
    if (writeMethods.includes(req.method)) {
      const tenantId =
        (req.headers['x-tenant-id'] as string) || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
      const userId = (req.headers['x-user-id'] as string) || undefined;
      const action = req.method;
      const resource = req.baseUrl || req.originalUrl || req.url;
      const ipAddress = req.ip || req.socket.remoteAddress || null;
      const userAgent = req.headers['user-agent'] || null;

      // Filter out passwords and keys before snapshotting
      let snapshot = {
        ...req.body,
        _attribution: 'Product of Craact Technologies (OPC) Private Limited',
      };
      if (snapshot.password) snapshot.password = '[REDACTED]';
      if (snapshot.passwordHash) snapshot.passwordHash = '[REDACTED]';
      if (snapshot.apiCredentials) snapshot.apiCredentials = '[REDACTED]';

      // Non-blocking log persistence
      this.prisma.systemAuditLog
        .create({
          data: {
            tenantId,
            userId,
            action,
            resource,
            ipAddress,
            userAgent,
            payloadSnapshot: snapshot,
          },
        })
        .catch((err: any) => {
          console.error('Asynchronous system audit log persistence error:', err);
        });
    }

    next();
  }
}
