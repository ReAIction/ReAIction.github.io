(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const cn=document.documentElement.lang.startsWith('zh')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sceneList=all('.scene0,.scene2')
 for(const scene of sceneList){
  const lab=scene.classList.contains('scene2')
  // Register each reflection to a photographed atom or pipette.
  const points=lab?[[110,128],[132,128],[153,127],[169,126],[184,124],[198,123],[211,122],[223,120],[234,119],[244,118],[254,117],[263,116],[271,115],[279,114]]
   :[[31,52],[113,49],[169,86],[127,121],[254,117],[248,184],[325,153],[65,11],[151,40],[207,74]]
  let last=-1,frame=0
  function leave(){
   cancelAnimationFrame(frame);frame=0;last=-1
   scene.classList.remove('reflect')
  }
  function move(ev){
   if(reduced.matches)return
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>{
    frame=0
    const box=scene.getBoundingClientRect()
    const x=(ev.clientX-box.left)*345/box.width
    const offset=lab?229-box.height*345/box.width:1
    const y=(ev.clientY-box.top)*345/box.width+offset
    const dist=([a,b])=>Math.hypot(x-a,(y-b)*(lab ? .17 : 1))
    const i=points.reduce((best,p,j)=>dist(p)<dist(points[best])?j:best,0)
    if(dist(points[i])>(lab?25:53))return leave()
    if(i===last)return
    last=i
    scene.style.setProperty('--beam-x',points[i][0]/3.45+'%')
    scene.style.setProperty('--beam-y',(points[i][1]-offset)*box.width/3.45/box.height+'%')
    scene.classList.add('reflect')
   })
  }
  for(const name of ['pointermove','pointerdown'])scene.addEventListener(name,move,{passive:true})
  for(const name of ['pointerleave','pointercancel'])scene.addEventListener(name,leave)
  scene.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()})
  reduced.addEventListener('change',leave)
  addEventListener('blur',leave)
 }
 const topic=q('#research')
 if(topic){
  const sections=all('.module'),anchors=all('.module-nav a'),results=all('[data-outcome]')
  const save=q('#exportCase')
  const available=[...topic.options].map(o=>o.value)
  const local=new URL(location.href)
  const initial=local.searchParams.get('field')
  if(available.includes(initial))topic.value=initial
  const lang=q('.language')
  function sync(){
   const page=new URL(lang.href)
   page.searchParams.set('field',topic.value)
   page.hash=location.hash
   lang.href=page.href
   q('.outro .button').hash=topic.value
   for(const a of all('header .button'))a.hash=topic.value
  }
  function choose(){
   const id=topic.value, title=topic.selectedOptions[0].textContent
   all('[data-case]').forEach(row=>row.hidden=row.dataset.case!==id)
   q('#problem').textContent=q('[data-case]:not([hidden])').dataset.question
   all('.change-topic').forEach(el=>{el.textContent=title+'　↗';el.setAttribute('aria-label',(cn?'更改应用领域，当前为':'Change area, currently ')+title)})
   results.forEach(el=>el.setAttribute('aria-pressed','false'))
   q('#advice').textContent=''
   save.hidden=true
   q('.return-note').hidden=true
   sync()
  }
  topic.onchange=()=>{
   const address=new URL(location.href)
   address.searchParams.set('field',topic.value)
   try{history.replaceState(null,'',address.href)}catch{}
   choose()
  }
  for(const a of all('.module a,.mast a')){
   if(a.hash)a.setAttribute('href',a.hash)
  }
  results.forEach(btn=>btn.onclick=()=>{
   results.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
   const scope=q('[data-case]:not([hidden])')
   const text={
    match:cn?'保留这组配方作为参照，用独立批次检查结果是否可重复。':'Keep this candidate as a reference and check reproducibility on an independent batch.',
    miss:scope.dataset.revisit,
    unclear:cn?'先核对对照样和测量条件。复测前不改变原有排序。':'Check the reference and measurement conditions. Keep the ranking unchanged until the repeat test.'
   }[btn.dataset.outcome]
   q('#advice').textContent=text
   const note=q('.return-note')
   note.textContent=(cn?'下一轮筛选　':'Next screen　')+text
   note.hidden=false;save.hidden=false
  })
  save.onclick=()=>{
   const result=results.find(btn=>btn.getAttribute('aria-pressed')==='true')
   if(!result)return
   const contents=[
    cn?'Kelvin 研发流程示例 · 假设结果，非实验记录':'Kelvin workflow example · Hypothetical outcome, no experimental data',
    topic.selectedOptions[0].textContent,q('#problem').textContent,
    ...sections.map(s=>[s.querySelector('strong').textContent,...Array.from(s.querySelectorAll('dl:not([hidden]) div'),row=>row.querySelector('dt').textContent+' — '+row.querySelector('dd').textContent)].join('\n')),
    result.textContent,q('#advice').textContent
   ]
   const a=document.createElement('a'),file=URL.createObjectURL(new Blob(['\uFEFF'+contents.join('\n\n')],{type:'text/plain;charset=utf-8'}))
   a.href=file;a.download='Kelvin-example-'+topic.value+'.txt'
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(file),1000)
  }
  let pending=false
  function mark(){
   pending=false
   const focus=innerHeight*.44
   let current=0
   sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=focus)current=i})
   anchors.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(mark)}}
  addEventListener('scroll',queue,{passive:true})
  addEventListener('resize',queue);addEventListener('hashchange',sync)
  addEventListener('pageshow',event=>{if(event.persisted)sync()})
  choose();mark()
 }
 const form=q('.contact form')
 if(form){
  const field=q('#field')
  const suggestion=document.createElement('a')
  suggestion.className='line return-workflow'
  function back(){
   suggestion.hidden=field.value==='other'
   suggestion.textContent=cn?'查看对应研发流程 ↗':'View research workflow ↗'
   suggestion.href=(cn?'technology-zh':'technology')+'.html?field='+field.value+'#data-models'
  }
  q('.contact>div').append(suggestion)
  field.addEventListener('change',back);addEventListener('hashchange',back);back()
 }
 const sectorTiles=all('[data-sector]')
 if(sectorTiles.length){
  const active=()=>{
   const selection=sectorTiles.find(el=>el.getAttribute('aria-pressed')==='true')
   if(!selection)return
   for(const a of all('header .button'))a.hash=selection.dataset.sector
   const strip=selection.parentElement
   if(strip.scrollWidth>strip.clientWidth)
    strip.scrollLeft=selection.offsetLeft-strip.offsetLeft-(strip.clientWidth-selection.offsetWidth)/2
  }
  const obs=new MutationObserver(active)
  sectorTiles.forEach(t=>obs.observe(t,{attributes:true,attributeFilter:['aria-pressed']}))
  active()
 }
 const bar=q('header')
 let tick=false
 const progress=document.createElement('div')
 progress.className='reading';bar.append(progress)
 function refresh(){
  tick=false
  const total=document.documentElement.scrollHeight-innerHeight
  progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,total)))+')'
 }
 function schedule(){if(!tick){tick=true;requestAnimationFrame(refresh)}}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule);addEventListener('load',refresh);refresh()
})()
