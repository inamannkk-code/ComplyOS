import { Module, Global } from '@nestjs/common';
import { TelemetryInterceptor } from './telemetry.interceptor';
import { WinstonLogger } from '../logging/winston-logger';

@Global()
@Module({
  providers: [TelemetryInterceptor, WinstonLogger],
  exports: [TelemetryInterceptor],
})
export class ObservabilityModule {}
