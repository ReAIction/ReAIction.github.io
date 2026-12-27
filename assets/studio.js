(()=>{
 const q=s=>document.querySelector(s), list=s=>Array.from(document.querySelectorAll(s))
 const zh=document.documentElement.lang.startsWith('zh')
 const hero=q('.hero')
 if(hero){
  const btn=q('.motion')
  let paused=false,visible=true
  function sync(){
   hero.classList.toggle('rest',paused||!visible||document.hidden)
   btn.setAttribute('aria-pressed',String(paused))
   btn.textContent=paused?(zh?'▷　继续动效':'▷　Play motion'):(zh?'Ⅱ　暂停动效':'Ⅱ　Pause motion')
  }
  btn.hidden=false;btn.onclick=()=>{paused=!paused;sync()}
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero)
  document.addEventListener('visibilitychange',sync);sync()
 }
 const units=list('[data-model]')
 if(units.length){
  wire(units,b=>select(units,b))
 }
 const tiles=list('[data-sector]')
 if(tiles.length){
  const compare=q('.compare')
  function mark(){
   const key=q('[data-key][aria-pressed="true"]').dataset.key
   tiles.forEach(tile=>tile.setAttribute('aria-pressed',String(tile.dataset.sector===key)))
  }
  const obs=new MutationObserver(mark)
  for(const key of list('[data-key]'))obs.observe(key,{attributes:true,attributeFilter:['aria-pressed']})
  mark()
  tiles.forEach(tile=>tile.onclick=()=>{
   if(!q('.matrix').hidden)compare.click()
   const key=tile.dataset.sector
   q('#pick-'+key).click()
   const dest=q('#'+key)
   dest.setAttribute('tabindex','-1')
   dest.focus({preventScroll:true})
   dest.scrollIntoView({block:'start'})
  })
 }
 const sheet=q('.briefsheet')
 if(sheet){
  const form=q('form'), field=q('#field'), data=list('[data-entry]')
  function refresh(){
   const title=field.selectedOptions[0].textContent
   q('#briefTitle').textContent=title
   let count=0
   data.forEach(item=>{
    const input=q('#'+item.dataset.entry),v=input.value.trim()
    input.setCustomValidity(input.value&&!v?(zh?'请填写内容':'Please enter a value.'):'')
    item.textContent=v||'—'
    if(v)count++
   })
   q('.meter b').style.transform='scaleX('+count/data.length+')'
   q('#complete').textContent=count+' / '+data.length+(zh?'　已填写':'　completed')
  }
  refresh()
  form.addEventListener('input',refresh);field.addEventListener('change',refresh)
  addEventListener('hashchange',refresh);addEventListener('pageshow',refresh)
  q('#saveText').onclick=()=>{
   if(q('output').hidden||!form.checkValidity())return
   const blob=new Blob(['\uFEFF'+q('output pre').textContent],{type:'text/plain;charset=utf-8'})
   const file=URL.createObjectURL(blob),a=document.createElement('a')
   a.href=file;a.download='ReAIction-'+field.value+'.txt'
   document.body.append(a);a.click();a.remove();form.dispatchEvent(new Event("draftsaved"));setTimeout(()=>URL.revokeObjectURL(file),1000)
  }
 }
})()
