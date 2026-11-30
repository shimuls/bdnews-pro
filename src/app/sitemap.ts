import type { MetadataRoute } from "next";
import { SERVER_API_BASE, NewsArticle } from "../lib/api";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://bdnews.pro";
 try{
  const response=await fetch(SERVER_API_BASE+"/public/articles?limit=100",{next:{revalidate:300}});
  if(!response.ok)return [{url:base,changeFrequency:"hourly",priority:1}];
  const articles:NewsArticle[]=await response.json();
  return [{url:base,changeFrequency:"hourly",priority:1},...articles.map(a=>({url:base+"/news/"+encodeURIComponent(a.slug),lastModified:new Date(a.updated_at),changeFrequency:"daily" as const,priority:0.7}))];
 }catch{return [{url:base,changeFrequency:"hourly",priority:1}]}
}
