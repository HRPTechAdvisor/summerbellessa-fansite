const dialog=document.querySelector('#lightbox');
if(dialog&&typeof dialog.showModal==='function'){
  const photos=Array.from(document.querySelectorAll('[data-photo]'));
  const $=id=>document.getElementById(id);
  let current=0, opener=null;
  function show(n){
    if(!photos.length)return;
    current=(n+photos.length)%photos.length;
    const photo=photos[current], image=photo.querySelector('img');
    $('large').src=photo.href;
    $('large').alt=image?.alt||'Archive photograph';
    $('full').href=photo.href;
    $('counter').textContent=(current+1)+' / '+photos.length;
  }
  photos.forEach((a,i)=>a.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();opener=a;show(i);dialog.showModal();$('close').focus();
  }));
  $('prev').onclick=()=>show(current-1);
  $('next').onclick=()=>show(current+1);
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{opener?.focus();opener=null;});
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();show(current-1);}
    if(e.key==='ArrowRight'){e.preventDefault();show(current+1);}
  });
}
const search=document.querySelector('#archive-search'),category=document.querySelector('#archive-category');if(search&&category){function filter(){const q=search.value.trim().toLowerCase(),cat=category.value;let n=0;for(const item of document.querySelectorAll('.archive-entry')){item.hidden=!!((q&&!item.dataset.search.includes(q))||(cat&&item.dataset.category!==cat));if(!item.hidden)n++;}document.querySelector('#archive-count').textContent=n+' matching entries';}search.addEventListener('input',filter);category.addEventListener('change',filter);filter();}
