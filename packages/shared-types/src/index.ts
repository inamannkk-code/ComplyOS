export interface ApiResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export interface UserSessionPayload {
  userId: string;
  tenantId: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface ErrorResponseDetail {
  name: string;
  reason: string;
}

export interface ProblemDetailsError {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  code: string;
  invalidParams?: ErrorResponseDetail[];
}
