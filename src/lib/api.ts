export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
export const SERVER_API_BASE = process.env.API_INTERNAL_URL || API_BASE;
export type NewsArticle = {id:number;headline_bn:string;slug:string;summary_bn:string;body_json:Record<string,unknown>;category_id:number|null;author_id:number;status:string;is_featured:boolean;is_breaking:boolean;published_at:string|null;scheduled_at:string|null;created_at:string;updated_at:string};
export async function getPublishedNews(limit=30):Promise<NewsArticle[]> {
  const response=await fetch(`${API_BASE}/public/articles?limit=${limit}`,{cache:"no-store"});
  if(!response.ok) throw new Error("সংবাদ লোড করা যায়নি");
  return response.json();
}
export function mediaUrl(path:string){return path.startsWith("http")?path:`${(process.env.NEXT_PUBLIC_API_URL||"http://localhost:8000/api/v1").replace(/\/api\/v1$/,"")}${path}`;}
