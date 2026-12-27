(()=>{
 const q=s=>document.querySelector(s),cn=document.documentElement.lang.startsWith('zh')
 const strip=q('.sequence')
 if(strip){
  const buttons=Array.from(strip.querySelectorAll('button'))
  let timer
  function cancel(){clearTimeout(timer)}
  for(const button of buttons){
   button.addEventListener('pointerenter',e=>{
    cancel()
    if(e.pointerType==='mouse'&&button.getAttribute('aria-pressed')!=='true')
     timer=setTimeout(()=>select(buttons,button),90)
   })
   for(const event of ['pointerleave','click','keydown'])button.addEventListener(event,cancel)
  }
  let start
  const scene=q('.feature')
  scene.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  scene.addEventListener('touchcancel',()=>{start=null},{passive:true})
  scene.addEventListener('touchend',e=>{
   if(!start||e.touches?.length){start=null;return}
   const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY
   start=null
   if(Math.abs(x)<44||Math.abs(x)<1.6*Math.abs(y))return
   const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
   select(buttons,buttons[(i+(x<0?1:-1)+buttons.length)%buttons.length])
  },{passive:true})
 }
 const compare=q('.compare')
 if(compare){
  const matrix=q('.matrix'),explorer=q('.explore')
  const language=q('.language')
  function view(open){
   const url=new URL(location.href)
   const other=new URL(language.href)
   const id=q('[data-key][aria-pressed="true"]').dataset.key
   for(const link of [url,other]){
    if(open)link.searchParams.set('compare',id)
    else link.searchParams.delete('compare')
    link.hash=open?'comparison':id
   }
   language.href=other.href
   try{history.replaceState(null,'',url.href)}catch{}
  }
  compare.hidden=false
  compare.onclick=()=>{
   matrix.hidden=!matrix.hidden;explorer.hidden=!matrix.hidden
   view(!matrix.hidden)
   compare.setAttribute('aria-expanded',String(!matrix.hidden))
   compare.textContent=matrix.hidden?(cn?'对比五个研发流程　＋':'Compare all five workflows　＋'):(cn?'返回单项浏览　−':'Back to single view　−')
  }
  const restored=new URL(location.href).searchParams.get('compare')
  const item=Array.from(document.querySelectorAll('[data-key]')).find(el=>el.dataset.key===restored)
  if(item){
   select(item.closest('.choices').querySelectorAll('button'),item)
   compare.onclick()
  }
 }
 const field=q('#field')
 if(field){
  function show(){
   q('#prompt').hidden=field.value==='other'
   document.querySelectorAll('[data-hint]').forEach(p=>p.hidden=p.dataset.hint!==field.value)
   q('output').hidden=true
  }
  field.addEventListener('change',show);addEventListener('hashchange',show);show()
 }
})()
