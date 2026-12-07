// Authentication schemas
export interface UserRegisterRequest {
  email: string;
  password: string;
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  email: string;
}

export interface UserProfileResponse {
  id: number;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

// URL schemas
export interface URLCreateRequest {
  original_url: string;
  expires_at?: string | null;
}

export interface ShortURL {
  id: number;
  short_code: string;
  original_url: string;
  short_url: string;
  created_at: string;
  expires_at: string | null;
  total_clicks?: number;
}

export interface URLAnalyticsResponse {
  short_code: string;
  original_url: string;
  total_clicks: number;
}

export interface DeleteURLResponse {
  message: string;
  short_code: string;
}

// Analytics schemas
export interface AnalyticsOverview {
  total_urls: number;
  total_clicks: number;
  active_links?: number;
}

export interface ClickDataPoint {
  date: string;
  raw_date: string;
  clicks: number;
}

export interface ClicksOverTimeResponse {
  range: string;
  data: ClickDataPoint[];
}

export interface TopUrlItem {
  id: number;
  short_code: string;
  original_url: string;
  short_url: string;
  created_at: string;
  expires_at: string | null;
  total_clicks: number;
}

// Error handling schemas
export interface ApiValidationErrorItem {
  loc?: (string | number)[];
  msg: string;
  type?: string;
}

export interface ApiErrorResponse {
  detail?: string | ApiValidationErrorItem[];
}
