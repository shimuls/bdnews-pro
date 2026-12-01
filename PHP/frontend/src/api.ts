export const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

export type NewsArticle = {
  id: number;
  headline_bn: string;
  slug: string;
  summary_bn: string;
  body_json: {
    cover_image?: string | null;
    content?: string;
    paragraphs?: string[];
    blocks?: Array<string | { text?: string }>;
  };
  category_id: number | null;
  author_id: number;
  status: string;
  is_featured: boolean;
  is_breaking: boolean;
  rejection_note?: string | null;
  published_at: string | null;
  scheduled_at: string | null;
  created_at: string;
  updated_at: string;
};

export type User = { id: number; full_name: string; email: string; role: string; is_active: boolean };
export type Category = { id: number; name_bn: string; slug: string; display_order: number };

export function assetUrl(path: string): string {
  if (!path) return "/images/hero.svg";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  return `/${path}`;
}

export function imageOf(article: NewsArticle): string {
  const cover = typeof article.body_json?.cover_image === "string" ? article.body_json.cover_image : "";
  return cover ? assetUrl(cover) : "/images/hero.svg";
}

export async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(API_BASE + path, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof data.detail === "string" ? data.detail : "অনুরোধটি সম্পন্ন হয়নি";
    throw new Error(detail);
  }
  return data as T;
}
