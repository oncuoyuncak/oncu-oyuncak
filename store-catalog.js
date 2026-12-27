/* Public catalogue bridge. Legacy storefront and Magly cart remain untouched. */
(() => {
  "use strict";
  const base="https://cbmufpzupfpvegsejack.supabase.co", key="sb_publishable_TkH7CvBLfw9Uz0-5TKGzNA_Yv2yLKUp", money=new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
  const home=document.querySelector("body > main.wrap"); if(!home)return;
  let products=[], activePath="", ready=false;
  const make=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!=null)el.textContent=value;return el;};
  const imageURL=p=>typeof p==="string"&&/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(p)?base+"/storage/v1/object/public/store-product-images/"+p:"";
  const style=make("style");
  style.textContent=".oc-live-products{margin:24px 0;padding:20px;background:#fff;border-radius:18px;border:1px solid #e6e7ef}.oc-live-products h2{font-size:25px;margin-bottom:15px}.oc-live-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(165px,1fr));gap:14px}.oc-live-card{display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid #e3e6ee;border-radius:13px;background:#fff}.oc-live-card img{width:100%;aspect-ratio:1;object-fit:contain;border-radius:8px}.oc-live-card button{border:0;border-radius:9px;padding:10px;background:#19254e;color:#fff;font-weight:700;margin-top:auto}.oc-live-card h3{font-size:15px;line-height:1.3}.oc-live-card del{font-size:13px;color:#777}.oc-live-card small{color:#59627a}.oc-live-detail{width:min(620px,92vw);max-height:90vh;overflow:auto;padding:22px;color:#19254e}.oc-live-detail h2{margin:12px 0}.oc-live-detail>button{position:static;width:auto;height:auto;background:#19254e;color:white;border:0;border-radius:8px;padding:8px 14px;font-size:15px}.oc-live-photos{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0}.oc-live-photos img{width:100%;aspect-ratio:1;object-fit:contain;border:1px solid #eee;border-radius:9px}.oc-live-info{display:inline-block;background:#12834f;color:#fff;padding:12px 18px;border-radius:9px;margin-top:12px;font-weight:bold}.oc-live-detail p{white-space:pre-wrap;overflow-wrap:anywhere}.oc-live-price{font-weight:bold;font-size:18px}.oc-live-card .oc-live-price{font-size:16px}@media(max-width:520px){.oc-live-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.oc-live-products{padding:12px}.oc-live-card{padding:9px}.oc-live-card h3{font-size:14px}}";
  document.head.append(style);
  function price(el,p){if(p.sale_price!==null&&Number(p.sale_price)<Number(p.price))el.append(make("del","",money.format(p.price)),document.createTextNode(" "));el.append(make("strong","oc-live-price",money.format(p.sale_price??p.price)));}
  function detail(p){
    let d=document.getElementById("oc-live-detail");if(!d){d=make("dialog","oc-live-detail");d.id="oc-live-detail";document.body.append(d);}
    d.replaceChildren(); const close=make("button","","← Geri dön");close.type="button";close.onclick=()=>d.close();
    const photos=make("div","oc-live-photos");for(const path of p.images||[]){const u=imageURL(path);if(u){const image=make("img");image.src=u;image.alt=p.name;photos.append(image);}}
    const prices=make("p");price(prices,p);
    d.append(close,make("h2","",p.name),make("p","", [p.brand,p.category,p.subcategory].filter(Boolean).join(" · ")),photos,prices,make("p","",p.stock>0?"Stokta mevcut":"Stokta yok"),make("p","",p.description||""));
    if(p.stock>0){const a=make("a","oc-live-info","WhatsApp'tan sipariş bilgisi al");a.href="https://wa.me/905530463707?text="+encodeURIComponent("Merhaba, "+p.name+" ürünü hakkında sipariş bilgisi almak istiyorum.");a.target="_blank";a.rel="noopener";d.append(a);}
    d.showModal();
  }
  function card(p){const a=make("article","oc-live-card");const u=imageURL(p.images?.[0]);if(u){const img=make("img");img.src=u;img.alt=p.name;img.loading="lazy";a.append(img);}a.append(make("h3","",p.name));const prices=make("div");price(prices,p);a.append(prices,make("small","",p.stock>0?"Stokta":"Stokta yok"));const b=make("button","","Ürünü incele");b.type="button";b.onclick=()=>detail(p);a.append(b);return a;}
  function section(items,title){const area=make("section","oc-live-products");area.append(make("h2","",title));const grid=make("div","oc-live-grid");items.forEach(p=>grid.append(card(p)));area.append(grid);return area;}
  const normalized=s=>String(s||"").trim().toLocaleLowerCase("tr-TR");
  const taxonomy=window.OC_CATEGORIES?{...window.OC_CATEGORIES.tree,Markalar:window.OC_CATEGORIES.brands}:{};
  function paths(branch,prefix=[]){const entries=Array.isArray(branch)?branch.map(x=>[x,[]]):Object.entries(branch||{});return entries.flatMap(([name,children])=>{const path=[...prefix,name];return [path,...paths(children,path)];});}
  function matches(p,path){
    const target=normalized(path), root=normalized(p.category), sub=normalized(p.subcategory);
    if(target===normalized("Yeni Gelenler"))return true;
    if([normalized("İndirimli Ürünler"),normalized("Özel Fiyatlı Ürünler")].includes(target))return p.sale_price!==null&&Number(p.sale_price)<Number(p.price);
    if(!root)return false;
    if(target===root)return true;
    if(sub){
      const own=root+" / "+sub;
      if(own===target||own.startsWith(target+" / "))return true;
      // Compatibility with products previously saved using just a leaf label.
      const candidates=paths(taxonomy[p.category]).filter(parts=>normalized(parts[parts.length-1])===sub);
      if(candidates.length===1){const full=root+" / "+normalized(candidates[0].join(" / "));if(full===target||full.startsWith(target+" / "))return true;}
    }
    if(target.startsWith(normalized("Markalar")+" / ")&&normalized(p.brand)===target.slice(normalized("Markalar")+" / ".length))return true;
    return false;
  }
  function drawCategory(){if(!ready||!activePath)return;const target=document.querySelector("#ocCatalog .oc-list-body");if(!target)return;target.querySelector(".oc-live-products")?.remove();const list=products.filter(p=>matches(p,activePath));if(list.length){for(const p of target.querySelectorAll(":scope > p"))if(p.textContent==="Bu kategoriye henüz ürün eklenmedi.")p.hidden=true;target.append(section(list,"Ürünler"));}}
  if(typeof window.ocCatalog==="function"){const old=window.ocCatalog;window.ocCatalog=function(name,...args){const result=old.call(this,name,...args);activePath=String(name||"");drawCategory();return result;};}
  async function run(){
    try {
      for(let from=0;;from+=500){
        const endpoint=base+"/rest/v1/store_products?select=id,name,brand,category,subcategory,description,price,sale_price,stock,images&status=eq.published&order=created_at.desc,id.desc&limit=500&offset="+from;
        const response=await fetch(endpoint,{cache:"no-store",headers:{apikey:key,Accept:"application/json"}});
        if(!response.ok)throw Error("catalog "+response.status);
        const batch=await response.json();if(!Array.isArray(batch))throw Error("invalid catalog");products.push(...batch);if(batch.length<500)break;
      }
      ready=true;
      if(products.length){const newSection=section(products.slice(0,16),"Yeni ürünler"); const anchor=document.getElementById("magly-feature")||home.querySelector(".hero");if(anchor)anchor.after(newSection);else home.prepend(newSection);drawCategory();}
    }catch(e){console.warn("Yeni ürün kataloğu şu anda yüklenemedi.");}
  }
  run();
})();