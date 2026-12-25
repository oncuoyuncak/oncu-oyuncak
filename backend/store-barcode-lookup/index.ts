// Admin-only barcode lookup, no arbitrary URL requests and no secret key in the client.
const allowedOrigins = new Set(["https://oncuoyuncak.com","https://www.oncuoyuncak.com","https://oncuoyuncak.com.tr","https://www.oncuoyuncak.com.tr"]);
const project = Deno.env.get("SUPABASE_URL")!;
const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
Deno.serve(async(req) => {
  const origin=req.headers.get("origin")||"";
  const headers: Record<string,string>={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
  if(allowedOrigins.has(origin)){
    headers["Access-Control-Allow-Origin"]=origin;
    headers["Access-Control-Allow-Methods"]="POST,OPTIONS";
    headers["Access-Control-Allow-Headers"]="authorization,apikey,content-type,x-client-info";
  }
  const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(req.method==="OPTIONS") return new Response(null,{status:allowedOrigins.has(origin)?204:403,headers});
  if(req.method!=="POST")return respond({error:"Method not allowed"},405);
  if(origin&&!allowedOrigins.has(origin))return respond({error:"Origin not allowed"},403);
  const auth=req.headers.get("Authorization")||"";
  if(!/^Bearer [A-Za-z0-9_.-]+$/.test(auth)||auth.length>8192)return respond({error:"Oturum açmanız gerekiyor."},401);
  try{
    const internalHeaders={apikey:anon,Authorization:auth,Accept:"application/json"};
    const u=await fetch(project+"/auth/v1/user",{headers:internalHeaders,signal:AbortSignal.timeout(6000)});
    if(!u.ok)return respond({error:"Oturum doğrulanamadı."},401);
    const user=await u.json();
    if(typeof user.id!=="string"||!user.email_confirmed_at||user.is_anonymous)return respond({error:"Yetki yok."},403);
    const membership=await fetch(project+"/rest/v1/store_admins?select=user_id&user_id=eq."+encodeURIComponent(user.id),{headers:internalHeaders,signal:AbortSignal.timeout(6000)});
    if(!membership.ok)return respond({error:"Yetki doğrulanamadı."},403);
    const members=await membership.json();if(!Array.isArray(members)||!members.some((m:Record<string,unknown>)=>m.user_id===user.id))return respond({error:"Yönetici yetkiniz yok."},403);
    if(Number(req.headers.get("content-length")||0)>1024)return respond({error:"Geçersiz istek."},400);
    const raw=await req.text();if(raw.length>1024)return respond({error:"Geçersiz istek."},400);
    let barcode;try{barcode=JSON.parse(raw).barcode}catch{return respond({error:"Geçersiz istek."},400);}
    if(typeof barcode!=="string"||!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(barcode))return respond({error:"8, 12, 13 veya 14 haneli barkod girin."},400);
    const lookup=await fetch("https://api.upcitemdb.com/prod/trial/lookup?upc="+barcode,{headers:{Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(8000)});
    if(lookup.status===404)return respond({items:[],message:"Barkod veritabanında bulunamadı."});
    if(lookup.status===429)return respond({items:[],message:"Barkod servisi geçici sorgu sınırına ulaştı. Google Görseller seçeneğini kullanabilirsiniz."});
    if(!lookup.ok)return respond({items:[],message:"Barkod servisi şu anda yanıt vermiyor."});
    const data=await lookup.json();
    const text=(v:unknown,n:number)=>typeof v==="string"?v.slice(0,n):"";
    const items=(Array.isArray(data.items)?data.items:[]).slice(0,5).map((item:Record<string,unknown>)=>({title:text(item.title,180),brand:text(item.brand,100),barcode,model:text(item.model,80)})).filter((item:{title:string})=>item.title);
    return respond({items,message:items.length?"":"Barkod veritabanında sonuç bulunamadı."});
  }catch{return respond({items:[],message:"Arama geçici olarak tamamlanamadı."},502);}
});