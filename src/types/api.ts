export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: any;
}

export interface PaginatedResponse<T> {
  success: true;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiError {
  success: false;
  message: string;
  error?: {
    code: string;
    details?: any;
  };
}
