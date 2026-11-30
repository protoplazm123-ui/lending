const products={'TP-1000-WW':{name:'Гірлянда «Кінський хвіст» — 1000 LED, 20 ниток, 5 м, тепле світло',price:599,supplierSku:'G5857',supplierUrl:'https://opt-drop.com/ru/girlianda-konskii-xvost-ot-usb-5-metra-1000-led-20-nitei-zeltyi'}};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export default async function handler(request){
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID,secret=process.env.TURNSTILE_SECRET_KEY;
 if(!token||!chat||!secret)return json({error:'Прийом заявок ще не налаштований. Спробуйте пізніше.'},503);
 try{
 const origin=request.headers.get('origin');if(!origin||origin!==new URL(request.url).origin)return json({error:'Недозволене джерело запиту.'},403);
 const raw=await request.text();if(raw.length>4096)return json({error:'Завеликий запит.'},413);
 const data=JSON.parse(raw);if(data.website)return json({error:'Не вдалося перевірити заявку.'},400);
 const name=typeof data.name==='string'?data.name.trim():'';const phone=typeof data.phone==='string'?data.phone.replace(/[\s()\-]/g,''):'';const product=products[data.productId];
 if(name.length<2||name.length>80||/[\r\n\x00-\x1f]/.test(name)||! /^(?:\+?380|0)\d{9}$/.test(phone)||!product)return json({error:'Перевірте ім’я, телефон та обраний товар.'},400);
 const proof=data['cf-turnstile-response'];if(typeof proof!=='string'||proof.length>2048)return json({error:'Підтвердьте перевірку від спаму.'},400);
 const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret,response:proof}),signal:AbortSignal.timeout(10000)});const verified=await check.json();
 if(!verified.success)return json({error:'Перевірка від спаму не пройдена. Спробуйте ще раз.'},400);
 const normalized=phone.startsWith('0')?'+38'+phone:'+'+phone.replace(/^\+/,'');
 const text=`🛍 Нове замовлення\nТовар: ${product.name}\nАртикул: ${data.productId}\nЦіна: ${product.price} грн\nІм’я: ${name}\nТелефон: ${normalized}\n\n📦 Товар у постачальника\nАртикул постачальника: ${product.supplierSku}\n${product.supplierUrl}`;
 const sent=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(12000)});const result=await sent.json();
 if(!sent.ok||!result.ok)return json({error:'Не вдалося доставити заявку. Спробуйте пізніше.'},502);
 return json({ok:true});
 }catch{return json({error:'Не вдалося підтвердити надсилання. Спробуйте ще раз пізніше.'},502);}
}
