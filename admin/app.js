(() => {
"use strict";
// Only the project's PUBLIC publishable key belongs here. Never use a service-role or secret key.
const CONFIG = { url: "https://cbmufpzupfpvegsejack.supabase.co", publishableKey: "sb_publishable_TkH7CvBLfw9Uz0-5TKGzNA_Yv2yLKUp" };
const BUCKET = "store-product-images";
const $ = id => document.getElementById(id);
const form = $("productForm");
const labels = {draft:"Taslak", published:"Yayına hazır", archived:"Arşiv"};
const types = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"};
const money = new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
let client, user, products = [], editing = null, kept = [], pending = [], previews = [], busy = false;
function message(text, kind="") {
  $("notice").textContent = text;
  $("notice").className = "notice" + (kind ? " "+kind : "");
  $("notice").hidden = !text;
}
function errorText(error) { return error && error.message ? error.message : String(error); }
function setBusy(value) {
  busy = value;
  [$("save"), $("reset"), $("reload"), $("archive"), $("newProduct"), $("logout"), $("images")].forEach(el=>el.disabled=value);
}
function pathOK(path) { return typeof path==="string" && /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(path); }
function imageURL(path) { return pathOK(path) ? client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : ""; }
function node(tag, cls, text) { const item=document.createElement(tag); if(cls)item.className=cls; if(text!=null)item.textContent=text; return item; }
function refreshThumbs() {
  previews.forEach(URL.revokeObjectURL); previews=[];
  $("thumbs").replaceChildren();
  const items=kept.map(path=>({url:imageURL(path),path})).concat(pending.map(file=>{
    const url=URL.createObjectURL(file);previews.push(url);return {url,file};
  }));
  items.forEach((item,index)=>{
    if(!item.url)return;
    const wrap=node("div","thumb"), image=node("img"), remove=node("button","","×");
    image.src=item.url;image.alt="Ürün fotoğrafı "+(index+1);
    remove.type="button";remove.setAttribute("aria-label","Fotoğrafı çıkar");
    remove.addEventListener("click",()=>{if(busy)return; if(item.path)kept=kept.filter(p=>p!==item.path);else pending=pending.filter(f=>f!==item.file);refreshThumbs();});
    wrap.append(image,remove);$("thumbs").append(wrap);
  });
}
function edit(row=null, scroll=false) {
  if(busy)return;
  editing=row; kept=row?.images?.filter(pathOK)||[];pending=[];
  form.reset();$("images").value="";
  $("editorTitle").textContent=row?"Ürünü düzenle":"Yeni ürün";
  $("archive").hidden=!row || row.status==="archived";
  if(row) {
    for (const key of ["name","brand","sku","category","subcategory","description","price","stock","status"]) form.elements[key].value=row[key]??"";
    form.elements.sale.value=row.sale_price??"";
  }
  refreshThumbs(); if(scroll)$("editor").scrollIntoView({behavior:"smooth",block:"start"});
}
function draw() {
  $("total").textContent=products.filter(p=>p.status!=="archived").length;
  $("published").textContent=products.filter(p=>p.status==="published").length;
  $("outOfStock").textContent=products.filter(p=>p.status!=="archived"&&p.stock===0).length;
  const query=$("search").value.trim().toLocaleLowerCase("tr");
  const status=$("filter").value;
  const list=products.filter(p=>(!status||p.status===status)&&[p.name,p.brand,p.sku,p.category,p.subcategory].join(" ").toLocaleLowerCase("tr").includes(query));
  const root=$("products");root.replaceChildren();
  if(!list.length){root.append(node("p","empty","Henüz gösterilecek ürün yok."));return;}
  list.forEach(p=>{
    const line=node("article","product"), url=imageURL(p.images?.[0]);
    if(url){const img=node("img");img.src=url;img.alt="";img.loading="lazy";line.append(img);}
    else line.append(node("div","placeholder"));
    const detail=node("div");detail.append(node("strong","",p.name),node("small","",p.category+" · "+money.format(p.sale_price??p.price)+" · "+p.stock+" adet"),node("span","pill "+p.status,labels[p.status]||""));
    const btn=node("button","btn","Düzenle");btn.type="button";btn.addEventListener("click",()=>edit(p,true));line.append(detail,btn);root.append(line);
  });
}
async function load() {
  const found=[];
  for(let from=0;;from+=500) {
    const {data,error}=await client.from("store_products").select("*").order("created_at",{ascending:false}).order("id",{ascending:false}).range(from,from+499);
    if(error)throw error;
    found.push(...data);if(data.length<500)break;
  }
  products=found;draw();
}
function loggedOut() {
  user=null;products=[];setBusy(false);edit();draw();
  $("login").hidden=false;$("dashboard").hidden=true;$("logout").hidden=true;
}
async function login(e) {
  e.preventDefault();if(!client || busy)return;
  $("signIn").disabled=true;
  try {
    message("Giriş doğrulanıyor…");
    const {data,error}=await client.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
    $("password").value="";
    if(error)throw new Error("E-posta veya şifre doğrulanamadı.");
    const {data:admin,error:adminError}=await client.from("store_admins").select("user_id").eq("user_id",data.user.id).maybeSingle();
    if(adminError||!admin){await client.auth.signOut();throw new Error("Bu hesap yönetici olarak yetkilendirilmemiş.");}
    user=data.user;await load();$("login").hidden=true;$("dashboard").hidden=false;$("logout").hidden=false;message("");
  } catch(error) {await client.auth.signOut().catch(()=>{});loggedOut();message(errorText(error),"err");}
  finally {$("password").value="";$("signIn").disabled=false;}
}
$("loginForm").addEventListener("submit",login);
$("logout").addEventListener("click",async()=>{if(busy)return;try{await client.auth.signOut();}finally{loggedOut();message("Güvenli şekilde çıkış yapıldı.","ok");}});
$("reload").addEventListener("click",async()=>{if(busy)return;setBusy(true);try{await load();message("Ürünler güncellendi.","ok");}catch(e){message(errorText(e),"err");}finally{setBusy(false);}});
$("newProduct").addEventListener("click",()=>edit(null,true));
$("reset").addEventListener("click",()=>edit());
$("search").addEventListener("input",draw);$("filter").addEventListener("change",draw);
$("images").addEventListener("change",()=>{
  const files=Array.from($("images").files);$("images").value="";
  if(busy)return;
  if(kept.length+pending.length+files.length>8){message("En fazla 8 fotoğraf seçebilirsiniz.","err");return;}
  if(files.some(f=>!types[f.type]||f.size>5*1024*1024||!f.size)){message("Fotoğraf biçimi veya boyutu uygun değil. (En fazla 5 MB)","err");return;}
  pending.push(...files);refreshThumbs();message("");
});
form.addEventListener("submit",async e=>{
  e.preventDefault();if(!user||busy||!form.reportValidity())return;
  const f=form.elements;
  const row={name:f.name.value.trim(),brand:f.brand.value.trim(),sku:f.sku.value.trim(),category:f.category.value.trim(),subcategory:f.subcategory.value.trim(),description:f.description.value.trim(),price:Number(f.price.value),sale_price:f.sale.value===""?null:Number(f.sale.value),stock:Number(f.stock.value),status:f.status.value,updated_at:new Date().toISOString()};
  if(!row.name||!row.category||!Number.isFinite(row.price)||row.price<0||!Number.isInteger(row.stock)||row.stock<0||row.sale_price!==null&&(!Number.isFinite(row.sale_price)||row.sale_price<0||row.sale_price>row.price)){message("Ürün bilgilerini, fiyat ve stok değerlerini kontrol edin.","err");return;}
  const uploaded=[];let attempted=false;setBusy(true);
  try{
    message("Ürün kaydediliyor…");
    for(const file of pending){
      const path=user.id+"/"+crypto.randomUUID()+"."+types[file.type];
      const {error}=await client.storage.from(BUCKET).upload(path,file,{upsert:false,contentType:file.type,cacheControl:"3600"});
      if(error)throw error;uploaded.push(path);
    }
    row.images=kept.concat(uploaded);
    attempted=true;
    const result=editing?await client.from("store_products").update(row).eq("id",editing.id).eq("updated_at",editing.updated_at).select("id").maybeSingle():await client.from("store_products").insert(row).select("id").single();
    if(result.error)throw result.error;if(!result.data)throw new Error("Ürün başka bir oturumda değişmiş olabilir. Yenileyip tekrar deneyin.");
    setBusy(false);edit();await load();message("Ürün başarıyla kaydedildi.","ok");
  }catch(error){
    if(uploaded.length&&!attempted)await client.storage.from(BUCKET).remove(uploaded).catch(()=>{});
    message("Ürün kaydedilemedi: "+errorText(error),"err");
  }finally{setBusy(false);}
});
$("archive").addEventListener("click",async()=>{
  if(!editing||busy||!user)return;
  if(!confirm("Bu ürünü arşive almak istiyor musunuz?"))return;
  setBusy(true);
  try{const{data,error}=await client.from("store_products").update({status:"archived",updated_at:new Date().toISOString()}).eq("id",editing.id).eq("updated_at",editing.updated_at).select("id").maybeSingle();if(error)throw error;if(!data)throw new Error("Ürün değişmiş. Listeyi yenileyin.");setBusy(false);edit();await load();message("Ürün arşive alındı.","ok");}catch(e){message(errorText(e),"err");}finally{setBusy(false);}
});
if(!CONFIG.url||!CONFIG.publishableKey){message("Yönetim paneli hazır; güvenli giriş ve veritabanı bağlantısı henüz kurulmadı.");return;}
try {
  if(!window.supabase)throw new Error("Giriş kütüphanesi yüklenemedi. Sayfayı yenileyin.");
  client=window.supabase.createClient(CONFIG.url,CONFIG.publishableKey,{auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}});
  $("signIn").disabled=false;
} catch(e){message(errorText(e),"err");}
})();
