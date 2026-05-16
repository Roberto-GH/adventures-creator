export const API_BASE = import.meta.env.PUBLIC_API_BASE;
const API_HOST = import.meta.env.PUBLIC_API_HOST;

export function resolveImageUrl(url: string): string {
  return url.startsWith("http") ? url : `${API_HOST}${url}`;
}
