import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule } from './shared-kernel/config/config.module';
import { TerminusModule } from '@nestjs/terminus';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { RedisModule } from './shared-kernel/cache/redis.module';
import { QueueModule } from './shared-kernel/queue/queue.module';
import { AuditModule } from './shared-kernel/audit/audit.module';
import { NotificationModule } from './shared-kernel/notification/notification.module';
import { WebsocketModule } from './shared-kernel/websocket/websocket.module';
import { StorageModule } from './shared-kernel/storage/storage.module';
import { RateLimitingModule } from './shared-kernel/rate-limiting/rate-limiting.module';
import { ObservabilityModule } from './shared-kernel/observability/observability.module';
import { OrgModule } from './master-data/org/org.module';
import { BranchModule } from './master-data/branch/branch.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ClientModule } from './client/client.module';
import { ContactModule } from './contact/contact.module';
import { EngagementModule } from './engagement/engagement.module';
import { TaskModule } from './task/task.module';
import { CalendarModule } from './calendar/calendar.module';
import { ComplianceModule } from './compliance/compliance.module';
import { HrisModule } from './hris/hris.module';
import { GstModule } from './gst/gst.module';
import { IncomeTaxModule } from './incometax/incometax.module';
import { TdsModule } from './tds/tds.module';
import { RocModule } from './roc/roc.module';
import { DmsModule } from './dms/dms.module';
import { BillingModule } from './billing/billing.module';
import { CommunicationModule } from './communication/communication.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { WorkflowModule } from './workflow/workflow.module';
import { ReportingModule } from './reporting/reporting.module';
import { PrismaService } from './shared-kernel/prisma/prisma.service';
import { HealthController } from './shared-kernel/health/health.controller';
import { CorrelationIdMiddleware } from './shared-kernel/middleware/correlation-id.middleware';
import { AuditLogMiddleware } from './shared-kernel/middleware/audit-log.middleware';
import { WinstonLogger } from './shared-kernel/logging/winston-logger';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpExceptionFilter } from './shared-kernel/exceptions/http-exception.filter';
import { TelemetryInterceptor } from './shared-kernel/observability/telemetry.interceptor';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule,
    TerminusModule,
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
    RedisModule,
    QueueModule,
    AuditModule,
    NotificationModule,
    WebsocketModule,
    StorageModule,
    RateLimitingModule,
    ObservabilityModule,
    OrgModule,
    BranchModule,
    DashboardModule,
    ClientModule,
    ContactModule,
    EngagementModule,
    TaskModule,
    CalendarModule,
    ComplianceModule,
    HrisModule,
    GstModule,
    IncomeTaxModule,
    TdsModule,
    RocModule,
    DmsModule,
    BillingModule,
    CommunicationModule,
    WorkflowModule,
    ReportingModule,
    AuthModule,
    SuperAdminModule,
  ],
  controllers: [HealthController],
  providers: [
    PrismaService,
    WinstonLogger,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TelemetryInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CorrelationIdMiddleware, AuditLogMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
