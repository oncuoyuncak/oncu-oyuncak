/* Browser history and accessible, full-screen product image viewer.
   Applies to the historic Magly product and all products from the admin panel. */
(() => {
  "use strict";
  const home=document.querySelector("body > main.wrap");
  if(!home||typeof window.showMagly!=="function"||typeof window.ocCatalog!=="function")return;
  const rawMagly=window.showMagly,rawCategory=window.ocCatalog;
  const stateKey="ocStoreView";
  let current=null,baseView={view:"home"},routeToken=0,viewer=null,scrollTimer=0,restoring=false;
  const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
  const btn=(cls,label,text,handler)=>{const b=node("button",cls,text);b.type="button";b.setAttribute("aria-label",label);b.onclick=handler;return b;};
  const ident=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
  const rootFor=r=>r.view==="category"?{view:"category",name:r.name,has:!!r.has}:r.parent||{view:"home"};
  const sameBase=(a,b)=>a.view===b.view&&(a.view!=="category"||a.name===b.name&&a.has===b.has);
  const productEl=()=>document.getElementById("maglyProduct");
  const galleryIndex=()=>{const t=productEl()?.querySelector(".mp-track");return t?Math.round(t.scrollLeft/Math.max(1,t.clientWidth)):0;};
  const urlFor=r=>{
    if(r.view==="home")return location.pathname+location.search;
    if(r.view==="category")return "#kategori-"+encodeURIComponent(r.name.split(" / ").join("/"));
    if(r.view==="photo")return "#urun-"+encodeURIComponent(r.id)+"/fotograf-"+(r.index+1);
    return "#urun-"+encodeURIComponent(r.id);
  };
  function remember(){
    if(!current||restoring||history.state?.[stateKey]?.key!==current.key)return;
    if(current.view==="photo")return;
    current={...current,y:window.scrollY};
    if(current.view==="product"){current.index=galleryIndex();current.expanded=!!productEl()?.querySelector(".mp-info details:not(.oc-product-data)[open]");current.infoExpanded=!!productEl()?.querySelector(".oc-product-data[open]");}
    history.replaceState({...history.state,[stateKey]:current},"");
  }
  function commit(next,replace=false){
    clearTimeout(scrollTimer);remember();
    current={...next,key:ident()};
    const state={...(history.state||{}),[stateKey]:current};
    if(replace)history.replaceState(state,"",urlFor(current));else history.pushState(state,"",urlFor(current));
    render(current);
  }
  function goHome(){if(current?.view==="home"){window.scrollTo(0,0);return;}commit({view:"home",y:0});}
  function goCategory(name,has){
    if(!name)return;
    const next={view:"category",name:String(name),has:!!has,y:0};
    if(current?.view==="category"&&sameBase(current,next)){window.scrollTo(0,0);return;}
    commit(next);
  }
  function goProduct(id){
    if(current?.view==="product"&&current.id===id)return;
    const parent={...rootFor(current||{view:"home"})};
    if(!current||current.view==="home"||current.view==="category")parent.y=window.scrollY;
    commit({view:"product",id,parent,y:0,index:0,canBack:true});
  }
  window.showMagly=()=>goProduct("magly");
  window.ocNavigateProduct=goProduct;
  window.ocCatalog=goCategory;
  // The old header/breadcrumb listeners also change visibility. Run before
  // them so there is one, and only one, browser history entry per action.
  window.addEventListener("click",e=>{
    if(e.target.closest?.('a[href="#anasayfa"],#homeIcon')){e.preventDefault();e.stopImmediatePropagation();goHome();}
  },true);
  function clearProduct(){const p=productEl();if(p?.open)p.close();document.body.classList.remove("product-view");}
  function applyBase(route){
    if(sameBase(baseView,route))return;
    if(route.view==="category")rawCategory(route.name,route.has);
    else {const c=document.getElementById("ocCatalog");if(c)c.hidden=true;home.hidden=false;}
    baseView={...route};
  }
  function restoreScroll(y,token){
    const top=Number.isFinite(y)?y:0;
    window.scrollTo({top,behavior:"instant"});
    requestAnimationFrame(()=>{if(token===routeToken){window.scrollTo({top,behavior:"instant"});requestAnimationFrame(()=>{if(token===routeToken)restoring=false;});}});
  }
  function restoreProductState(route){
    const p=productEl(),track=p?.querySelector(".mp-track");
    if(track){const i=Math.max(0,Math.min(track.querySelectorAll("img").length-1,route.index||0));track.scrollTo({left:i*track.clientWidth,behavior:"instant"});}
    const details=p?.querySelector(".mp-info details:not(.oc-product-data)");if(details)details.open=!!route.expanded;const info=p?.querySelector(".oc-product-data");if(info)info.open=!!route.infoExpanded;
  }
  function render(route){
    const token=++routeToken;restoring=true;
    clearTimeout(scrollTimer);
    // Any transient existing modal must not obscure the restored page.
    for(const id of ["magly-confirm","cartDialog","categoryDrawer"]){const d=document.getElementById(id);if(d?.open)d.close();}
    if(route.view!=="photo")closeViewerUI();
    if(route.view==="home"||route.view==="category"){
      clearProduct();applyBase(rootFor(route));restoreScroll(route.y,token);return;
    }
    const parent=rootFor(route),p=productEl(),isSame=p?.open&&p.dataset.productId===route.id;
    if(!isSame){
      clearProduct();applyBase(parent);
      if(route.id==="magly"){rawMagly();const el=productEl();if(el){el.dataset.productId="magly";window.ocAddLegacyProductInfo?.(el);}}
      else if(!window.ocRenderStoreProduct?.(route.id)){
        if(!window.ocStoreCatalogueLoaded){
          window.addEventListener("oc:catalogue-ready",()=>{if(token===routeToken)render(route)},{once:true});restoring=false;return;
        }
        // Archived or missing product: a safe return to the catalogue.
        const fallback={...parent,key:ident(),y:parent.y||0};current=fallback;history.replaceState({...history.state,[stateKey]:fallback},"",urlFor(fallback));render(fallback);return;
      }
    }
    enhanceProduct();
    if(route.view==="photo"){
      // Gallery uses the product's underlying scroll position.
      restoreProductState({...route,index:route.index});restoreScroll(route.y,token);showViewer(route.index||0);
    }else{
      restoreProductState(route);restoreScroll(route.y,token);
    }
  }
  function returnFromProduct(){
    if(current?.view!=="product")return;
    if(current.canBack)history.back();else commit({...rootFor(current),y:current.parent?.y||0},true);
  }
  function openPhoto(index){
    if(current?.view!=="product")return;
    const p=productEl(),images=p?.querySelectorAll(".mp-track img");if(!images?.length)return;
    const i=Math.max(0,Math.min(images.length-1,index||0));
    commit({view:"photo",id:current.id,parent:current.parent,y:window.scrollY,index:i,expanded:!!p.querySelector(".mp-info details:not(.oc-product-data)[open]"),infoExpanded:!!p.querySelector(".oc-product-data[open]"),canBack:true});
  }
  function closePhoto(){
    if(current?.view!=="photo")return;
    if(current.canBack)history.back();else commit({view:"product",id:current.id,parent:current.parent,y:current.y,index:current.index,expanded:current.expanded,infoExpanded:current.infoExpanded,canBack:false},true);
  }
  function setPhotoIndex(index){
    if(current?.view!=="photo")return;
    current={...current,index};history.replaceState({...history.state,[stateKey]:current},"",urlFor(current));
    const track=productEl()?.querySelector(".mp-track");if(track)track.scrollTo({left:index*track.clientWidth,behavior:"instant"});
  }
  function enhanceProduct(){
    const p=productEl();if(!p||p.dataset.viewerReady)return;p.dataset.viewerReady="true";
    for(const disclosure of p.querySelectorAll(".mp-info details"))disclosure.addEventListener("toggle",()=>{if(!restoring&&current?.view==="product")remember();});
    const top=p.querySelector(".mp-top"),track=p.querySelector(".mp-track");
    if(top){const back=btn("oc-product-back","Önceki sayfaya dön","‹ Geri",returnFromProduct);top.prepend(back);}
    if(!track||!track.querySelector("img"))return;
    const shell=node("div","oc-gallery-shell");track.before(shell);shell.append(track);
    track.addEventListener("scroll",()=>{if(!restoring&&current?.view==="product"){clearTimeout(scrollTimer);scrollTimer=setTimeout(remember,120);}},{passive:true});
    const zoom=btn("oc-gallery-zoom","Ürün fotoğraflarını büyüt","⌕ Büyüt",()=>openPhoto(galleryIndex()));shell.append(zoom);
    [...track.querySelectorAll("img")].forEach((img,i)=>{
      img.tabIndex=0;img.setAttribute("role","button");img.setAttribute("aria-label","Fotoğraf "+(i+1)+" büyüt");
      let start=null,moved=false;
      img.addEventListener("pointerdown",e=>{start=[e.clientX,e.clientY];moved=false;});
      img.addEventListener("pointermove",e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>10)moved=true;});
      img.addEventListener("pointercancel",()=>{moved=true;start=null;});
      img.addEventListener("click",()=>{if(!moved)openPhoto(i);start=null;moved=false;});
      img.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openPhoto(i);}});
    });
  }
  function closeViewerUI(){
    if(!viewer)return;
    const v=viewer;viewer=null;document.body.classList.remove("oc-viewer-active");if(v.dialog.open)v.dialog.close();v.dialog.remove();
    if(v.focus?.isConnected)v.focus.focus({preventScroll:true});
  }
  function showViewer(start){
    const p=productEl();if(!p)return;
    const photos=[...p.querySelectorAll(".mp-track img")].map(img=>({src:img.currentSrc||img.src,alt:img.alt}));
    if(!photos.length){closePhoto();return;}
    closeViewerUI();
    const focus=document.activeElement;
    const dialog=node("dialog","oc-photo-viewer");dialog.id="ocPhotoViewer";dialog.setAttribute("aria-labelledby","ocViewerTitle");
    const heading=node("div","oc-viewer-heading"),top=node("div","oc-viewer-top"),title=node("h2","",""+(p.querySelector(".mp-info h2")?.textContent||"Ürün fotoğrafları"));title.id="ocViewerTitle";
    const counter=node("span","oc-viewer-count"),tools=node("div","oc-viewer-tools");heading.append(counter);
    const stage=node("div","oc-viewer-stage"),track=node("div","oc-viewer-track");
    const before=node("img","oc-viewer-image oc-viewer-neighbor oc-viewer-before"),img=node("img","oc-viewer-image oc-viewer-current"),after=node("img","oc-viewer-image oc-viewer-neighbor oc-viewer-after");
    for(const image of [before,img,after])image.draggable=false;
    before.alt=after.alt="";before.setAttribute("aria-hidden","true");after.setAttribute("aria-hidden","true");
    track.append(before,img,after);stage.append(track);
    const footer=node("div","oc-viewer-footer"),rail=node("div","oc-viewer-thumbs");rail.setAttribute("aria-label","Fotoğraf seçimi");footer.append(title,rail);
    let index=0,scale=1,x=0,y=0,offset=0,animation=0,targetIndex=null,playing=0;
    const MIN=1,MAX=4,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
    const iconButton=(cls,label,icon,fn)=>{const b=btn(cls,label,"",fn);const glyph=node("i","oc-viewer-icon "+icon);glyph.setAttribute("aria-hidden","true");b.append(glyph);b.title=label;return b;};
    const magnifier=iconButton("oc-viewer-control oc-viewer-magnifier","Yakınlaştır","oc-icon-magnifier",()=>{stopSlideshow();zoomTo(scale>1?1:2.5);});
    const play=iconButton("oc-viewer-control oc-viewer-play","Slayt gösterisini başlat","oc-icon-play",()=>playing?stopSlideshow():startSlideshow());
    const overview=iconButton("oc-viewer-control oc-viewer-overview","Tüm fotoğrafları göster","oc-icon-overview",()=>{stopSlideshow();toggleOverview(!rail.classList.contains("is-expanded"));});
    const close=iconButton("oc-viewer-close","Galeriyi kapat","oc-icon-close",closePhoto);
    tools.append(magnifier,play,overview,close);top.append(heading,tools);
    const prev=btn("oc-viewer-arrow oc-viewer-prev","Önceki fotoğraf","‹",()=>{stopSlideshow();select(index-1);});
    const next=btn("oc-viewer-arrow oc-viewer-next","Sonraki fotoğraf","›",()=>{stopSlideshow();select(index+1);});
    stage.append(prev,next);
    dialog.append(top,stage,footer);document.body.append(dialog);
    function bounds(){const w=stage.clientWidth,h=stage.clientHeight,ratio=(img.naturalWidth||1)/(img.naturalHeight||1);let iw=w,ih=w/ratio;if(ih>h){ih=h;iw=h*ratio;}return {maxX:Math.max(0,(iw*scale-w)/2),maxY:Math.max(0,(ih*scale-h)/2)};}
    function paint(){const b=bounds();x=clamp(x,-b.maxX,b.maxX);y=clamp(y,-b.maxY,b.maxY);img.style.transform=`translate3d(${x}px,${y}px,0) scale(${scale})`;stage.classList.toggle("is-zoomed",scale>1);magnifier.setAttribute("aria-pressed",String(scale>1));magnifier.title=scale>1?"Normal boyuta dön":"Yakınlaştır";magnifier.setAttribute("aria-label",magnifier.title);}
    function zoomTo(n,point){const old=scale;scale=clamp(n,MIN,MAX);if(scale===1){x=0;y=0;}else if(point){const r=stage.getBoundingClientRect(),px=point[0]-r.left-r.width/2,py=point[1]-r.top-r.height/2;x=px-(px-x)*scale/old;y=py-(py-y)*scale/old;}paint();}
    function slideOffset(value,smooth=false){offset=value;track.classList.toggle("is-sliding",smooth);track.style.transform=`translate3d(${value}px,0,0)`;}
    function neighbor(el,i){if(i<0||i>=photos.length){el.hidden=true;return;}el.hidden=false;if(el.getAttribute("src")!==photos[i].src)el.src=photos[i].src;}
    const thumbs=photos.map((photo,i)=>{const b=btn("oc-viewer-thumb","Fotoğraf "+(i+1),"",()=>{stopSlideshow();toggleOverview(false);select(i);});const im=node("img");im.src=photo.src;im.alt="";b.append(im);rail.append(b);return b;});
    function settle(i,update=true){
      clearTimeout(animation);animation=0;targetIndex=null;index=clamp(i,0,photos.length-1);slideOffset(0);scale=1;x=y=0;
      img.src=photos[index].src;img.alt=photos[index].alt||"Ürün fotoğrafı "+(index+1);neighbor(before,index-1);neighbor(after,index+1);counter.textContent=(index+1)+" / "+photos.length;
      prev.disabled=index===0;next.disabled=index===photos.length-1;prev.hidden=next.hidden=play.hidden=overview.hidden=photos.length<2;
      thumbs.forEach((b,j)=>b.setAttribute("aria-current",String(j===index)));
      if(!rail.classList.contains("is-expanded"))thumbs[index].scrollIntoView({block:"nearest",inline:"nearest",behavior:"smooth"});
      paint();if(update)setPhotoIndex(index);
    }
    function select(i,update=true,animate=true){
      if(animation){if(targetIndex!==null)settle(targetIndex,update);else{clearTimeout(animation);animation=0;slideOffset(0);}}
      i=clamp(i,0,photos.length-1);
      if(!animate||window.matchMedia("(prefers-reduced-motion: reduce)").matches){settle(i,update);return;}
      if(i===index){slideOffset(0,true);animation=setTimeout(()=>{animation=0;slideOffset(0);},220);return;}
      const direction=i>index?1:-1;
      if(scale>1){scale=1;x=y=0;paint();}
      neighbor(direction>0?after:before,i);
      targetIndex=i;
      // Keep the adjacent photo visible during the drag and animate it into place.
      slideOffset(-direction*stage.clientWidth,true);
      animation=setTimeout(()=>settle(i,update),235);
    }
    function toggleOverview(open){rail.classList.toggle("is-expanded",open);overview.setAttribute("aria-pressed",String(open));overview.title=open?"Küçük fotoğrafları kapat":"Tüm fotoğrafları göster";overview.setAttribute("aria-label",overview.title);}
    function stopSlideshow(){if(playing)clearInterval(playing);playing=0;play.setAttribute("aria-pressed","false");play.setAttribute("aria-label","Slayt gösterisini başlat");play.title=play.getAttribute("aria-label");play.querySelector("i").className="oc-viewer-icon oc-icon-play";}
    function startSlideshow(){zoomTo(1);toggleOverview(false);play.setAttribute("aria-pressed","true");play.setAttribute("aria-label","Slayt gösterisini durdur");play.title=play.getAttribute("aria-label");play.querySelector("i").className="oc-viewer-icon oc-icon-pause";playing=setInterval(()=>{if(!dialog.open){stopSlideshow();return;}select((index+1)%photos.length);},3000);}
    img.addEventListener("load",paint);
    stage.addEventListener("wheel",e=>{if(e.target.closest("button"))return;e.preventDefault();stopSlideshow();zoomTo(scale*Math.exp(-e.deltaY*.002),[e.clientX,e.clientY]);},{passive:false});
    stage.addEventListener("dblclick",e=>{if(e.target.closest("button"))return;e.preventDefault();stopSlideshow();zoomTo(scale>1?1:2.5,[e.clientX,e.clientY]);});
    const points=new Map();let gesture=null,tap=null;
    const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const midpoint=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2];
    stage.addEventListener("pointerdown",e=>{
      if(e.target.closest("button")||e.pointerType==="mouse"&&e.button!==0)return;stopSlideshow();e.preventDefault();stage.setPointerCapture(e.pointerId);
      if(animation){if(targetIndex!==null)settle(targetIndex);else{clearTimeout(animation);animation=0;slideOffset(0);}}
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(points.size===1)gesture={kind:"drag",start:[e.clientX,e.clientY],base:[x,y],time:Date.now(),pointer:e.pointerType};
      if(points.size===2){slideOffset(0);const [a,b]=[...points.values()];gesture={kind:"pinch",distance:Math.max(1,distance(a,b)),startScale:scale,mid:midpoint(a,b),base:[x,y]};tap=null;}
    });
    stage.addEventListener("pointermove",e=>{
      if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(points.size===2&&gesture?.kind==="pinch"){
        const [a,b]=[...points.values()],middle=midpoint(a,b),rect=stage.getBoundingClientRect(),origin=[gesture.mid[0]-rect.left-rect.width/2,gesture.mid[1]-rect.top-rect.height/2];
        scale=clamp(gesture.startScale*distance(a,b)/gesture.distance,MIN,MAX);
        const ratio=scale/gesture.startScale;
        x=origin[0]-(origin[0]-gesture.base[0])*ratio+middle[0]-gesture.mid[0];y=origin[1]-(origin[1]-gesture.base[1])*ratio+middle[1]-gesture.mid[1];paint();
      }else if(points.size===1&&gesture?.kind==="drag"){
        const dx=e.clientX-gesture.start[0],dy=e.clientY-gesture.start[1];
        if(scale>1){x=gesture.base[0]+dx;y=gesture.base[1]+dy;paint();}
        else if(!gesture.afterPinch&&Math.abs(dx)>Math.abs(dy)*.65){const edge=dx>0&&index===0||dx<0&&index===photos.length-1;slideOffset(clamp(dx*(edge ? .24 : 1),-stage.clientWidth,stage.clientWidth));}
      }
    });
    function end(e,cancel=false){
      if(!points.has(e.pointerId))return;points.delete(e.pointerId);
      if(gesture?.kind==="pinch"){if(points.size===1){const a=[...points.values()][0];gesture={kind:"drag",start:[a.x,a.y],base:[x,y],time:Date.now(),pointer:e.pointerType,afterPinch:true};}else gesture=null;return;}
      if(!cancel&&gesture?.kind==="drag"&&!gesture.afterPinch&&!points.size){
        const dx=e.clientX-gesture.start[0],dy=e.clientY-gesture.start[1],moved=Math.hypot(dx,dy);
        if(scale===1&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.15)select(index+(dx<0?1:-1));
        else{
          if(offset)select(index);
          if(moved<12&&e.pointerType!=="mouse"&&Date.now()-gesture.time<350){if(tap&&Date.now()-tap.time<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<35){zoomTo(scale>1?1:2.5,[e.clientX,e.clientY]);tap=null;}else tap={time:Date.now(),x:e.clientX,y:e.clientY};}
        }
      }else if(!points.size&&offset)select(index);
      if(!points.size)gesture=null;
    }
    stage.addEventListener("pointerup",e=>end(e));stage.addEventListener("pointercancel",e=>end(e,true));
    dialog.addEventListener("close",()=>{clearTimeout(animation);stopSlideshow();},{once:true});
    dialog.addEventListener("cancel",e=>{e.preventDefault();closePhoto();});
    dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();stopSlideshow();select(index-1);}else if(e.key==="ArrowRight"){e.preventDefault();stopSlideshow();select(index+1);}else if(e.key==="+"||e.key==="="){e.preventDefault();zoomTo(scale+.5);}else if(e.key==="-"){e.preventDefault();zoomTo(scale-.5);}});
    const resize=()=>paint();if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(resize);observer.observe(stage);dialog.addEventListener("close",()=>observer.disconnect(),{once:true});}
    viewer={dialog,focus};document.body.classList.add("oc-viewer-active");dialog.showModal();select(start,false,false);close.focus({preventScroll:true});
  }
  function initialRoute(){
    const s=history.state?.[stateKey];if(s&&["home","category","product","photo"].includes(s.view))return s;
    const hash=location.hash;
    if(hash.startsWith("#kategori-")){try{const name=decodeURIComponent(hash.slice(10)).split("/").join(" / ");return {view:"category",name,has:name==="Hobi"||name.includes("Manyetik Setler")||["Yeni Gelenler","Çok Satanlar","İndirimli Ürünler","3-5 Yaş","6-9 Yaş","10-12 Yaş","13+ Yaş"].includes(name),y:0,key:ident()};}catch{}}
    if(hash.startsWith("#urun-")){try{const [id,photo]=decodeURIComponent(hash.slice(6)).split("/");const isPhoto=/^fotograf-\d+$/.test(photo||"");return {view:isPhoto?"photo":"product",id,parent:{view:"home",y:0},index:isPhoto?Math.max(0,Number(photo.slice(9))-1):0,y:0,canBack:false,key:ident()};}catch{}}
    return {view:"home",y:window.scrollY,key:ident()};
  }
  if("scrollRestoration" in history)history.scrollRestoration="manual";
  current=initialRoute();history.replaceState({...history.state,[stateKey]:current},"");
  // Reload and shared product links resolve to the proper route too.
  if(current.view!=="home")render(current);
  window.addEventListener("popstate",e=>{clearTimeout(scrollTimer);current=e.state?.[stateKey]||initialRoute();render(current);});
  window.addEventListener("scroll",()=>{if(restoring||current?.view==="photo")return;clearTimeout(scrollTimer);scrollTimer=setTimeout(remember,120);},{passive:true});
})();
