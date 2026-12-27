(()=>{
 const all=s=>[...document.querySelectorAll(s)]
 const phases=all('[data-phase]')
 if(phases.length)wire(phases,b=>select(phases,b))
 const chapters=all('.chapter'),links=all('.chapternav a')
 let pending=false
 function mark(){
  pending=false
  let i=0
  chapters.forEach((c,j)=>{if(c.getBoundingClientRect().top<=innerHeight*.44)i=j})
  links.forEach((a,j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
 }
 if(links.length){
  const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(mark)}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);mark()
 }
 function follow(){
  const target=document.getElementById(location.hash.slice(1))
  if(!target)return
  if(target.matches('.chapter details')){
   target.open=true
   requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'instant'}))
  }
  if(target.matches('.chapter,.chapter details,#capabilities,#platform,#cycle,#applications,#team,#values,#careers,#offices,.chapters article,#main')){
   document.querySelector('.language').hash=location.hash
  }
 }
 addEventListener('hashchange',follow);follow()
})()
