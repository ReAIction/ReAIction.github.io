'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=$('#toggle'), nav=$('nav'),language=$('.language'),alt=language.href
function toggle(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.querySelector('b').textContent=open?'−':'+'
}
menu.onclick=()=>{
 const open=!nav.classList.contains('open')
 toggle(open)
 if(open)nav.querySelector('a').focus({preventScroll:true})
}
document.addEventListener('focusin',e=>{
 if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)
})
addEventListener('resize',()=>{if(nav.classList.contains('open')&&innerWidth>900)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}})
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
const picks=all('[data-key]'), steps=all('[data-step]')
const home=!!$('.hero')
function select(items,target){
 for(const el of items){
  el.setAttribute('aria-pressed',String(el===target))
  document.getElementById(el.getAttribute('aria-controls')).hidden=el!==target
 }
}
function selectField(el){
 select(picks,el)
 language.href=alt+'#'+el.dataset.key
}
function wire(items,change){
 items.forEach((b,i)=>{
  b.onclick=()=>change(b)
  b.onkeydown=e=>{
   const n=items.length
   const j={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
   if(Number.isInteger(j)){e.preventDefault();items[j].focus();change(items[j])}
  }
 })
}
wire(steps,b=>select(steps,b))
wire(picks,b=>{selectField(b);if(!home){try{history.replaceState(null,'','#'+b.dataset.key)}catch{}}})
const form=$('form'), field=$('#field')
function loadField(){
 const key=location.hash.slice(1)
 if(picks.length&&((!home&&key==='')||picks.some(b=>b.dataset.key===key))){
  const found=picks.find(b=>b.dataset.key===key)
  selectField(found||picks[0])
 }
 if(field&&[...field.options].some(o=>o.value===key)){
  field.value=key;language.href=alt+'#'+key
 }
}
loadField()
addEventListener('hashchange',loadField)
if(form){
 const out=$('output'),feedback=$('output span'),text=$('pre')
 let dirty=false
 function guard(event){event.preventDefault();event.returnValue=''}
 function protect(next){
  if(next===dirty)return
  dirty=next
  if(dirty)addEventListener('beforeunload',guard)
  else removeEventListener('beforeunload',guard)
 }
 form.addEventListener?.('input',()=>protect(all('form textarea').some(input=>input.value.trim())))
 form.addEventListener?.('draftsaved',()=>protect(false))
 form.oninput=()=>{out.hidden=true;feedback.textContent='';language.href=alt+'#'+field.value}
 form.onsubmit=e=>{
  e.preventDefault()
  const controls=all('form input,form select,form textarea')
  const rows=controls.map(el=>el.parentElement.firstChild.textContent+' — '+(el===field?el.selectedOptions[0].textContent:el.value.trim()))
  text.textContent=rows.join('\n\n')
  out.hidden=false;feedback.textContent='';out.focus?.({preventScroll:true});out.scrollIntoView({block:'nearest'})
 }
 $('#copy').onclick=async()=>{
  const zh=document.documentElement.lang.startsWith('zh')
  try{const snapshot=text.textContent;await navigator.clipboard.writeText(snapshot);if(out.hidden||snapshot!==text.textContent)return;protect(false);feedback.textContent=zh?'已复制':'Copied'}
  catch{if(out.hidden)return;const r=document.createRange(),s=getSelection();r.selectNodeContents(text);s.removeAllRanges();s.addRange(r);feedback.textContent=zh?'已选中，按 Ctrl+C 或 ⌘C 复制':'Selected. Press Ctrl+C or ⌘C to copy.'}
 }
}
