/* Age collections: responsive vertical grid, two filters, and catalogue ordering. */
(() => {
  "use strict";
  const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
  const button=(cls,text,click)=>{const el=make("button",cls,text);el.type="button";el.addEventListener("click",click);return el;};
  const genders=[["boy","Erkek"],["girl","Kız"],["unisex","Kız-Erkek"]];
  const ranges=[[0,100],[100,200],[200,300],[300,400],[400,500],[500,Infinity]];
  const sorts=[["popular","Popüler"],["ascending","Fiyata göre artan"],["descending","Fiyata göre azalan"],["bestsellers","Çok satanlar"],["newest","Yeni gelenler"],["discount","İndirim oranına göre"]];
  const number=new Intl.NumberFormat("tr-TR"), money=new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
  const price=p=>p.sale_price!=null&&Number(p.sale_price)<Number(p.price)?Number(p.sale_price):Number(p.price);
  const discount=p=>Number(p.price)>0?Math.max(0,1-price(p)/Number(p.price)):0;
  const empty=()=>({genders:[],ranges:[],min:"",max:"",sort:"popular"});
  const copy=s=>({...s,genders:[...s.genders],ranges:[...s.ranges]});
  const states=new Map();
  let sheet=null;
  const dismiss=()=>{if(sheet?.open)sheet.close();};
  window.addEventListener("popstate",dismiss);
  const inRange=(amount,i)=>amount>=ranges[i][0]&&amount<ranges[i][1];
  const genderPass=(p,s)=>!s.genders.length||s.genders.includes(p.gender);
  const pricePass=(p,s)=>{const amount=price(p);return (!s.ranges.length||s.ranges.some(i=>inRange(amount,i)))&&(s.min===""||amount>=Number(s.min))&&(s.max===""||amount<=Number(s.max));};
  const valid=s=>(s.min===""||Number.isFinite(Number(s.min))&&Number(s.min)>=0)&&(s.max===""||Number.isFinite(Number(s.max))&&Number(s.max)>=0)&&(s.min===""||s.max===""||Number(s.min)<=Number(s.max));
  function matching(items,s){return valid(s)?items.filter(p=>genderPass(p,s)&&pricePass(p,s)):[];}
  const date=p=>Date.parse(p.created_at)||0;
  function ordered(items,s){
    const newer=(a,b)=>date(b)-date(a);
    const order={popular:(a,b)=>(b.popularity_priority||0)-(a.popularity_priority||0),ascending:(a,b)=>price(a)-price(b),descending:(a,b)=>price(b)-price(a),bestsellers:(a,b)=>(b.bestseller_priority||0)-(a.bestseller_priority||0),newest:newer,discount:(a,b)=>discount(b)-discount(a)};
    return [...items].sort((a,b)=>order[s.sort](a,b)||newer(a,b));
  }
  function createSheet(title,opener,cls){
    dismiss();
    const d=make("dialog","oc-age-sheet "+cls);sheet=d;d.setAttribute("aria-label",title);
    const heading=make("header","oc-age-sheet-head"),headingText=make("h2","",title),x=button("oc-age-sheet-close","×",()=>d.close());x.setAttribute("aria-label","Kapat");
    heading.append(headingText,x);const content=make("div","oc-age-sheet-body");d.append(heading,content);
    d.addEventListener("click",e=>{if(e.target===d)d.close();});
    d.addEventListener("close",()=>{d.remove();if(sheet===d){sheet=null;document.documentElement.classList.remove("oc-age-sheet-active");}if(opener.isConnected)opener.focus({preventScroll:true});},{once:true});
    document.body.append(d);document.documentElement.classList.add("oc-age-sheet-active");d.showModal();
    return {d,content};
  }
  function optionsGroup(title,opened){
    const group=make("details","oc-age-filter-group");group.open=opened;group.append(make("summary","",title));const inner=make("div","oc-age-filter-options");group.append(inner);return {group,inner};
  }
  function checkRow(label,checked,change){
    const row=make("label","oc-age-check"),input=make("input");input.type="checkbox";input.checked=checked;input.addEventListener("change",()=>change(input.checked));const count=make("span","oc-age-option-count");row.append(input,make("span","",label),count);return {row,input,count};
  }
  function productCard(p,actions){
    const card=make("article","oc-age-product-card"), open=button("oc-age-product-open","",()=>actions.open(p));open.setAttribute("aria-label",p.name+" ürününü incele");
    const photo=make("div","oc-age-product-photo"),url=actions.image(p);
    if(url){const img=make("img");img.src=url;img.alt=p.name;img.loading="lazy";img.decoding="async";photo.append(img);}else photo.append(make("span","","Fotoğraf bulunmuyor"));
    if(discount(p)>0)photo.append(make("span","oc-age-discount","%"+Math.round(discount(p)*100)+" indirim"));
    open.append(photo,make("h3","oc-age-product-name",p.name));
    const costs=make("div","oc-age-product-prices");
    if(discount(p)>0)costs.append(make("del","",money.format(Number(p.price))));
    costs.append(make("strong","",money.format(price(p))));
    const status=make("small","oc-age-product-status");status.setAttribute("role","status");
    const cart=button("oc-age-cart-button",p.legacy||p.stock>0?"Sepete Ekle":"Stokta Yok",()=>actions.add(p,status));cart.disabled=!p.legacy&&!(p.stock>0);
    card.append(open,costs,status,cart);return card;
  }
  window.ocDrawAgeCatalogue=({target,name,title:displayTitle,campaignIcon,initialSort="popular",emptyText="Bu yaş grubuna henüz ürün eklenmedi.",items,loaded,failed,actions})=>{
    dismiss();
    const state=states.get(name)||{...empty(),sort:initialSort};states.set(name,state);
    target.classList.add("oc-age-collection");
    target.classList.toggle("oc-quick-collection",Boolean(campaignIcon));
    if(campaignIcon)target.dataset.campaign=campaignIcon;else delete target.dataset.campaign;
    const title=target.querySelector(":scope > h2, :scope > .oc-age-list-heading h2"),crumb=target.querySelector(":scope > .oc-crumb");
    if(!title||!crumb)return;
    for(const child of [...target.children])if(child!==title&&child!==crumb)child.remove();
    const bar=make("div","oc-age-toolbar"),heading=make("div","oc-age-list-heading"),count=make("span","oc-age-result-count");count.setAttribute("role","status");
    const grid=make("div","oc-age-products-grid");
    const filterLabel=make("span","","Filtrele"),sortLabel=make("span","","Sırala");
    const filterBtn=button("oc-age-toolbar-btn oc-age-filter-btn","",openFilters),sortBtn=button("oc-age-toolbar-btn oc-age-sort-btn","",openSort);
    filterBtn.append(make("span","oc-age-filter-icon"),filterLabel);const sortIcon=make("span","oc-age-sort-icon");sortIcon.setAttribute("aria-hidden","true");sortBtn.append(sortIcon,sortLabel);
    bar.append(filterBtn,sortBtn);title.textContent=displayTitle||name+" Oyuncakları";
    if(campaignIcon){
      const current=crumb.querySelector('[aria-current="page"]');
      if(current)current.textContent=displayTitle||name;
      const icon=make("img","oc-quick-heading-icon");icon.src="/assets/nav-3d/"+campaignIcon+".webp";icon.alt="";icon.width=76;icon.height=76;icon.decoding="async";
      const words=make("div","oc-quick-heading-text");words.append(title,count);
      heading.append(icon,words);target.append(heading,bar,grid);
    }else{heading.append(title,count);target.append(bar,heading,grid);}
    function draw(){
      const list=ordered(matching(items,state),state);
      const applied=state.genders.length+state.ranges.length+Number(state.min!==""||state.max!=="");
      filterLabel.textContent=applied?"Filtrele · "+applied:"Filtrele";
      sortLabel.textContent=state.sort===initialSort?"Sırala":sorts.find(([key])=>key===state.sort)[1];
      count.textContent=(!loaded&&!failed?"Yükleniyor…":number.format(list.length)+" ürün bulundu");
      grid.replaceChildren();
      list.forEach(p=>grid.append(productCard(p,actions)));
      if(failed)grid.append(make("p","oc-age-empty","Ürün listesi tam yüklenemedi. Sayfayı yenileyip tekrar deneyin."));
      else if(loaded&&!list.length)grid.append(make("p","oc-age-empty",applied?"Seçilen filtrelere uygun ürün bulunamadı.":emptyText));
    }
    function openFilters(){
      let draft=copy(state);
      const {d,content}=createSheet("Filtrele",filterBtn,"oc-age-filter-sheet");
      const genderGroup=optionsGroup("Cinsiyet",true),priceGroup=optionsGroup("Fiyat Aralığı",true);
      const genderRows=genders.map(([key,label])=>{const item=checkRow(label,draft.genders.includes(key),checked=>{draft.genders=checked?[...draft.genders,key]:draft.genders.filter(x=>x!==key);refresh();});genderGroup.inner.append(item.row);return item;});
      const limits=make("div","oc-age-price-limits"),makeLimit=(label,field)=>{
        const wrap=make("label","oc-age-limit",label),input=make("input");input.type="number";input.min="0";input.step="0.01";input.inputMode="decimal";input.placeholder=field==="min"?"0":"Üst sınır yok";input.value=draft[field];wrap.append(input);limits.append(wrap);
        input.addEventListener("input",()=>{draft[field]=input.value;draft.ranges=[];refresh();});return input;
      };
      const low=makeLimit("En az (TL)","min"),high=makeLimit("En çok (TL)","max");priceGroup.inner.append(limits);
      const rangeRows=ranges.map(([lo,hi],i)=>{const text=hi===Infinity?number.format(lo)+" TL ve üzeri":number.format(lo)+" – "+number.format(hi)+" TL";const item=checkRow(text,draft.ranges.includes(i),checked=>{draft.ranges=checked?[...draft.ranges,i]:draft.ranges.filter(x=>x!==i);draft.min=draft.max="";low.value=high.value="";refresh();});priceGroup.inner.append(item.row);return item;});
      content.append(genderGroup.group,priceGroup.group);
      const error=make("p","oc-age-filter-error");error.setAttribute("role","alert");content.append(error);
      const footer=make("footer","oc-age-sheet-footer");
      const clear=button("oc-age-clear","Temizle",()=>{draft={...empty(),sort:state.sort};low.value=high.value="";refresh();});
      const apply=button("oc-age-apply","Uygula",()=>{if(!valid(draft)||!low.validity.valid||!high.validity.valid)return;Object.assign(state,copy(draft));d.close();draw();});
      footer.append(clear,apply);d.append(footer);
      function refresh(){
        genderRows.forEach((r,i)=>{const key=genders[i][0];r.input.checked=draft.genders.includes(key);r.count.textContent=number.format(items.filter(p=>p.gender===key&&pricePass(p,draft)).length);});
        rangeRows.forEach((r,i)=>{r.input.checked=draft.ranges.includes(i);r.count.textContent=number.format(items.filter(p=>genderPass(p,draft)&&inRange(price(p),i)).length);});
        const ok=valid(draft)&&low.validity.valid&&high.validity.valid;apply.disabled=!ok;error.textContent=ok?"":"Geçerli bir fiyat aralığı girin.";apply.textContent="Uygula · "+number.format(matching(items,draft).length);
      }
      refresh();
    }
    function openSort(){
      const {d,content}=createSheet("Sırala",sortBtn,"oc-age-sort-sheet");
      const list=make("div","oc-age-sort-list");
      sorts.forEach(([key,label])=>{
        const b=button("oc-age-sort-choice",label,()=>{state.sort=key;d.close();draw();});b.setAttribute("aria-pressed",String(state.sort===key));if(state.sort===key)b.append(make("span","oc-age-sort-check","✓"));list.append(b);
      });content.append(list);
    }
    draw();
  };
})();
