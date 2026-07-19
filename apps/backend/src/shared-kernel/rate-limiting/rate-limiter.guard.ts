import {
  CanActivate,
  ExecutionContext,
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { RedisService } from '../cache/redis.service';

@Injectable()
export class RateLimiterGuard implements CanActivate {
  constructor(private readonly redisService: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.headers['x-forwarded-for'] || '127.0.0.1';
    const key = `ratelimit:${ip}`;

    const limit = 100;
    const windowSeconds = 60;

    const currentString = await this.redisService.get(key);
    const current = currentString ? parseInt(currentString, 10) : 0;

    if (current >= limit) {
      throw new HttpException(
        'Too Many Requests. Rate limit exceeded.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    await this.redisService.set(key, (current + 1).toString(), windowSeconds);
    return true;
  }
}
