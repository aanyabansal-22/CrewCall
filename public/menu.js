const menu=document.getElementById('nav')
function markPage(id){
for(const a of document.querySelectorAll('.workspace [data-page]'))if(a.dataset.page===id){a.setAttribute('aria-current','page');if(a.tagName==='A')document.title=a.textContent+' | Team TeraByte'}else a.removeAttribute('aria-current')
}
markPage('home')
