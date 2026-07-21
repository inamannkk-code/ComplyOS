import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccessControlGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const tenantIdHeader = request.headers['x-tenant-id'];
    const userIdHeader = request.headers['x-user-id'];

    if (!tenantIdHeader || !userIdHeader) {
      throw new UnauthorizedException('Tenant context or User context header is missing');
    }

    // Fetch user details including active roles
    const user = await this.prisma.user.findFirst({
      where: { id: userIdHeader, status: 'ACTIVE' },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Authenticated user not found or inactive');
    }

    const primaryRole = user.userRoles[0]?.role?.name || 'Client';

    // 1. Super Admin bypasses all checks
    if (primaryRole === 'Super Admin') {
      return true;
    }

    // 2. Tenant Isolation Guard: Ensure user matches active tenant scope
    if (user.tenantId !== tenantIdHeader) {
      throw new ForbiddenException('Cross-tenant data access is strictly forbidden');
    }

    // 3. ABAC Checks: Staff client visibility isolation
    if (primaryRole === 'Staff') {
      const clientId = request.params.id;

      // If accessing a specific client resource, verify employee assignment
      if (clientId && request.url.includes('/clients/')) {
        const assignment = await this.prisma.clientAssignment.findFirst({
          where: {
            tenantId: tenantIdHeader,
            clientId,
            userId: userIdHeader,
          },
        });

        if (!assignment) {
          throw new ForbiddenException(
            'Access denied: You are not assigned to this client workspace',
          );
        }
      }
    }

    return true;
  }
}
