const KEY='foc_progress_v1';
function progress(){return JSON.parse(localStorage.getItem(KEY)||'{}')}
function mark(id){let p=progress();p[id]=true;localStorage.setItem(KEY,JSON.stringify(p));refresh()}
function refresh(){let p=progress(),items=document.querySelectorAll('[data-progress]'),done=0;items.forEach(x=>{if(p[x.dataset.progress]){x.classList.add('done');done++}});let pct=items.length?Math.round(done/items.length*100):0;document.querySelectorAll('[data-percent]').forEach(x=>x.textContent=pct+'%');document.querySelectorAll('[data-bar]').forEach(x=>x.style.width=pct+'%')}
function resetProgress(){localStorage.removeItem(KEY);location.reload()}
document.addEventListener('DOMContentLoaded',refresh);
