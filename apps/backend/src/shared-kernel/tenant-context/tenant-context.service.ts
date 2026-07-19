import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

export interface TenantStore {
  tenantId?: string;
  userId?: string;
}

@Injectable()
export class TenantContextService {
  private static readonly storage = new AsyncLocalStorage<TenantStore>();

  run(store: TenantStore, callback: () => void) {
    TenantContextService.storage.run(store, callback);
  }

  getStore(): TenantStore | undefined {
    return TenantContextService.storage.getStore();
  }

  getTenantId(): string | undefined {
    return this.getStore()?.tenantId;
  }

  getUserId(): string | undefined {
    return this.getStore()?.userId;
  }
}
