/* Published catalogue, full-page product details and shared storefront cart. */
(() => {
  "use strict";
  const base="https://cbmufpzupfpvegsejack.supabase.co", key="sb_publishable_TkH7CvBLfw9Uz0-5TKGzNA_Yv2yLKUp", money=new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
  const home=document.querySelector("body > main.wrap"); if(!home)return;
  let products=[], activePath="", ready=false, failed=false;
  const make=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!=null)el.textContent=value;return el;};
  const babyhopePathOK=p=>typeof p==="string"&&/^(?:\/assets\/babyhope\/|https:\/\/blob\.dostpa\.com\.tr\/dostpa-files\/umit\/product\/lg\/)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/.test(p);
  const imageURL=p=>babyhopePathOK(p)?p:typeof p==="string"&&/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.test(p)?base+"/storage/v1/object/public/store-product-images/"+p:"";
  const style=make("style");
  style.textContent=`.oc-live-products{margin:20px auto;padding:0 14px;background:transparent;color:#30343a}
  .oc-live-products h2{font-size:20px;font-weight:650;margin:0 0 14px;letter-spacing:-.35px}
  .oc-live-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
  .oc-live-card.magly-tile{display:block;min-width:0;padding:10px 10px 40px}
  .oc-live-card .magly-card-open{min-height:0;height:auto;cursor:pointer}
  .oc-live-card .magly-card-open h3{font-size:14px;font-weight:500;line-height:1.4;margin:0;color:#30343a;overflow-wrap:anywhere}
  .oc-live-card .magly-card-open img{height:auto;aspect-ratio:1;object-fit:contain}
  .oc-live-card .oc-no-photo{width:100%;aspect-ratio:1;display:grid;place-items:center;font-size:12px;color:#777;background:#fafafa}
  .oc-live-card .magly-card-open strong{font-size:19px;font-weight:600;white-space:nowrap;color:#30343a}
  .oc-live-card .oc-live-plus{position:absolute!important;right:10px!important;bottom:10px!important;left:auto!important;top:auto!important;width:29px!important;height:29px!important;min-width:29px!important;padding:0!important;border:0!important;border-radius:50%!important;background:#e51c36!important;color:white!important;font-size:21px!important;line-height:1!important;transform:none!important;cursor:pointer}
  .oc-live-card .oc-live-plus:disabled{opacity:.45;cursor:not-allowed}
  .oc-live-card .oc-card-status{display:block;font-size:11px;color:#777;margin:6px 35px 0 0}
  .oc-live-card .oc-card-status:empty{display:none}
  @media(max-width:950px){.oc-live-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media(max-width:600px){.oc-live-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.oc-live-card .magly-card-open h3{font-size:14px}}`;
  style.textContent+=`#maglyProduct.oc-store-detail .mp-track{touch-action:pan-x pan-y pinch-zoom!important}
  #maglyProduct.oc-store-detail .mp-track img{max-height:none;aspect-ratio:1;object-fit:contain}
  #maglyProduct.oc-store-detail .mp-info{min-width:0;overflow-wrap:anywhere}
  #maglyProduct.oc-store-detail .mp-info h2{font-size:19px!important;font-weight:650!important}
  #maglyProduct.oc-store-detail .mp-info .oc-store-description{white-space:pre-wrap;line-height:1.65}
  #maglyProduct.oc-store-detail .oc-live-contact{display:inline-block;margin-top:12px;color:#147747;font-weight:600;font-size:14px}
  #maglyProduct.oc-store-detail .mp-info details[open] summary:after{transform:rotate(90deg)}
  #maglyProduct.oc-store-detail .mp-bottom .buy:disabled{opacity:.55;cursor:not-allowed}
  #maglyProduct.oc-store-detail .oc-no-photo{width:100%;aspect-ratio:1;display:grid;place-items:center;color:#666}
  #maglyProduct.oc-store-detail .mp-dots:empty{display:none!important}
  #maglyProduct.oc-store-detail .mp-info .oc-product-status:empty{display:none}
  #cartDialog .oc-store-cart-items{display:grid;gap:12px;min-width:0}
  #cartDialog .oc-qty button:disabled{opacity:.4;cursor:not-allowed}
  @media(min-width:850px){#maglyProduct.oc-store-detail[open]{display:grid!important;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:start;gap:24px;padding:0 24px 110px!important}#maglyProduct.oc-store-detail .mp-top{grid-column:1/-1}#maglyProduct.oc-store-detail .mp-info{padding:22px 12px}#maglyProduct.oc-store-detail .mp-track img{max-height:min(440px,45dvh)!important}}`;
  style.textContent+=`
  #maglyProduct .mp-info details.oc-product-data{padding:0!important;border:1px solid #e2e5ed!important;border-radius:16px;background:#fff;box-shadow:0 4px 14px #19254e08;overflow:hidden}
  #maglyProduct .mp-info details.oc-product-data > summary{display:flex!important;align-items:center;justify-content:space-between;gap:12px;padding:18px;color:#d71935!important;font-size:clamp(17px,3.5vw,20px);font-weight:750!important;cursor:pointer;list-style:none}
  #maglyProduct .mp-info details.oc-product-data > summary::-webkit-details-marker{display:none}
  #maglyProduct .mp-info details.oc-product-data > summary::after{content:"";float:none;flex:none;width:10px;height:10px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:0 4px 5px 0;transition:transform .18s}
  #maglyProduct .mp-info details.oc-product-data[open] > summary::after{transform:rotate(225deg);margin-bottom:-5px}
  #maglyProduct .oc-product-data dl{margin:0;padding:0 18px 4px}
  #maglyProduct .oc-product-data:not([open]) > dl{display:none!important}
  #maglyProduct .oc-product-data dl > div{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:12px;padding:14px 0;border-top:1px solid #edf0f4;font-size:clamp(14px,2.8vw,16px);line-height:1.5;align-items:start}
  #maglyProduct .oc-product-data dt{font-weight:700;color:#36415b}
  #maglyProduct .oc-product-data dd{margin:0;color:#19254e;overflow-wrap:anywhere;min-width:0}
  #maglyProduct .oc-product-data dd.oc-product-brand{color:#d71935;font-weight:650}
  @media(prefers-reduced-motion:reduce){#maglyProduct .mp-info details.oc-product-data > summary::after{transition:none}}`;
  style.textContent+=`
  #maglyProduct .oc-color-options{margin:16px 0 20px;min-width:0}
  #maglyProduct .oc-color-options h3{font-size:15px;font-weight:700;margin:0 0 10px;color:#30343a}
  #maglyProduct .oc-color-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(76px,100%),1fr));gap:8px}
  #maglyProduct .oc-color-choice{border:1px solid #dfe3eb!important;background:#fff!important;color:#30343a!important;border-radius:10px!important;padding:7px 4px!important;display:flex;min-width:0;flex-direction:column;align-items:center;gap:5px;cursor:pointer;box-sizing:border-box;line-height:1.25;white-space:normal;overflow-wrap:anywhere;text-align:center;font-size:12px!important}
  #maglyProduct .oc-color-choice[aria-current="true"]{border:2px solid #d71935!important;padding:6px 3px!important;color:#b31129!important;background:#fff8f9!important;font-weight:700}
  #maglyProduct .oc-color-choice img{width:100%;max-width:76px;height:62px;object-fit:contain;display:block}
  #maglyProduct .oc-color-choice:focus-visible{outline:2px solid #d71935;outline-offset:2px}
`;
  document.head.append(style);
  const productData=p=>{
    const group=make("details","oc-product-data"),list=make("dl");
    const genders={boy:"Erkek",girl:"Kız",unisex:"Erkek | Kız"};
    const code=String(p.sku||"").trim();
    const rows=[
      ["Marka",p.brand,"oc-product-brand"],
      ["Cinsiyet",genders[p.gender]],
      ["Yaş Aralığı",Array.isArray(p.age_groups)?p.age_groups.join(" | "):""],
      ["Barkod",/^(?:[0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$/.test(code)?code:""]
    ];
    for(const [label,value,cls] of rows){const row=make("div"),text=String(value||"").trim();row.append(make("dt","",label),make("dd",text?cls:"",text||"Belirtilmedi"));list.append(row);}
    group.append(make("summary","","Ürün Bilgisi"),list);return group;
  };
  // The same full-page product shell, breadcrumb and purchase bar as Magly.
  const priceTL=new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2});
  const tl=n=>priceTL.format(Number(n))+" TL";
  const button=(cls,label,action)=>{const b=make("button",cls,label);b.type="button";b.onclick=action;return b;};
  const discounted=p=>p.sale_price!=null&&Number(p.sale_price)<Number(p.price);
  const payPrice=p=>discounted(p)?Number(p.sale_price):Number(p.price);
  const cartKey="ocStoreCartV1", cartItems=new Map();
  try{const saved=JSON.parse(localStorage.getItem(cartKey)||"[]");if(Array.isArray(saved))for(const [id,n] of saved){if(typeof id==="string"&&Number.isSafeInteger(n)&&n>0)cartItems.set(id,n);}}catch{}
  function persistCart(){try{localStorage.setItem(cartKey,JSON.stringify([...cartItems]));}catch{}}
  function setQuantity(p,n){n=Math.max(0,Math.min(Number(p.stock)||0,n));if(n)cartItems.set(p.id,n);else cartItems.delete(p.id);persistCart();window.ocRefreshLegacyCart?.();}
  function addProduct(p,status){
    const qty=cartItems.get(p.id)||0;
    if(qty>=p.stock){if(status)status.textContent="Stok sınırına ulaşıldı.";return false;}
    setQuantity(p,qty+1);if(status)status.textContent="";window.maglyAdded?.();return true;
  }
  function detail(p){if(window.ocNavigateProduct)return window.ocNavigateProduct(p.id);return renderDetail(p);}
  window.ocRenderStoreProduct=id=>{const product=products.find(p=>p.id===id);if(!product)return false;renderDetail(product);return true;};

  // Babyhope variants are independent panel products; group only identical
  // model titles, changing the route rather than swapping price/stock locally.
  function colorOptions(p){
    if(String(p.brand||"").toLocaleLowerCase("tr-TR")!=="babyhope")return null;
    const split=n=>String(n||"").match(/^(Babyhope .+ Akülü (?:Motor|Araba)) – (.+)$/u);
    const current=split(p.name);if(!current)return null;
    const variants=products.map(q=>({q,m:split(q.name)})).filter(({q,m})=>m&&m[1]===current[1]&&String(q.brand||"").toLocaleLowerCase("tr-TR")==="babyhope").sort((a,b)=>a.m[2].localeCompare(b.m[2],"tr"));
    if(variants.length<2)return null;
    const section=make("section","oc-color-options"),heading=make("h3","","Renk Seçenekleri"),grid=make("div","oc-color-grid");
    section.setAttribute("aria-label","Renk seçenekleri");
    for(const {q,m} of variants){
      const selected=q.id===p.id,b=button("oc-color-choice","",()=>{if(!selected)detail(q);});
      b.setAttribute("aria-label",m[2]+(selected?" – seçili":" – rengi seç"));
      if(selected)b.setAttribute("aria-current","true");
      const url=imageURL(q.images?.[0]);if(url){const img=make("img");img.src=url;img.alt="";img.loading="lazy";b.append(img);}
      b.append(make("span","",m[2]));grid.append(b);
    }
    section.append(heading,grid);return section;
  }
  function renderDetail(p){
    const previous=document.getElementById("maglyProduct");if(previous?.open)previous.close();
    const el=make("section","oc-store-detail");el.id="maglyProduct";el.dataset.productId=p.id;
    Object.defineProperty(el,"open",{get(){return this.hasAttribute("open");}});
    el.close=()=>{el.removeAttribute("open");el.remove();document.body.classList.remove("product-view");window.scrollTo(0,0);};
    const crumb=make("div","mp-top");
    if(typeof window.ocBreadcrumb==="function")window.ocBreadcrumb(crumb,[p.category,...String(p.subcategory||"").split(" / ").filter(Boolean),p.name].filter(Boolean));
    else crumb.append(button("mp-back","← Geri dön",el.close));
    const gallery=make("div","oc-store-gallery"),track=make("div","mp-track"),dots=make("div","mp-dots"), urls=(p.images||[]).map(imageURL).filter(Boolean);
    urls.forEach((url,i)=>{const img=make("img");img.src=url;img.alt=p.name+" – fotoğraf "+(i+1);img.draggable=false;track.append(img);});
    if(!urls.length)track.append(make("div","oc-no-photo","Ürün fotoğrafı bulunmuyor."));
    if(urls.length>1){urls.forEach((_,i)=>{const dot=button("", "",()=>track.scrollTo({left:i*track.clientWidth,behavior:"smooth"}));dot.setAttribute("aria-label","Fotoğraf "+(i+1));dot.setAttribute("aria-current",String(i===0));dots.append(dot);});track.addEventListener("scroll",()=>{const i=Math.round(track.scrollLeft/Math.max(track.clientWidth,1));[...dots.children].forEach((d,j)=>d.setAttribute("aria-current",String(i===j)));},{passive:true});}
    gallery.append(track,dots);
    const info=make("div","mp-info");info.append(make("h2","",p.name));
    const meta=make("p");if(p.brand)meta.append(make("b","",p.brand));
    if(p.age_groups?.length)meta.append(document.createTextNode((p.brand?" · ":"")+p.age_groups.join(", ")));
    if(meta.textContent)info.append(meta);
    const colors=colorOptions(p);if(colors)info.append(colors);
    const features=make("details"),summary=make("summary","","Ürün Özellikleri");
    const description=make("p","oc-store-description",p.description||"Ürün açıklaması henüz eklenmedi.");
    features.append(summary,description);
    if(p.stock>0){const enquiry=make("a","oc-live-contact","WhatsApp’tan ürün hakkında bilgi al");enquiry.href="https://wa.me/905530463707?text="+encodeURIComponent("Merhaba, "+p.name+" ürünü hakkında bilgi almak istiyorum.");enquiry.target="_blank";enquiry.rel="noopener";features.append(enquiry);}
    info.append(productData(p),features);
    const status=make("p","oc-product-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");info.append(status);
    const bottom=make("div","mp-bottom"),prices=make("div");if(discounted(p))prices.append(make("del","",tl(p.price)));prices.append(make("strong","",tl(payPrice(p))));
    const buy=button("buy",p.stock>0?"Sepete Ekle":"Stokta Yok",()=>{
      if(!addProduct(p,status)){buy.textContent="Stok sınırına ulaşıldı";setTimeout(()=>{if(el.isConnected)buy.textContent="Sepete Ekle";},1800);}
    });buy.disabled=!(p.stock>0);bottom.append(prices,buy);
    el.append(crumb,gallery,info,bottom);(document.getElementById("ocCatalog")||home).after(el);el.setAttribute("open","");document.body.classList.add("product-view");window.scrollTo(0,0);
  }
  // Render a combined cart only when panel products are in it; the original
  // Magly-only cart remains intact. Checkout stays disabled as before.
  window.ocRenderShopCart=({cart,maglyCount,changeMagly})=>{
    if(!ready||!cartItems.size)return false;
    const rows=products.filter(p=>cartItems.has(p.id)&&p.stock>0).map(p=>({p,qty:cartItems.get(p.id),set:n=>setQuantity(p,n),open:()=>detail(p),image:imageURL(p.images?.[0])}));
    if(!rows.length)return false;
    if(maglyCount)rows.unshift({p:{name:"Magly Manyetik Yapı Blokları – 72 Parça",price:2229,sale_price:2000,stock:Infinity},qty:maglyCount,set:n=>changeMagly(n-maglyCount),open:()=>window.showMagly(),image:"/IMG_5414.webp"});
    const head=make("div","oc-cart-head"),logo=make("img");logo.src="/0CAB359E-AB9C-4FFC-9F89-F7615AF973DA.png";logo.alt="Öncü Oyuncak";head.append(logo,button("oc-back","← Alışverişe Devam Et",()=>cart.close()));
    const main=make("main","oc-cart-main"),grid=make("div","oc-cart-grid"),items=make("div","oc-store-cart-items");main.append(make("h2","","Sepetim"),grid);grid.append(items);
    let total=0,original=0,quantity=0;
    for(const row of rows){const {p,qty,set,open,image}=row;total+=payPrice(p)*qty;original+=Number(p.price)*qty;quantity+=qty;
      const item=make("section","oc-item"),product=make("div","oc-product"),openProduct=()=>{cart.close();open();};
      if(image){const img=make("img");img.src=image;img.alt=p.name;img.tabIndex=0;img.setAttribute("role","button");img.setAttribute("aria-label",p.name+" detayını aç");img.onclick=openProduct;img.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openProduct();}};product.append(img);}
      product.append(make("strong","",p.name));
      const line=make("div","oc-item-line"), controls=make("div","oc-qty"), prices=make("div","oc-price");
      const minus=button("","−",()=>set(qty-1)),plus=button("","+",()=>set(qty+1));minus.setAttribute("aria-label","Adet azalt");plus.setAttribute("aria-label","Adet artır");plus.disabled=qty>=p.stock;controls.append(minus,make("span","",String(qty)),plus);
      if(discounted(p))prices.append(make("del","",money.format(Number(p.price)*qty)));prices.append(make("strong","",money.format(payPrice(p)*qty)));line.append(controls,prices);
      item.append(product,line,button("oc-remove","Ürünü sil",()=>set(0)));items.append(item);
    }
    const summary=make("section","oc-summary");summary.append(make("h3","","Sipariş Özeti"));
    const sum=(label,value,cls="")=>{const d=make("div",cls);d.append(make("span","",label),make("span","",value));summary.append(d);};
    sum("Ürünler Toplamı ("+quantity+" Adet)",money.format(original));sum("İndirim","−"+money.format(original-total));sum("Kargo","Henüz belirlenmedi");sum("Ürün Toplamı",money.format(total),"oc-total");summary.append(make("p","","Online ödeme henüz aktif değil."));grid.append(summary);
    const foot=make("div","oc-cart-foot"),cost=make("div");cost.append(make("small","","Ürün Toplamı"),make("strong","",money.format(total)));const checkout=button("","Satın Al →",()=>{});checkout.disabled=true;foot.append(cost,checkout);
    cart.replaceChildren(head,main,foot);document.querySelector("#cartIcon span").textContent="Sepetim ("+quantity+")";return true;
  };
  function card(p){
    const a=make("article","oc-live-card magly-tile");
    const open=button("magly-card-open","",()=>detail(p)),u=imageURL(p.images?.[0]);
    if(u){const img=make("img");img.src=u;img.alt=p.name;img.loading="lazy";open.append(img);}
    else open.append(make("div","oc-no-photo","Fotoğraf yok"));
    open.append(make("h3","magly-name",p.name));
    if(discounted(p)){const old=make("div","magly-old");old.append(make("del","",tl(p.price)));if(Number(p.price)>0){old.append(document.createTextNode(" "),make("span","","%"+Math.round((1-payPrice(p)/Number(p.price))*100)));}open.append(old);}
    open.append(make("strong","",tl(payPrice(p))));
    const status=make("small","oc-card-status",p.stock>0?"":"Stokta yok");status.setAttribute("role","status");
    const plus=button("oc-live-plus","+",()=>addProduct(p,status));plus.setAttribute("aria-label",p.name+" ürününü sepete ekle");plus.disabled=!(p.stock>0);
    a.append(open,status,plus);return a;
  }
  function section(items,title){const area=make("section","oc-live-products");area.append(make("h2","",title));const grid=make("div","oc-live-grid");items.forEach(p=>grid.append(card(p)));area.append(grid);return area;}
  const normalized=s=>String(s||"").trim().toLocaleLowerCase("tr-TR");
  const taxonomy=window.OC_CATEGORIES?{...window.OC_CATEGORIES.tree,Markalar:window.OC_CATEGORIES.brands}:{};
  function paths(branch,prefix=[]){const entries=Array.isArray(branch)?branch.map(x=>[x,[]]):Object.entries(branch||{});return entries.flatMap(([name,children])=>{const path=[...prefix,name];return [path,...paths(children,path)];});}
  // Campaign collections share the same product grid and one product identity.
  const quickCollections=new Map([
    ["Dikkat Çekenler",{title:"Dikkat Çekenler",sort:"popular",legacy:true}],
    ["Yeni Gelenler",{title:"Yeni Gelenler",icon:"new",sort:"newest",legacy:true}],
    ["İndirimli Ürünler",{title:"İndirimli Ürünler",icon:"discount",sort:"popular",legacy:true}],
    ["Çok Satanlar",{title:"Çok Satanlar",icon:"bestseller",sort:"bestsellers",legacy:true}],
    ["Sürpriz Paketler",{title:"Sürpriz Paketler",icon:"surprise",sort:"popular",legacy:false}],
    ["LEGO",{title:"LEGO Ürünleri",icon:"bricks",sort:"popular",legacy:false}],
    ["LEGO Ürünleri",{title:"LEGO Ürünleri",icon:"bricks",sort:"popular",legacy:false}]
  ].map(([label,options])=>[normalized(label),options]));
  const legacy={id:"magly",legacy:true,brand:"MAGLY",category:"Hobi",subcategory:"Manyetik Setler",name:"Magly Manyetik Yapı Blokları – 72 Parça",price:2229,sale_price:2000,age_groups:["3-5 Yaş","6-9 Yaş"],gender:"unisex",popularity_priority:0,bestseller_priority:0};
  window.ocAddLegacyProductInfo=el=>{const info=el?.querySelector(".mp-info");if(info&&!info.querySelector(".oc-product-data"))info.insertBefore(productData(legacy),info.querySelector("details"));};
  const lego=s=>/^lego(?:®|™|\s|$)/.test(normalized(s));
  function matches(p,path){
    const target=normalized(path), root=normalized(p.category), sub=normalized(p.subcategory);
    if((window.OC_CATEGORIES?.ageGroups||[]).some(age=>normalized(age)===target))return (p.age_groups||[]).some(age=>normalized(age)===target)||root===target;
    if(target===normalized("Yeni Gelenler"))return true;
    if(target===normalized("Dikkat Çekenler"))return Number(p.popularity_priority)>0||(!products.some(x=>Number(x.popularity_priority)>0)&&products.slice(0,15).includes(p))||p.legacy;
    if([normalized("İndirimli Ürünler"),normalized("Özel Fiyatlı Ürünler")].includes(target))return discounted(p);
    if(target===normalized("Çok Satanlar"))return Number(p.bestseller_priority)>0||root===target||sub.split(" / ").includes(target);
    if(target===normalized("Sürpriz Paketler"))return root===target||sub.split(" / ").includes(target)||/sürpriz\s+paket/.test(normalized(p.name));
    if([normalized("LEGO"),normalized("LEGO Ürünleri")].includes(target))return lego(p.brand)||lego(p.category)||root===normalized("Markalar")&&sub.split(" / ").some(lego);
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

  const fold=v=>String(v||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");
  const match=(v,q)=>fold(q).trim().split(/\s+/).every(t=>fold(v).includes(t));
  const cats=q=>paths(taxonomy).filter(p=>match(p.join(" "),q));
  const hits=q=>[...products,legacy].filter(p=>match([p.name,p.brand,p.category,p.subcategory,p.sku,p.description].join(" "),q));
  const prefix="Arama: ";
  function searchResults(target,q){
    if(!target.querySelector(":scope > h2, :scope > .oc-age-list-heading h2"))target.prepend(make("h2","","Arama sonuçları"));
    if(!target.querySelector(":scope > .oc-crumb")){const crumb=make("div","oc-crumb");target.prepend(crumb);if(window.ocBreadcrumb)window.ocBreadcrumb(crumb,["Arama: "+q]);}
    const items=[...new Map(hits(q).map(p=>[p.id,p])).values()];
    window.ocDrawAgeCatalogue({target,name:prefix+q,title:"Arama sonuçları: "+q,emptyText:"Aramanıza uygun ürün bulunamadı.",items,loaded:ready,failed,actions:{
      open:p=>p.legacy?window.showMagly():detail(p),
      add:(p,status)=>p.legacy?window.addMagly():addProduct(p,status),
      image:p=>p.legacy?"/IMG_5414.webp":imageURL(p.images?.[0])
    }});
    const categories=cats(q);if(categories.length){const group=make("div","oc-search-chips");categories.forEach(p=>group.append(button("",p.join(" / "),()=>window.ocCatalog(p.join(" / "),false))));const grid=target.querySelector(".oc-age-products-grid");if(grid)grid.before(group);}
  }
  const form=document.getElementById("searchform"),input=document.getElementById("search");
  if(form&&input){
    const panel=make("div","oc-search-panel");panel.hidden=true;document.body.append(panel);
    const css=make("style");css.textContent=".oc-search-panel{position:fixed;z-index:10000;background:#fff;color:#444;border-radius:12px;box-shadow:0 8px 30px #0003;padding:14px;overflow:auto}.oc-search-panel[hidden]{display:none!important}.oc-search-panel h3{font-size:16px;margin:12px 0 8px}.oc-search-chips{display:flex;flex-wrap:wrap;gap:8px;padding:8px}.oc-search-chips button,.oc-search-all{border:0;background:#e90000;color:white;border-radius:9px;padding:9px 12px;font:inherit}.oc-search-hit{display:flex;align-items:center;gap:10px;width:100%;background:white;border:0;border-bottom:1px solid #eee;text-align:left;padding:10px;color:#333;font:inherit}.oc-search-hit img{width:44px;height:44px;object-fit:contain}.oc-search-close{display:block;margin-left:auto;background:white;border:0;font-weight:bold;color:#555}";document.head.append(css);
    let recent=[];try{recent=JSON.parse(localStorage.getItem("ocSearchRecent")||"[]");if(!Array.isArray(recent))recent=[];}catch{}
    function save(q){recent=[q,...recent.filter(x=>x!==q)].slice(0,8);try{localStorage.setItem("ocSearchRecent",JSON.stringify(recent));}catch{}}
    function close(){panel.hidden=true;input.setAttribute("aria-expanded","false");}
    function place(){const r=form.getBoundingClientRect();panel.style.left=Math.max(8,r.left)+"px";panel.style.top=(r.bottom+5)+"px";panel.style.width=Math.min(r.width,innerWidth-16)+"px";panel.style.maxHeight=Math.max(90,Math.min(480,innerHeight-r.bottom-14))+"px";}
    function submit(q){q=q.trim();if(!q)return;save(q);input.value=q;close();input.blur();window.ocCatalog(prefix+q,false);}
    function chips(title,values){if(!values.length)return;panel.append(make("h3","",title));const g=make("div","oc-search-chips");values.forEach(q=>g.append(button("",q,()=>submit(q))));panel.append(g);}
    function draw(){panel.replaceChildren(button("oc-search-close","KAPAT",close));const q=input.value.trim();if(!q){chips("Son Aramalarınız",recent);chips("Önerilen Aramalar",["Magly","Araba","LEGO","Barbie","Peluş","Puzzle"]);}else{const h=hits(q),c=cats(q);if(h.length){panel.append(make("h3","","Ürünler"));h.slice(0,6).forEach(p=>{const b=button("oc-search-hit","",()=>{save(q);close();input.blur();p.legacy?window.showMagly():window.ocNavigateProduct(p.id);});const u=p.legacy?"/IMG_5414.webp":imageURL(p.images?.[0]);if(u){const i=make("img");i.src=u;i.alt="";b.append(i);}b.append(make("span","",p.name));panel.append(b);});}if(c.length){panel.append(make("h3","","Kategoriler"));c.slice(0,6).forEach(p=>panel.append(button("oc-search-hit",p.join(" / "),()=>{save(q);close();input.blur();window.ocCatalog(p.join(" / "),false);})));}if(!h.length&&!c.length)panel.append(make("p","",ready?"Sonuç bulunamadı.":"Katalog yükleniyor…"));panel.append(button("oc-search-all","Tüm sonuçları göster",()=>submit(q)));}panel.hidden=false;input.setAttribute("aria-expanded","true");place();}
    input.autocomplete="off";input.addEventListener("focus",draw);input.addEventListener("input",e=>{e.stopImmediatePropagation();draw();},true);form.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation();submit(input.value);},true);document.addEventListener("pointerdown",e=>{if(!panel.contains(e.target)&&!form.contains(e.target))close();});input.addEventListener("keydown",e=>{if(e.key==="Escape")close();});window.addEventListener("resize",()=>{if(!panel.hidden)place();});window.addEventListener("scroll",()=>{if(!panel.hidden)place();},{passive:true});window.addEventListener("oc:catalogue-ready",()=>{if(!panel.hidden)draw();});
  }

  function drawCategory(){
    if(!activePath)return;
    const target=document.querySelector("#ocCatalog .oc-list-body");if(!target)return;
    const searching=activePath.startsWith(prefix),q=searching?activePath.slice(prefix.length):"";
    const ageList=window.OC_CATEGORIES?.ageGroups||[],age=ageList.find(a=>normalized(a)===normalized(activePath));
    const quick=quickCollections.get(normalized(activePath));
    const list=searching?hits(q):products.filter(p=>matches(p,activePath));
    if(typeof window.ocDrawAgeCatalogue==="function"){
      if(!searching&&(matches(legacy,activePath)||quick?.legacy))list.push(legacy);
      const items=[...new Map(list.map(p=>[p.id,p])).values()];
      window.ocDrawAgeCatalogue({target,name:age||activePath,title:searching?"Arama sonuçları: "+q:quick?.title||(!age?activePath.split(" / ").at(-1):undefined),campaignIcon:quick?.icon,initialSort:quick?.sort,emptyText:searching?"Aramanıza uygun ürün bulunamadı.":!age?"Bu kategoriye henüz ürün eklenmedi.":undefined,items,loaded:ready,failed,actions:{
        open:p=>p.legacy?window.showMagly():detail(p),
        add:(p,status)=>p.legacy?window.addMagly():addProduct(p,status),
        image:p=>p.legacy?"/IMG_5414.webp":imageURL(p.images?.[0])
      }});
      if(searching){const group=make("div","oc-search-chips");cats(q).forEach(p=>group.append(button("",p.join(" / "),()=>window.ocCatalog(p.join(" / "),false))));if(group.children.length)target.querySelector(".oc-age-products-grid")?.before(group);}
      return;
    }
    if(searching){searchResults(target,q);return;}
    if(!ready)return;
    target.querySelector(".oc-live-products")?.remove();
    if(list.length){for(const p of target.querySelectorAll(":scope > p"))if(p.textContent==="Bu kategoriye henüz ürün eklenmedi.")p.hidden=true;target.append(section(list,"Ürünler"));}
  }
  if(typeof window.ocCatalog==="function"){const old=window.ocCatalog;window.ocCatalog=function(name,...args){const result=old.call(this,name,...args);activePath=String(name||"");drawCategory();return result;};}
  function discoverProducts(){
    const old=document.querySelector(".discover");if(!old)return;
    const pool=products.filter(p=>p.images?.some(imageURL));if(!pool.length)return;
    const d=old.cloneNode(false);old.replaceWith(d);d.classList.add("oc-discover-live");d.style.background="";
    const css=make("style");css.textContent=`.oc-discover-live.discover{display:block!important;position:relative;min-height:0!important;padding:20px 40px 32px;box-sizing:border-box;border-radius:22px;background:linear-gradient(135deg,#fff5e8,#e8f3ff)!important;color:#19254e;overflow:hidden}.oc-discover-live .oc-discover-title{font-size:clamp(22px,3vw,36px);font-weight:800;margin:0 0 5px}.oc-discover-live .oc-discover-sub{font-size:13px;margin:0 0 15px;color:#526078}.oc-discover-live .oc-discover-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.oc-discover-live .oc-discover-card{display:flex;flex-direction:column;align-items:center;min-width:0;border:0!important;border-radius:16px;background:white!important;color:#19254e!important;padding:8px!important;cursor:pointer;box-shadow:0 4px 14px #19254e12}.oc-discover-card img{width:100%;aspect-ratio:1.2;object-fit:contain;display:block}.oc-discover-card span{font-size:13px;font-weight:650;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;margin:8px 0}.oc-discover-live .discover-prev,.oc-discover-live .discover-next{width:30px;height:30px;top:55%;z-index:2;box-shadow:0 2px 8px #0002}.oc-discover-live .discover-prev{left:5px}.oc-discover-live .discover-next{right:5px}.oc-discover-live .oc-discover-grid{animation:ocDiscoverIn .45s ease}@keyframes ocDiscoverIn{from{opacity:.25;transform:translateY(4px)}to{opacity:1;transform:none}}@media(max-width:600px){.oc-discover-live.discover{padding:15px 30px 22px}.oc-discover-live .oc-discover-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.oc-discover-card span{font-size:11px}}@media(prefers-reduced-motion:reduce){.oc-discover-live .oc-discover-grid{animation:none}}`;document.head.append(css);
    d.append(make("h2","oc-discover-title","Hemen Keşfet"),make("p","oc-discover-sub","Öncü’de keşfedilecek çok şey var!"));
    const grid=make("div","oc-discover-grid");d.append(grid);
    const groups=new Map();for(const p of pool){const k=p.category||"";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const queues=shuffle([...groups.values()].map(shuffle)),ordered=[];while(queues.some(q=>q.length)){for(const q of queues)if(q.length)ordered.push(q.shift());}
    let offset=0,pause=0;const count=()=>Math.min(ordered.length,matchMedia("(max-width:600px)").matches?2:3);
    function draw(){grid.replaceChildren();for(let j=0;j<count();j++){const p=ordered[(offset+j)%ordered.length];const b=button("oc-discover-card","",()=>detail(p));const img=make("img");const urls=p.images.map(imageURL).filter(Boolean);let ix=0;img.src=urls[ix];img.alt=p.name;img.decoding="async";img.onerror=()=>{if(++ix<urls.length)img.src=urls[ix];else img.hidden=true;};b.append(img,make("span","",p.name));grid.append(b);}}
    function move(dir){offset=(offset+dir*count()+ordered.length)%ordered.length;draw();}
    for(const [dir,label] of [[-1,"‹"],[1,"›"]]){const b=button(dir<0?"discover-prev":"discover-next",label,()=>{pause=Date.now()+12000;move(dir)});b.setAttribute("aria-label",dir<0?"Önceki ürünler":"Sonraki ürünler");d.append(b);}
    let x=0;d.addEventListener("touchstart",e=>x=e.touches[0].clientX,{passive:true});d.addEventListener("touchend",e=>{const delta=e.changedTouches[0].clientX-x;if(Math.abs(delta)>45){pause=Date.now()+12000;move(delta<0?1:-1)}},{passive:true});matchMedia("(max-width:600px)").addEventListener("change",draw);
    draw();setInterval(()=>{if(document.hidden||Date.now()<pause||d.matches(":hover,:focus-within")||matchMedia("(prefers-reduced-motion:reduce)").matches||ordered.length<=count())return;const rect=d.getBoundingClientRect();if(rect.bottom>0&&rect.top<innerHeight)move(1);},7000);
  }
  async function run(){
    try {
      for(let from=0;;from+=500){
        const endpoint=base+"/rest/v1/store_products?select=id,name,brand,sku,category,subcategory,description,price,sale_price,stock,images,age_groups,gender,popularity_priority,bestseller_priority,created_at&status=eq.published&order=created_at.desc,id.desc&limit=500&offset="+from;
        const response=await fetch(endpoint,{cache:"no-store",headers:{apikey:key,Accept:"application/json"}});
        if(!response.ok)throw Error("catalog "+response.status);
        const batch=await response.json();if(!Array.isArray(batch))throw Error("invalid catalog");products.push(...batch);if(batch.length<500)break;
      }
      ready=true;
      discoverProducts();
      for(const [id,n] of cartItems){const p=products.find(p=>p.id===id);if(!p||p.stock<=0)cartItems.delete(id);else cartItems.set(id,Math.min(n,p.stock));}persistCart();window.ocRefreshLegacyCart?.();
      if(products.length){
        const feature=document.getElementById("magly-feature"), anchor=feature||home.querySelector(".hero");
        const fresh=section(products.slice(0,16),"Yeni Gelenler");
        const featured=products.filter(p=>Number(p.popularity_priority)>0).sort((a,b)=>Number(b.popularity_priority)-Number(a.popularity_priority));
        const picks=(featured.length?featured:products).slice(0,15);
        function enhance(area,grid,title,route){
          area.classList.add("oc-home-vitrine");grid.classList.add("oc-vitrine-track");
          const heading=area.querySelector("h2"),bar=make("div","oc-vitrine-heading");
          heading.before(bar);bar.append(heading);
          bar.append(button("oc-vitrine-all","Tümünü Gör ›",()=>window.ocCatalog(route,false)));
          const controls=make("div","oc-vitrine-controls");
          const move=dir=>{const first=grid.firstElementChild;if(!first)return;const step=first.getBoundingClientRect().width+12;if(dir>0&&grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-4)grid.scrollTo({left:0,behavior:"smooth"});else grid.scrollBy({left:dir*step,behavior:"smooth"});};
          for(const [dir,label] of [[-1,"‹"],[1,"›"]]){const b=button("oc-vitrine-arrow",label,()=>move(dir));b.setAttribute("aria-label",dir<0?"Önceki ürün":"Sonraki ürün");controls.append(b);}
          area.append(controls);let pause=0;
          for(const event of ["pointerdown","focusin","touchstart","wheel"])area.addEventListener(event,()=>{pause=Date.now()+12000;},{passive:true});
          setInterval(()=>{const rect=area.getBoundingClientRect();if(document.hidden||Date.now()<pause||area.matches(":hover,:focus-within")||rect.bottom<0||rect.top>innerHeight||matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(grid.scrollWidth>grid.clientWidth+4)move(1);},5000);
        }
        if(anchor)anchor.before(fresh);else home.prepend(fresh);
        enhance(fresh,fresh.querySelector(".oc-live-grid"),"Yeni Gelenler","Yeni Gelenler");
        if(feature){const grid=feature.querySelector(".magly-list");if(grid){picks.forEach(p=>grid.append(card(p)));enhance(feature,grid,"Dikkat Çekenler","Dikkat Çekenler");}}
      }drawCategory();
    }catch(e){failed=true;drawCategory();console.warn("Yeni ürün kataloğu şu anda yüklenemedi.");}
    finally{window.ocStoreCatalogueLoaded=true;window.dispatchEvent(new Event("oc:catalogue-ready"));}
  }
  run();
})();
