export default async()=>new Response(JSON.stringify({siteKey:process.env.TURNSTILE_SITE_KEY||''}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
