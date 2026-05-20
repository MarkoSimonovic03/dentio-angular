import { PaginatedResource, Resource } from '../models/dentio.models';

export function unwrap<T>(response: Resource<T> | T): T {
  return response && typeof response === 'object' && 'data' in response
    ? (response as Resource<T>).data
    : (response as T);
}

export function unwrapCollection<T>(response: PaginatedResource<T> | T[]): T[] {
  return Array.isArray(response) ? response : response.data;
}

export function toParams(input: object): Record<string, string> {
  const params: Record<string, string> = {};
  Object.entries(input).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return;
    params[key] = String(value);
  });
  return params;
}
