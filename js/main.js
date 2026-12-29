"use strict";
const menu=document.querySelector("#menu-toggle"), nav=document.querySelector("#site-nav");
if(menu&&nav){
  document.documentElement.classList.add("js-nav");
  menu.hidden=false;
  const close=()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")};
  menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
  nav.addEventListener("click",e=>{if(e.target.closest("a"))close()});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){close();menu.focus()}});
}
const results=document.querySelector("#archive-results");
if(results){
  const search=document.querySelector("#archive-search"), category=document.querySelector("#archive-category"), yearFilter=document.querySelector("#archive-year"), sort=document.querySelector("#archive-sort"), count=document.querySelector("#archive-count"), empty=document.querySelector("#archive-empty");
  const cards=[...results.querySelectorAll(".archive-entry")];
  document.querySelector("#archive-controls").hidden=false;
  const query=new URLSearchParams(location.search);
  const allowed=(select,value)=>[...select.options].some(o=>o.value===value)?value:"";
  search.value=(query.get("q")||"").slice(0,300);
  category.value=allowed(category,query.get("category")||"");
  if(yearFilter)yearFilter.value=allowed(yearFilter,query.get("year")||"");
  sort.value=allowed(sort,query.get("sort")||"newest")||"newest";
  const permalink=()=>{
    const params=new URLSearchParams();
    if(search.value.trim())params.set("q",search.value.trim());
    if(category.value)params.set("category",category.value);
    if(yearFilter?.value)params.set("year",yearFilter.value);
    if(sort.value!=="newest")params.set("sort",sort.value);
    const url=new URL(location.href);url.search=params.toString();return url;
  };
  const update=()=>{
    const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean),cat=category.value,selectedYear=yearFilter?.value||"";
    const year=c=>Number(c.dataset.year)||0;
    const sorted=[...cards].sort((a,b)=>sort.value==="title"?a.querySelector("h3").textContent.localeCompare(b.querySelector("h3").textContent):sort.value==="oldest"?(year(a)||9999)-(year(b)||9999):year(b)-year(a));
    let visible=0;
    for(const card of sorted){card.hidden=Boolean((cat&&card.dataset.category!==cat)||(selectedYear&&card.dataset.year!==selectedYear)||terms.some(t=>!card.dataset.search.includes(t)));if(!card.hidden)visible++;results.append(card)}
    count.textContent=visible+" of "+cards.length+" references";
    empty.hidden=visible!==0;
    try{history.replaceState(null,"",permalink())}catch(error){/* static file previews may restrict history */}
  };
  const reset=()=>{search.value="";category.value="";if(yearFilter)yearFilter.value="";sort.value="newest";update();search.focus()};
  search.addEventListener("input",update);category.addEventListener("change",update);sort.addEventListener("change",update);
  yearFilter?.addEventListener("change",update);
  document.querySelector("#archive-reset").addEventListener("click",reset);
  document.querySelector("[data-reset-archive]").addEventListener("click",reset);
  const shareSearch=document.querySelector("[data-share-search]");
  if(shareSearch){shareSearch.hidden=false;shareSearch.addEventListener("click",async()=>{
    const status=document.querySelector(".search-share-status");
    try{await navigator.clipboard.writeText(permalink().href);status.textContent="Search link copied."}
    catch(error){status.textContent="Copy the URL from your address bar."}
  })}
  update();
}
const filters=[...document.querySelectorAll("[data-role-filter]")];
if(filters.length){
  document.querySelector(".role-toolbar").hidden=false;
  for(const button of filters)button.addEventListener("click",()=>{
    const role=button.dataset.roleFilter;let count=0;
    for(const other of filters)other.setAttribute("aria-pressed",String(other===button));
    for(const card of document.querySelectorAll(".filmography .film-card")){card.hidden=Boolean(role&&!card.dataset.roles.split(" ").includes(role));if(!card.hidden)count++}
    document.querySelector("#film-count").textContent=count+" feature film"+(count===1?"":"s");
  });
}
const dialog=document.querySelector("#lightbox");
if(dialog&&typeof dialog.showModal==="function"){
  const photos=[...document.querySelectorAll("[data-photo]")];let index=0,opener=null;
  const show=n=>{index=(n+photos.length)%photos.length;const photo=photos[index],img=document.querySelector("#large");img.src=photo.href;img.alt=photo.dataset.alt;document.querySelector("#full").href=photo.href;document.querySelector("#counter").textContent=(index+1)+" / "+photos.length;document.querySelector("#photo-caption").textContent=photo.dataset.alt};
  photos.forEach((photo,i)=>photo.addEventListener("click",e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=photo;show(i);dialog.showModal();document.querySelector("#close").focus()}));
  document.querySelector("#prev").addEventListener("click",()=>show(index-1));
  document.querySelector("#next").addEventListener("click",()=>show(index+1));
  document.querySelector("#close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>opener?.focus());
  dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();show(index+1)}if(e.key==="ArrowLeft"){e.preventDefault();show(index-1)}});
}
for(const button of document.querySelectorAll("[data-print]")){button.hidden=false;button.addEventListener("click",()=>window.print())}
for(const button of document.querySelectorAll("[data-share]")){
  button.hidden=false;
  button.addEventListener("click",async()=>{const status=button.parentElement.querySelector(".share-status");try{if(navigator.share){await navigator.share({title:document.title,url:location.href});status.textContent="Shared"}else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);status.textContent="Link copied"}else{status.textContent="Copy the URL from your address bar."}}catch(e){if(e.name!=="AbortError")status.textContent="Copy the URL from your address bar."}});
}
