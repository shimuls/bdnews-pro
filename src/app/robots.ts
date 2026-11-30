import type { MetadataRoute } from "next";
export default function robots():MetadataRoute.Robots{
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://bdnews.pro";
 return {rules:{userAgent:"*",allow:"/",disallow:["/cms","/api/"]},sitemap:base+"/sitemap.xml"};
}
