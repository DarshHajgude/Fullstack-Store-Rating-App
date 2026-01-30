// User types
export interface User {
  id: number;
  name: string;
  email: string;
  address: string;
  role: 'admin' | 'user' | 'store_owner';
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

// Store types
export interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  ownerId: number;
  averageRating?: number;
  totalRatings?: number;
  owner?: User;
  createdAt: string;
  updatedAt: string;
}

export interface StoreListResponse {
  stores: Store[];
  total: number;
  page: number;
  totalPages: number;
}

// Rating types
export interface Rating {
  id: number;
  rating: number;
  userId: number;
  storeId: number;
  user?: User;
  store?: Store;
  createdAt: string;
  updatedAt: string;
}

// API Error types
export interface ApiError {
  message: string;
  errors?: Array<{
    msg: string;
    param: string;
    location: string;
  }>;
}

// Pagination and Filter types
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface StoreFilters extends PaginationParams {
  name?: string;
  address?: string;
}

export interface UserFilters extends PaginationParams {
  name?: string;
  email?: string;
  role?: 'admin' | 'user' | 'store_owner';
}