'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const storageKey = 'pedagogika:favorites:v1';
const lessonsKey = 'pedagogika:lessons:v2';
const sections = ['home', 'favorites', 'library', 'courses', 'profile'];
const detail = $('#detail');
let catalog = [], selectedFilter = 'all', opened, current = 'home', started = false, didSetup = false, timer;
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const byId = id => catalog.find(entry => entry.id === id);
const isCourse = item => item.tags.includes('course');
const read = key => { try { const ids = JSON.parse(localStorage.getItem(key) || '[]'); return new Set(ids.filter(id => typeof id === 'string')); } catch { return new Set(); } };
const favorites = read(storageKey), done = read(lessonsKey);
const tg = () => window.Telegram?.WebApp;
function initTelegram(){
  const app = tg();
  if (!app || didSetup || !app.initData) return;
  didSetup = true;
  app.ready(); app.expand();
  app.BackButton?.onClick(() => { if(detail.open) detail.close(); else location.hash = 'home'; });
  refreshBack();
}
function refreshBack(){
  const back = tg()?.BackButton;
  if (!didSetup || !back) return;
  if (detail.open || current !== 'home') back.show(); else back.hide();
}
$('#telegram-sdk').addEventListener('load',initTelegram,{once:true});
function notice(message){ $('#notice').textContent = message; clearTimeout(timer); timer = setTimeout(()=>$('#notice').textContent='',1700); }
function saveLocal(key, set){
  try { localStorage.setItem(key,JSON.stringify([...set])); }
  catch { $('#persistence').textContent='Хранилище недоступно. Изменения сохранятся только до закрытия страницы.'; }
}
function setProgress(n){ $('#loading-progress').style.width=`${n}%`; $('.loading-line').setAttribute('aria-valuenow',String(n)); }
async function boot(){
  $('#retry').hidden=true; setProgress(0); initTelegram();
  let doneCount=0, active=true, abort = new AbortController();
  const track = async task => { const data=await task; if(active) setProgress(++doneCount * 20); return data; };
  const watchdog = setTimeout(()=>abort.abort(),12500);
  try {
    const [data]=await Promise.all([
      track(fetch('catalog.json',{signal:abort.signal,cache:'no-cache'}).then(response => {if(!response.ok) throw Error('catalog');return response.json();})),
      track(document.fonts?.load('900 38px Montserrat','ПЕДАГОГИКА').catch(()=>{}) ?? Promise.resolve()),
      track(Promise.all($$('.flower').map(image => image.decode?.().catch(()=>{})))),
      track($('#hero-image').decode?.().catch(()=>{}))
    ]);
    if (!Array.isArray(data) || !data.length || !data.every(x=>x.id && x.title && x.steps?.length && x.tags?.length)) throw Error('format');
    catalog=data; route(); setProgress(100);
    await new Promise(resolve => setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?0:265));
    document.body.classList.replace('is-loading','is-loaded'); $('#loading-screen').setAttribute('aria-hidden','true'); $('#app-content').inert=false; started=true; initTelegram();
  } catch {
    $('#retry').hidden=false;
  } finally { clearTimeout(watchdog); active=false; }
}
$('#retry').onclick=boot;
function card(item){
  const course=isCourse(item), node=document.createElement('article');
  node.className=(course?'course ':'card ')+item.color;
  const count = item.steps.filter((_,idx)=>done.has(`${item.id}:${idx}`)).length;
  node.innerHTML=`<button class="open-card" data-open="${item.id}"><small>${item.kind}</small>${course?'':`<span aria-hidden="true" class="letter">${item.symbol}</span>`}<b>${item.title}</b>${course?`<span class="course-info">${count ? 'Пройдено: '+count+' из '+item.steps.length : item.steps.length+' урока'} ${icon('next')}</span>`:''}</button><button type="button" class="heart" data-save="${item.id}">${icon('heart')}</button>`;
  updateHeart(node.lastElementChild);return node;
}
function updateHeart(el){const id=el.dataset.save, saved=favorites.has(id);el.setAttribute('aria-label',(saved?'Убрать из избранного: ':'В избранное: ')+byId(id).title);el.setAttribute('aria-pressed',String(saved));}
function renderList(selector, items){ $(selector).replaceChildren(...items.map(card)); }
function renderLibrary(){
  const query = $('#search').value.toLowerCase().replaceAll('ё','е').trim();
  const items = catalog.filter(x=>!isCourse(x) && (selectedFilter==='all'||x.tags.includes(selectedFilter)) && `${x.title} ${x.kind} ${x.intro} ${x.steps.flat().join(' ')}`.toLowerCase().replaceAll('ё','е').includes(query));
  $$('.filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===selectedFilter)));
  $('#count').textContent=items.length?`Найдено: ${items.length}`:'Нет совпадений. Попробуйте поменять фильтр или запрос.';
  renderList('#results',items);
}
function renderSaved(){const items=catalog.filter(x=>favorites.has(x.id));$('#empty').hidden=items.length>0;renderList('#saved',items);}
function route(){
  const id=location.hash.slice(1);
  current=sections.includes(id)?id:'home';
  if(detail.open) detail.close();
  $$('.screen').forEach(el=>{el.hidden=el.id!==current;});
  $$('nav a').forEach(link=>{if(link.hash==='#'+current) link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  if(current==='home'){
    const daily=['listen','plan','home','sound-r','sequence','echo','articulation'];
    const day=Math.floor(Date.now()/86400000)%daily.length;
    renderList('#daily',[0,1,2,3].map(offset=>byId(daily[(day+offset)%daily.length])));
    renderList('#featured-course',[byId('course-start')]);
  }
  if(current==='library')renderLibrary();
  if(current==='favorites')renderSaved();
  if(current==='courses')renderList('#course-list',catalog.filter(isCourse));
  if(current==='profile')$('#stats').innerHTML=`<span><b>${catalog.filter(x=>favorites.has(x.id)).length}</b>В избранном</span><span><b>${done.size}</b>Уроков пройдено</span>`;
  refreshBack();window.scrollTo(0,0);
}
function toggleSave(id){
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  saveLocal(storageKey,favorites);
  $$('[data-save]').forEach(updateHeart);
  if(current==='favorites')renderSaved();
  if(detail.open)updateSave();else notice(favorites.has(id)?'Добавлено в избранное':'Удалено из избранного');
  tg()?.HapticFeedback?.selectionChanged?.();
}
function updateSave(){ const saved=favorites.has(opened.id);$('#save').textContent=saved?'Убрать из избранного':'Сохранить в избранное';$('#save').setAttribute('aria-pressed',String(saved)); }
function renderStep(index){
  const step=opened.steps[index], course=isCourse(opened), id=opened.id+':'+index;
  $('#steps').innerHTML=`<h3 class="${done.has(id)?'completed':''}">${index+1}. ${step[0]}</h3><p>${step[1]}</p>`;
  $('#kind').textContent=`${course?'Урок':'Шаг'} ${index+1} из ${opened.steps.length}`;
  $('#complete').textContent=index===opened.steps.length-1?(course?'Завершить курс':'Завершить игру'):(course?'Урок пройден · Далее':'Дальше →');
  if(!course && !opened.tags.includes('games') && index===opened.steps.length-1) $('#complete').textContent='Завершить';
  $('#complete').onclick=()=>{
    if(course){done.add(id);saveLocal(lessonsKey,done);}
    if(index+1<opened.steps.length){renderStep(index+1);detail.scrollTop=0;}
    else{detail.close();notice(course?'Курс пройден!':'Готово');}
  };
  if(index>0){const prev=document.createElement('button');prev.className='prev';prev.textContent='← Назад';prev.onclick=()=>renderStep(index-1);$('#steps').append(prev);}
}
function openItem(id){
  opened=byId(id);if(!opened)return;
  $('#detail-title').textContent=opened.title;$('#summary').textContent=opened.intro;
  const idx=opened.steps.findIndex((_,i)=>!done.has(id+':'+i));
  renderStep(Math.max(0,idx));updateSave();detail.showModal();detail.scrollTop=0;refreshBack();
}
$('#close').onclick=()=>detail.close();
$('#save').onclick=()=>toggleSave(opened.id);
detail.addEventListener('close',()=>{refreshBack();if(current==='courses')renderList('#course-list',catalog.filter(isCourse));if(current==='favorites')renderSaved();if(current==='home')renderList('#featured-course',[byId('course-start')]);});
$('#hero-open').onclick=()=>openItem('first-words');
$('#search').oninput=renderLibrary;
$('#app-content').addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  const {open,save,filter}=button.dataset;
  if(open)openItem(open);
  if(save)toggleSave(save);
  if(filter){selectedFilter=filter;if(current!=='library'){$('#search').value='';location.hash='library';}else renderLibrary();}
});
$('#support').onclick=(event)=>{if(tg()?.initData && tg()?.openTelegramLink){event.preventDefault();tg().openTelegramLink(event.currentTarget.href);}};
window.addEventListener('hashchange',()=>{if(started)route();});
boot();
