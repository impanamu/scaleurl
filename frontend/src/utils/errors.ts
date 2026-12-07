import axios from 'axios';
import { ApiErrorResponse } from '../types';

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;
    if (data?.detail) {
      if (typeof data.detail === 'string') {
        return data.detail;
      }
      if (Array.isArray(data.detail) && data.detail.length > 0) {
        return data.detail.map((err) => err.msg).join(', ');
      }
    }
    if (error.response?.status === 401) {
      return 'Session expired or invalid credentials. Please log in again.';
    }
    if (error.response?.status === 429) {
      return 'Rate limit exceeded. Please wait a moment before trying again.';
    }
    if (error.response?.status === 503) {
      return 'Service temporarily unavailable. Please try again shortly.';
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}
