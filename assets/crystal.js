(()=>{
 const hero=document.querySelector('#crystal')
 if(!hero)return
 const surface=hero.querySelector('.specimen'), optics=hero.querySelector('.optics')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // The silhouette and the ridges use the photograph's 850 × 387 reference frame.
 const edge=[[555,0],[720,0],[850,66],[850,143],[794,255],[693,309],[610,365],[526,333],[477,298],[481,260],[420,232],[425,210],[396,189],[420,163],[429,116],[482,82],[493,85],[503,48],[545,30]]
 const style=surface.style
 style.setProperty('--outline','polygon('+edge.map(([x,y])=>100*x/850+'% '+100*y/387+'%').join(',')+')')
 function inside(x,y){
  let hit=false
  for(let i=0,j=edge.length-1;i<edge.length;j=i++){
   const [u,v]=edge[i],[a,b]=edge[j]
   if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)hit=!hit
  }
  return hit
 }
 let frame=0,px,py,tracking=false
 function leave(){
  if(!tracking)return
  tracking=false;surface.classList.remove('lit')
  style.setProperty('--dx','0px');style.setProperty('--dy','0px')
 }
 function draw(){
  frame=0
  if(reduced.matches||hero.classList.contains('rest'))return leave()
  const r=surface.getBoundingClientRect()
  const x=850*(px-r.left)/r.width,y=387*(py-r.top)/r.height
  if(!inside(x,y))return leave()
  const dx=(x-625)/230,dy=(y-174)/195
  const side=y<98+(x-625)*.575, angle=side?28:-24
  optics.style.setProperty('--x',100*x/850+'%')
  optics.style.setProperty('--y',100*y/387+'%')
  optics.style.setProperty('--slope',angle+'deg')
  optics.style.setProperty('--mirror',(side?89:57)-dx*8+'%')
  optics.style.setProperty('--depth',(side?54:39)-dy*19+'%')
  style.setProperty('--dx',dx*19+'px');style.setProperty('--dy',dy*15+'px')
  if(!tracking){tracking=true;surface.classList.add('lit')}
 }
 function point(e){
  if(e.target.closest('button,a')||reduced.matches)return reset()
  px=e.clientX;py=e.clientY
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;leave()}
 hero.addEventListener('pointermove',point,{passive:true})
 hero.addEventListener('pointerdown',point,{passive:true})
 hero.addEventListener('pointerup',e=>{if(e.pointerType==='touch')reset()})
 for(const name of ['pointerleave','pointercancel'])hero.addEventListener(name,reset)
 for(const name of ['blur','scroll','resize'])window.addEventListener(name,reset,{passive:true})
 hero.querySelector('.motion').addEventListener('click',reset)
 document.addEventListener('visibilitychange',reset)
 reduced.addEventListener('change',reset)
})()
