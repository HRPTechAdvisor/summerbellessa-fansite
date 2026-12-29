
/* Media resilience: remove failed media tiles rather than leave empty frames. */
(()=>{function clean(img){if(!img.closest("main")||img.closest("dialog"))return;const tile=img.closest(".video-preview");if(tile){img.remove();return;}const frame=img.closest("figure,.editorial-photo,.preview-grid > a,.fan-gallery > a,.fan-mosaic > a");if(frame && !frame.querySelector("h2,h3,p"))frame.remove();else img.remove();}for(const img of document.querySelectorAll("main img")){if(img.closest("dialog"))continue;img.addEventListener("error",()=>clean(img),{once:true});if(!img.getAttribute("src")||(img.complete&&img.naturalWidth===0))clean(img);}for(const grid of document.querySelectorAll(".preview-grid,.fan-gallery,.fan-mosaic"))if(!grid.querySelector("img"))grid.hidden=true;})();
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
if(results && ["#archive-search","#archive-category","#archive-sort","#archive-count","#archive-empty","#archive-controls"].every(x=>document.querySelector(x))){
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
  document.querySelector("#archive-reset")?.addEventListener("click",reset);
  document.querySelector("[data-reset-archive]")?.addEventListener("click",reset);
  const shareSearch=document.querySelector("[data-share-search]");
  if(shareSearch){shareSearch.hidden=false;shareSearch.addEventListener("click",async()=>{
    const status=document.querySelector(".search-share-status");
    try{await navigator.clipboard.writeText(permalink().href);status.textContent="Search link copied."}
    catch(error){status.textContent="Copy the URL from your address bar."}
  })}
  update();
}
const filters=[...document.querySelectorAll("[data-role-filter]")];
if(filters.length && document.querySelector(".role-toolbar") && document.querySelector("#film-count")){
  document.querySelector(".role-toolbar").hidden=false;
  for(const button of filters)button.addEventListener("click",()=>{
    const role=button.dataset.roleFilter;let count=0;
    for(const other of filters)other.setAttribute("aria-pressed",String(other===button));
    for(const card of document.querySelectorAll(".filmography .film-card")){card.hidden=Boolean(role&&!card.dataset.roles.split(" ").includes(role));if(!card.hidden)count++}
    document.querySelector("#film-count").textContent=count+" feature film"+(count===1?"":"s");
  });
}
const dialog=document.querySelector("#lightbox");
if(dialog&&typeof dialog.showModal==="function" && document.querySelector("[data-photo]") && ["#large","#full","#counter","#photo-caption","#prev","#next","#close"].every(x=>document.querySelector(x))){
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

/* Privacy-preserving professional inquiry builder: no server requests or storage. */
const proposalForm=document.querySelector("#proposal-form");
if(proposalForm){
  proposalForm.hidden=false;
  const output=document.querySelector("#proposal-output"),draft=document.querySelector("#proposal-text"),feedback=document.querySelector("#proposal-feedback"),status=document.querySelector("#proposal-output-status"),emailLink=document.querySelector("#proposal-email");
  const backupAddress="sjsmithtech@gmail.com";
  let subject="Summer Smith professional inquiry";
  const updateMail=()=>{emailLink.href="mailto:"+backupAddress+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(draft.value)};
  proposalForm.addEventListener("submit",event=>{
    event.preventDefault();
    if(!proposalForm.reportValidity())return;
    const values=new FormData(proposalForm),get=key=>String(values.get(key)||"").trim();
    if(["name","email","type","title","budget","summary"].some(k=>!get(k))){feedback.textContent="Please complete the required fields.";return}
    subject="Paid project inquiry for Summer Smith: "+get("title").replace(/[\r\n]+/g," ");
    const lines=[
      "Hello,","","I'd like to share a potential paid creative opportunity for Summer Smith.","",
      "Project: "+get("title"),"Category: "+get("type"),"Contact: "+get("name"),"Company / production: "+(get("company")||"Not specified"),"Business email: "+get("email"),
      "Proposed compensation: "+get("budget"),"Timeline: "+(get("timeline")||"To discuss"),"Location / format: "+(get("location")||"To discuss"),"Rights / usage: "+(get("usage")||"To discuss"),"",
      "Project brief:",get("summary"),"","Please let me know the appropriate process for discussing project fit, availability and terms. This is an initial inquiry, not a contract or booking.","","Thank you,",get("name")
    ];
    draft.value=lines.join("\n");updateMail();output.hidden=false;status.textContent="";feedback.textContent="Draft generated. Review before sending.";output.scrollIntoView({behavior:"auto",block:"start"});draft.focus();
  });
  draft.addEventListener("input",updateMail);
  proposalForm.addEventListener("reset",()=>{output.hidden=true;draft.value="";status.textContent="";feedback.textContent="";emailLink.href="mailto:"+backupAddress});
  document.querySelector("#proposal-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(draft.value);status.textContent="Draft copied."}catch(error){draft.focus();draft.select();status.textContent="Select and copy the draft manually."}});
  document.querySelector("#proposal-download").addEventListener("click",()=>{
    const url=URL.createObjectURL(new Blob([subject+"\n\n"+draft.value],{type:"text/plain;charset=utf-8"}));
    const anchor=document.createElement("a");anchor.href=url;anchor.download="summer-smith-project-inquiry.txt";document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Draft ready to download.";
  });
}


/* Photo / video library: static results, progressively enhanced filters. */
const visualResults=document.querySelector("#visual-results");
if(visualResults && ["#visual-controls","#visual-search","#visual-kind","#visual-era","#visual-count","#visual-empty"].every(x=>document.querySelector(x))){
  const controls=document.querySelector("#visual-controls"), search=document.querySelector("#visual-search"), kind=document.querySelector("#visual-kind"), era=document.querySelector("#visual-era"), count=document.querySelector("#visual-count"), empty=document.querySelector("#visual-empty");
  const items=[...visualResults.querySelectorAll(".media-item")], groups=[...visualResults.querySelectorAll("[data-media-group]")];controls.hidden=false;
  const query=new URLSearchParams(location.search);
  search.value=(query.get("q")||"").slice(0,200);
  const setOption=(select,value)=>{select.value=[...select.options].some(o=>o.value===value)?value:""};setOption(kind,query.get("kind")||"");setOption(era,query.get("era")||"");
  const update=()=>{
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let visible=0;
    items.forEach(item=>{item.hidden=Boolean((kind.value&&kind.value!==item.dataset.kind)||(era.value&&era.value!==item.dataset.era)||terms.some(t=>!item.dataset.search.includes(t)));if(!item.hidden)visible++});
    groups.forEach(group=>group.hidden=![...group.querySelectorAll(".media-item")].some(item=>!item.hidden));
    count.textContent=visible+" of "+items.length+" collections & videos";empty.hidden=visible!==0;
    const params=new URLSearchParams();if(search.value.trim())params.set("q",search.value.trim());if(kind.value)params.set("kind",kind.value);if(era.value)params.set("era",era.value);
    const url=new URL(location.href);url.search=params.toString();try{history.replaceState(null,"",url)}catch(error){}
  };
  search.addEventListener("input",update);kind.addEventListener("change",update);era.addEventListener("change",update);
  document.querySelector("#visual-reset")?.addEventListener("click",()=>{search.value="";kind.value="";era.value="";update();search.focus()});update();
}

/* Reader navigation remains usable even when optional widgets fail. */
(()=>{const bar=document.querySelector(".page-turner");if(!bar)return;bar.style.setProperty("display","block","important");bar.style.setProperty("visibility","visible","important");const resize=()=>document.documentElement.style.setProperty("--page-turn-height",Math.ceil(bar.getBoundingClientRect().height)+"px");resize();if(typeof ResizeObserver==="function")new ResizeObserver(resize).observe(bar);window.addEventListener("pageshow",resize);document.addEventListener("keydown",e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest("input,textarea,select,button,[contenteditable],dialog")||document.querySelector("dialog[open]"))return;const direction=e.key==="ArrowRight"?"next":e.key==="ArrowLeft"?"prev":null;if(direction){const link=bar.querySelector('[data-page-turn="'+direction+'"]');if(link){e.preventDefault();location.assign(link.href)}}});})();

/* Click-to-load inline video: no player requests before visitor interaction. */
document.addEventListener('click',function(event){const link=event.target.closest('a.video-preview');if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.defaultPrevented)return;let url;try{url=new URL(link.href)}catch{return}const id=url.searchParams.get('v');if(url.hostname!=='www.youtube.com'||!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return;event.preventDefault();const card=link.closest('article');const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';frame.title=card?.querySelector('h3')?.textContent||'Video player';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';frame.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;background:#20232b';const holder=document.createElement('div');holder.append(frame);const fallback=document.createElement('a');fallback.href=link.href;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='Open original video on YouTube';fallback.className='text-link';holder.append(fallback);link.replaceWith(holder);frame.focus();});
