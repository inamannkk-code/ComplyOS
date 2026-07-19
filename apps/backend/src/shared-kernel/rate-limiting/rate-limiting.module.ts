import { Module, Global } from '@nestjs/common';
import { RateLimiterGuard } from './rate-limiter.guard';

@Global()
@Module({
  providers: [RateLimiterGuard],
  exports: [RateLimiterGuard],
})
export class RateLimitingModule {}
