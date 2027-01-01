(() => {
"use strict";
// Only the project's PUBLIC publishable key belongs here. Never use a service-role or secret key.
const CONFIG = { url: "https://cbmufpzupfpvegsejack.supabase.co", publishableKey: "sb_publishable_TkH7CvBLfw9Uz0-5TKGzNA_Yv2yLKUp" };
const BUCKET = "store-product-images";
const $ = id => document.getElementById(id);
const form = $("productForm");
const genderLabels = {unspecified:"Belirtilmedi",boy:"Erkek",girl:"Kız",unisex:"Kız-Erkek"};
const labels = {draft:"Taslak", published:"Yayında", archived:"Arşiv"};
// Store categories are shared with the customer navigation, including nested levels.
const taxonomy = window.OC_CATEGORIES ? {...window.OC_CATEGORIES.tree, Markalar:window.OC_CATEGORIES.brands} : {};
const categorySelect=form.elements.category, subcategorySelect=form.elements.subcategory;
const ageGroups=window.OC_CATEGORIES?.ageGroups||[];
const ageRoot=$("ageGroups");
for(const age of ageGroups){
  const label=document.createElement("label"), input=document.createElement("input");
  input.type="checkbox";input.name="age_groups";input.value=age;
  label.append(input,document.createTextNode(age));ageRoot.append(label);
}
const selectedAges=()=>Array.from(ageRoot.querySelectorAll("input:checked"),input=>input.value);
function syncAgeSelection(){
  const count=selectedAges().length;
  $("ageSelectionCount").textContent=count ? count+" yaş grubu seçildi." : "Henüz yaş grubu seçilmedi.";
}
ageRoot.addEventListener("change",syncAgeSelection);
function setAges(ages=[]){ageRoot.querySelectorAll("input").forEach(input=>{input.checked=ages.includes(input.value);});syncAgeSelection();}
syncAgeSelection();
function categoryPaths(branch,prefix=[]){
  const entries=Array.isArray(branch)?branch.map(label=>[label,[]]):Object.entries(branch||{});
  return entries.flatMap(([label,children])=>{const path=[...prefix,label];return [path,...categoryPaths(children,path)];});
}
function option(select,value,label=value){const item=new Option(label,value);select.add(item);}
function setCategories(category="",subcategory=""){
  categorySelect.replaceChildren();option(categorySelect,"","Kategori seçin");
  for(const root of Object.keys(taxonomy)) option(categorySelect,root);
  if(category&&!Object.hasOwn(taxonomy,category))option(categorySelect,category,category+" (mevcut)");
  categorySelect.value=category;
  setSubcategories(subcategory);
}
function setSubcategories(value=""){
  subcategorySelect.replaceChildren();
  const root=categorySelect.value, paths=categoryPaths(taxonomy[root]);
  option(subcategorySelect,"",root?"Ana kategori / Tümü":"Önce kategori seçin");
  for(const path of paths) option(subcategorySelect,path.join(" / "),path.join(" › "));
  if(value&&!paths.some(p=>p.join(" / ")===value)){
    const hits=paths.filter(p=>p[p.length-1]===value);
    if(hits.length===1)value=hits[0].join(" / ");
    else option(subcategorySelect,value,value+" (mevcut)");
  }
  subcategorySelect.value=value;
  subcategorySelect.disabled=!root;
}
function syncSaveLabel(){ $("save").textContent=form.elements.status.value==="published"?"Ürünü yayınla":"Ürünü kaydet"; }
categorySelect.addEventListener("change",()=>setSubcategories());
form.elements.status.addEventListener("change",syncSaveLabel);
setCategories();syncSaveLabel();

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
  [$("save"), $("reset"), $("reload"), $("archive"), $("newProduct"), $("logout"), $("images"), $("linkScan"), $("barcodeLookup"), $("modeManual"), $("modeLink"), $("modeBarcode")].forEach(el=>el.disabled=value);
}
function storagePathOK(path) { return typeof path==="string" && /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(path); }
function babyhopePathOK(path) { return typeof path==="string" && /^(?:\/assets\/babyhope\/|https:\/\/blob\.dostpa\.com\.tr\/dostpa-files\/umit\/product\/lg\/)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/.test(path); }
function pathOK(path) { return storagePathOK(path)||babyhopePathOK(path); }
function imageURL(path) { return babyhopePathOK(path) ? path : storagePathOK(path) ? client.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : ""; }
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
    for (const key of ["name","brand","sku","description","price","stock","status"]) form.elements[key].value=row[key]??"";
    form.elements.sale.value=row.sale_price??"";
    form.elements.gender.value=Object.hasOwn(genderLabels,row.gender)?row.gender:"unspecified";
    for(const key of ["popularity_priority","bestseller_priority"])form.elements[key].value=row[key]??0;
  }
  setCategories(row?.category||"",row?.subcategory||"");setAges(row?.age_groups||[]);syncSaveLabel();
  refreshThumbs(); if(typeof selectMode==="function"){selectMode("Manual");$("sourceLink").value="";$("barcodeSearch").value="";$("googleImages").hidden=true;} if(scroll)$("editor").scrollIntoView({behavior:"smooth",block:"start"});
}
function draw() {
  $("total").textContent=products.filter(p=>p.status!=="archived").length;
  $("published").textContent=products.filter(p=>p.status==="published").length;
  $("outOfStock").textContent=products.filter(p=>p.status!=="archived"&&p.stock===0).length;
  const query=$("search").value.trim().toLocaleLowerCase("tr");
  const status=$("filter").value;
  const list=products.filter(p=>(!status||p.status===status)&&[p.name,p.brand,p.sku,p.category,p.subcategory,genderLabels[p.gender],...(p.age_groups||[])].join(" ").toLocaleLowerCase("tr").includes(query));
  const root=$("products");root.replaceChildren();
  if(!list.length){root.append(node("p","empty","Henüz gösterilecek ürün yok."));return;}
  list.forEach(p=>{
    const line=node("article","product"), url=imageURL(p.images?.[0]);
    if(url){const img=node("img");img.src=url;img.alt="";img.loading="lazy";line.append(img);}
    else line.append(node("div","placeholder"));
    const detail=node("div");detail.append(node("strong","",p.name),node("small","",[p.category,...(p.age_groups||[]),genderLabels[p.gender]||"Belirtilmedi"].join(" · ")+" · "+money.format(p.sale_price??p.price)+" · "+p.stock+" adet"),node("span","pill "+p.status,labels[p.status]||""));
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
// Smart import: gallery, authorized own-site links, and barcode lookup.
const MB=1024*1024, shopHosts=new Set(["oncuoyuncak.com","www.oncuoyuncak.com","oncuoyuncak.com.tr","www.oncuoyuncak.com.tr"]);
const importStatus=t=>{$("importStatus").textContent=t;};
let mode="Manual";
function selectMode(m){
  if(busy)return;mode=m;
  for(const value of ["Manual","Link","Barcode"]){
    $(value.toLowerCase()+"Mode").hidden=value!==m;
    $("mode"+value).classList.toggle("selected",value===m);
    $("mode"+value).setAttribute("aria-pressed",String(value===m));
  }
  $("importResults").replaceChildren();importStatus("");
}
for(const m of ["Manual","Link","Barcode"])$("mode"+m).addEventListener("click",()=>selectMode(m));
function ownURL(value,base=location.origin+"/"){
  try{
    let u=new URL(value,base);
    if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
    if(shopHosts.has(u.hostname)){
      if(u.pathname.startsWith("/admin")||u.pathname.startsWith("/backend"))return null;
      u.hostname="oncuoyuncak.com";u.hash="";return u;
    }
    const projectURL=new URL(CONFIG.url);
    if(u.origin===projectURL.origin&&u.pathname.startsWith("/storage/v1/object/public/store-product-images/")){
      const path=u.pathname.split("/store-product-images/")[1];
      if(!storagePathOK(path))return null;
      u.hash="";u.search="";return u;
    }
  }catch{}
  return null;
}
async function responseLimited(url,limit){
  const res=await fetch(url.href,{redirect:"error",credentials:"omit",signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error("Bağlantı açılamadı (HTTP "+res.status+").");
  if(!ownURL(res.url)||Number(res.headers.get("content-length")||0)>limit)throw Error("Bağlantı veya dosya boyutu uygun değil.");
  const chunks=[];let size=0;
  if(!res.body)throw Error("Dosya okunamadı.");
  const reader=res.body.getReader();
  try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>limit){await reader.cancel();throw Error("Dosya çok büyük.");}chunks.push(part.value);}}
  finally{reader.releaseLock();}
  const type=(res.headers.get("content-type")||"").split(";")[0].toLowerCase();
  return {blob:new Blob(chunks,{type}),type};
}
async function normalizeFile(file){
  if(!types[file.type]||!file.size||file.size>12*MB)throw Error("Yalnızca JPG, PNG, WebP veya AVIF; en fazla 12 MB.");
  if(!$("normalizeImages").checked){if(file.size>5*MB)throw Error("Düzenlenmemiş fotoğraf 5 MB'ı geçemez.");return file;}
  let bitmap, tempURL;
  try{
    if(typeof createImageBitmap==="function"){try{bitmap=await createImageBitmap(file,{imageOrientation:"from-image"});}catch{}}
    if(!bitmap){tempURL=URL.createObjectURL(file);bitmap=new Image();bitmap.src=tempURL;await bitmap.decode();}
    const w=bitmap.naturalWidth||bitmap.width,h=bitmap.naturalHeight||bitmap.height;
    if(!w||!h||w*h>80e6)throw Error("Fotoğraf çözünürlüğü çok büyük.");
    const canvas=document.createElement("canvas");canvas.width=canvas.height=1000;
    const ctx=canvas.getContext("2d",{alpha:false});if(!ctx)throw Error("Fotoğraf düzenleyicisi açılamadı.");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,1000,1000);ctx.imageSmoothingQuality="high";
    const scale=Math.min(940/w,940/h);const dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale));
    ctx.drawImage(bitmap,Math.round((1000-dw)/2),Math.round((1000-dh)/2),dw,dh);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/webp",0.88));
    if(!blob||blob.size>5*MB)throw Error("Fotoğraf WebP biçimine dönüştürülemedi.");
    return new File([blob],(file.name||"urun").replace(/\.[^.]*$/,"")+(blob.type==="image/webp"?".webp":".png"),{type:blob.type});
  }finally{if(tempURL)URL.revokeObjectURL(tempURL);if(bitmap&&typeof bitmap.close==="function")bitmap.close();}
}
async function appendFiles(files){
  if(!files.length)return;
  if(kept.length+pending.length+files.length>8)throw Error("En fazla 8 fotoğraf seçebilirsiniz.");
  const converted=[];for(const f of files)converted.push(await normalizeFile(f));
  pending.push(...converted);refreshThumbs();
}
$("images").addEventListener("change",async()=>{
  const files=Array.from($("images").files);$("images").value="";
  if(busy||!files.length)return;
  setBusy(true);try{message("Fotoğraflar hazırlanıyor…");await appendFiles(files);message(files.length+" fotoğraf eklendi.","ok");}catch(e){message(errorText(e),"err");}finally{setBusy(false);}
});
function renderLinkCandidates(paths, title){
  const root=$("importResults");root.replaceChildren();
  if(title&&!form.elements.name.value){const btn=node("button","btn","Ürün adını kullan: "+title.slice(0,100));btn.type="button";btn.onclick=()=>{if(!busy&&!form.elements.name.value)form.elements.name.value=title.slice(0,180);};root.append(btn);}
  const items=node("div","import-images"), choices=[];
  paths.slice(0,24).forEach(url=>{
    const card=node("div","import-candidate"), img=node("img");img.src=url.href;img.alt="Seçilebilir ürün fotoğrafı";img.loading="lazy";img.onerror=()=>{card.hidden=true;box.checked=false;};
    const label=node("label"),box=node("input");box.type="checkbox";label.append(box,document.createTextNode("Seç"));card.append(img,label);items.append(card);choices.push({box,url});
  });
  const go=node("button","btn primary","Seçili fotoğrafları ekle");go.type="button";
  go.onclick=async()=>{if(busy)return;const selected=choices.filter(c=>c.box.checked).map(c=>c.url);
    if(!selected.length){importStatus("En az bir fotoğraf seçin.");return;}
    if(selected.length+kept.length+pending.length>8){importStatus("En fazla 8 fotoğraf ekleyebilirsiniz.");return;}
    setBusy(true);go.disabled=true;importStatus("Seçili fotoğraflar hazırlanıyor…");
    try{
      const files=[];for(const url of selected){const {blob,type}=await responseLimited(url,12*MB);if(!types[type])throw Error("Desteklenmeyen fotoğraf biçimi.");files.push(new File([blob],decodeURIComponent(url.pathname.split("/").pop()||"urun."+types[type]),{type}));}
      await appendFiles(files);choices.forEach(c=>{c.box.checked=false;});importStatus(selected.length+" fotoğraf eklendi. Kaydetmeden önce kontrol edin.");
    }catch(e){importStatus(errorText(e));}finally{setBusy(false);go.disabled=false;}
  };root.append(items,go);
}
$("linkScan").addEventListener("click",async()=>{
  if(!user||busy)return;$("importResults").replaceChildren();const u=ownURL($("sourceLink").value.trim());
  if(!u){importStatus("Yalnızca kendi mağazamızın veya mağaza fotoğraf depomuzun HTTPS bağlantısı desteklenir.");return;}
  setBusy(true);$("linkScan").disabled=true;
  try{
    importStatus("Bağlantı inceleniyor…");
    const {blob,type}=await responseLimited(u,12*MB);
    if(types[type]){renderLinkCandidates([u],"");importStatus("Fotoğraf bulundu; seçip ekleyebilirsiniz.");return;}
    if(type!=="text/html")throw Error("Bu bağlantı bir ürün sayfası ya da desteklenen fotoğraf değil.");
    const doc=new DOMParser().parseFromString(await blob.text(),"text/html");
    const seen=new Map();let title="";
    const push=(value)=>{const url=ownURL(value,u.href);if(!url||!/(?:\.(?:png|jpe?g|webp|avif))$/i.test(url.pathname))return;seen.set(url.href,url);};
    for(const script of doc.querySelectorAll('script[type="application/ld+json"]')){
      try{
        const parsed=JSON.parse(script.textContent),list=Array.isArray(parsed)?parsed:parsed["@graph"]||[parsed];
        for(const item of list)if(item&&[item["@type"]].flat().includes("Product")){
          title=typeof item.name==="string"?item.name:"";for(const im of [item.image].flat())push(typeof im==="string"?im:im?.url);
        }
      }catch{}
    }
    for(const meta of doc.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]'))push(meta.getAttribute("content"));
    for(const img of doc.querySelectorAll("img"))push(img.getAttribute("data-src")||img.getAttribute("src"));
    const paths=[...seen.values()];if(!paths.length){importStatus("Bu sayfada doğrudan alınabilir fotoğraf bulunamadı. Ayrı fotoğraf bağlantısını deneyin.");return;}
    renderLinkCandidates(paths,title);importStatus(paths.length+" fotoğraf bağlantısı bulundu. Doğru ürün fotoğraflarını seçin.");
  }catch(e){importStatus(errorText(e));}finally{setBusy(false);$("linkScan").disabled=false;}
});
function googleLink(code,title=""){
  const a=$("googleImages");a.href="https://www.google.com/search?tbm=isch&q="+encodeURIComponent((code+" "+title).trim());a.hidden=false;
}
$("barcodeSearch").addEventListener("input",()=>{
  const code=$("barcodeSearch").value.trim();if(/^\d{8,14}$/.test(code))googleLink(code);else $("googleImages").hidden=true;
});
$("barcodeLookup").addEventListener("click",async()=>{
  if(!user||busy)return;
  const code=$("barcodeSearch").value.trim();if(!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(code)){importStatus("8, 12, 13 veya 14 haneli barkod girin.");return;}
  $("importResults").replaceChildren();googleLink(code);form.elements.sku.value=code;
  const local=products.filter(p=>p.sku===code&&p.id!==editing?.id);
  if(local.length){const root=$("importResults");for(const p of local){const card=node("div","import-candidate"),b=node("button","btn","Mevcut ürünü düzenle");b.type="button";b.onclick=()=>edit(p,true);card.append(node("strong","",p.name),b);root.append(card);}importStatus("Barkod kendi kataloğunuzda bulundu. Aynı ürünü tekrar eklemeyin.");return;}
  setBusy(true);$("barcodeLookup").disabled=true;importStatus("Barkod veritabanı aranıyor…");
  try{
    const {data,error}=await client.functions.invoke("store-barcode-lookup",{body:{barcode:code}});
    if(error)throw Error("Barkod servisi şu anda kullanılamıyor. Google Görseller bağlantısını kullanın.");
    const rows=Array.isArray(data?.items)?data.items:[];
    if(!rows.length){importStatus(data?.message||"Ürün bulunamadı. Google Görseller'de arayabilirsiniz.");return;}
    for(const row of rows){
      const card=node("div","import-candidate"),b=node("button","btn","Ürün bilgilerini kullan");b.type="button";
      card.append(node("strong","",row.title),node("p","muted",row.brand||"Marka bilgisi yok"),b);
      b.onclick=()=>{if(busy)return;if(!form.elements.name.value)form.elements.name.value=row.title;if(!form.elements.brand.value)form.elements.brand.value=row.brand||"";googleLink(code,row.title);importStatus("Bilgileri kontrol edin; izinli ürün fotoğraflarını galeriden veya mağaza bağlantısından ekleyin.");};
      $("importResults").append(card);
    }
    importStatus("Eşleşen ürünü seçin; ürün bilgilerini doğrulayın.");
  }catch(e){importStatus(errorText(e));}finally{setBusy(false);$("barcodeLookup").disabled=false;}
});
form.addEventListener("submit",async e=>{
  e.preventDefault();if(!user||busy||!form.reportValidity())return;
  const f=form.elements;
  const row={name:f.name.value.trim(),brand:f.brand.value.trim(),sku:f.sku.value.trim(),category:f.category.value.trim(),subcategory:f.subcategory.value.trim(),age_groups:selectedAges(),gender:f.gender.value,popularity_priority:Number(f.popularity_priority.value),bestseller_priority:Number(f.bestseller_priority.value),description:f.description.value.trim(),price:Number(f.price.value),sale_price:f.sale.value===""?null:Number(f.sale.value),stock:Number(f.stock.value),status:f.status.value,updated_at:new Date().toISOString()};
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
    setBusy(false);edit();await load();message(row.status==="published"?"Ürün yayınlandı. Mağaza sayfasını yenileyerek görebilirsiniz.":row.status==="draft"?"Ürün taslak olarak kaydedildi; mağazada görünmez.":"Ürün arşiv olarak kaydedildi.","ok");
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

