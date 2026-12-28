(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const cn=document.documentElement.lang.startsWith('zh')
 const fine=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
 const choices=q('.p-index .choices')
 if(choices){
  let pending
  const stop=()=>clearTimeout(pending)
  choices.addEventListener('pointerleave',stop)
  for(const button of choices.querySelectorAll('button')){
   button.addEventListener('pointerenter',e=>{
    stop()
    if(fine.matches&&e.pointerType==='mouse'&&button.getAttribute('aria-pressed')!=='true'){
     pending=setTimeout(()=>button.click(),130)
    }
   })
   button.addEventListener('pointerleave',stop)
   button.addEventListener('click',stop)
   button.addEventListener('keydown',stop)
  }
 }
 const tiles=all('[data-sector]')
 if(tiles.length){
  const start=q('.outro .button')
  function sync(){
   const selected=tiles.find(b=>b.getAttribute('aria-pressed')==='true')
   if(start&&selected)start.hash=selected.dataset.sector
  }
  const obs=new MutationObserver(sync)
  tiles.forEach(tile=>obs.observe(tile,{attributes:true,attributeFilter:['aria-pressed']}))
  sync()
  tiles.forEach((tile,i)=>{
   const panel=document.getElementById(tile.dataset.sector),next=tiles[(i+1)%tiles.length]
   const b=document.createElement('button'),title=document.createElement('span')
   b.className='nextfield';b.textContent=cn?'下一领域':'Next field'
   title.textContent=next.textContent.trim()+'　→';b.append(title)
   b.onclick=()=>next.click()
   b.setAttribute('aria-controls',next.dataset.sector)
   panel.lastElementChild.append(b)
  })
 }
 const chapters=all('.chapters article')
 if(chapters.length){
  const links=all('.chapter-nav a')
  function mark(){
   const offset=innerHeight*.47
   let active=0
   chapters.forEach((ch,i)=>{if(ch.getBoundingClientRect().top<=offset)active=i})
   links.forEach((a,i)=>i===active?a.setAttribute('aria-current','step'):a.removeAttribute('aria-current'))
  }
  let pending=false
  function update(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;mark()})}}
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);mark()
 }
 const field=q('#field')
 if(field){
  const hints={
   battery:['Capacity retention','Voltage and temperature limits','Compare after a fixed cycle count','容量保持率','电压和温度范围','在相同循环次数后比较'],
   fine:['Isolated yield','Reactor and purification limits','Measure purity and isolated mass','分离收率','反应釜和纯化条件','测定纯度和分离质量'],
   pharma:['Impurity limit','Required solid form','Check impurity profile and crystal form','杂质限度','目标晶型','核对杂质谱和晶型'],
   electronic:['Batch consistency','Allowed contamination','Compare batches on the same wafer process','批次一致性','污染物限值','在相同晶圆工艺下比较不同批次'],
   thermal:['Peak device temperature','Pump power limit','Repeat the same thermal cycle','器件峰值温度','泵功率上限','重复相同的热循环'],
   other:['Project or partnership goal','Scope, cost or timing','How to assess the outcome','项目或合作目标','范围、成本或时间','如何评估合作成果']
  }
  function show(){
   const group=hints[field.value]||hints.other
   all('[data-entry]').forEach((el,i)=>{
    const input=document.getElementById(el.dataset.entry)
    input.placeholder=group[i+(cn?3:0)]
    el.classList.toggle('empty',!input.value.trim())
   })
  }
  q('form').addEventListener('input',show);field.addEventListener('change',show);addEventListener('hashchange',show);show()
 }
})()
