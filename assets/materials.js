(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
 const attr=(node,values)=>{for(const [k,v] of Object.entries(values))node.setAttribute(k,v)}
 const ns='http://www.w3.org/2000/svg'
 function make(parent,type,values){
  const node=document.createElementNS(ns,type)
  attr(node,values)
  parent.append(node)
  return node
 }
 function paint(svg,id,type,values,colors){
  const g=make(svg,type,{id,gradientUnits:'userSpaceOnUse',...values})
  colors.forEach(([offset,color,strength])=>make(g,'stop',{offset,'stop-color':color,'stop-opacity':strength}))
  return g
 }
 // Select one physical edge at a time. Lines stay anchored as the light moves.
 function edges(svg,paths,id,width){
  const groups=paths.map(d=>{
   const g=make(svg,'g',{class:'edge',opacity:0,fill:'none',stroke:'url(#'+id+')','stroke-linecap':'round'})
   make(g,'path',{d,'stroke-width':width*6,opacity:.22})
   make(g,'path',{d,'stroke-width':width})
   return g
  })
  let last=-1
  return index=>{
   if(index===last)return
   if(last>=0)attr(groups[last],{opacity:0})
   if(index>=0)attr(groups[index],{opacity:1})
   last=index
  }
 }
 const nearest=(values,distance)=>values.reduce((best,p,i)=>distance(p)<distance(values[best])?i:best,0)
 const effects={
  battery(svg){
   const layers=[[48,121,34],[117,115,30],[172,115,29],[219,115,31],[279,119,34]]
   const light=paint(svg,'cell-track','linearGradient',{y1:0,y2:0},[[0,'#0064fb',.38],[.38,'#00cbff',1],[.5,'white',1],[.62,'#00cbff',1],[1,'#0064fb',.38]])
   const select=edges(svg,layers.map(([y,w,h])=>'M'+(190-w)+' '+y+'a'+w+' '+h+' 0 0 0 '+(2*w)+' 0'),'cell-track',2.4)
   return (x,y)=>{
    const dx=x-190
    const i=nearest(layers,([cy,w,h])=>Math.abs(y-cy-h*.42*Math.sqrt(Math.max(0,1-(dx/w)**2))))
    select(Math.abs(dx)>128||y<13||y>340?-1:i)
    attr(light,{x1:x-110,x2:x+110})
   }
  },
  fine(svg){
   const surface=make(svg,'clipPath',{id:'liquid-surface'})
   make(surface,'ellipse',{cx:185,cy:267,rx:62,ry:13})
   const water=make(svg,'g',{'clip-path':'url(#liquid-surface)'})
   const glint=make(water,'ellipse',{rx:10,ry:1.3,fill:'white',opacity:.8})
   const waves=[0,1,2].map(()=>make(water,'ellipse',{rx:46,ry:10,fill:'none',stroke:'#e2fbff','stroke-width':1.3,opacity:0,style:'transform-box:fill-box;transform-origin:center'}))
   let last=-Infinity,slot=0
   return (x,y,enter)=>{
    const pos={cx:clamp(185+(x-190)*.27,134,236),cy:clamp(267+(y-190)*.055,261,273)}
    attr(glint,pos)
    const now=performance.now()
    if(!enter&&now-last<310)return
    last=now
    const wave=waves[slot++%waves.length]
    attr(wave,pos)
    wave.animate([{transform:'scale(.08)',opacity:1},{transform:'scale(1.25)',opacity:0}],{duration:900,easing:'ease-out'})
   }
  },
  pharma(svg){
   const facets=[[33,42,225,249],[19,145,219,251],[3,193,210,257],[26,295,205,251],[43,362,145,261],[58,379,222,295],[171,0,226,228],[205,0,197,97],[270,0,212,222],[326,62,256,255],[380,85,245,268],[380,169,263,293],[378,255,288,315]]
   const light=paint(svg,'facet-light','radialGradient',{r:92},[[0,'white',1],[.42,'#9cebff',.85],[1,'#b3cfff',.12]])
   const select=edges(svg,facets.map(([a,b,c,d])=>'M'+a+' '+b+'L'+c+' '+d),'facet-light',1.8)
   return (x,y)=>{
    const distance=([a,b,c,d])=>{
     const u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v),0,1)
     return Math.hypot(x-a-u*t,y-b-v*t)
    }
    const i=nearest(facets,distance)
    select(distance(facets[i])<46?i:-1)
    attr(light,{cx:x,cy:y})
   }
  },
  electronic(svg){
   const spectrum=paint(svg,'diffraction','linearGradient',{},[[0,'#53baff',0],[.28,'#41f6ff',.42],[.46,'#feffee',.6],[.6,'#ffe656',.35],[.75,'#ff70e4',.4],[1,'#685aff',0]])
   make(svg,'path',{d:'M0 26 C184 36 405 206 327 380 H0Z',fill:'url(#diffraction)',style:'mix-blend-mode:screen'})
   return (x,y)=>{
    const tilt=(y-190)*.42-48
    attr(spectrum,{x1:x-68,y1:y-tilt,x2:x+68,y2:y+tilt})
   }
  },
  thermal(svg){
   const fins=[[-24,302,.84],[-24,252,.78],[-24,200,.73],[-24,171,.66],[22,170,.59],[57,153,.565],[91,136,.54],[126,119,.523],[157,103,.505],[187,89,.49],[218,75,.48],[249,62,.465],[280,49,.445],[308,39,.43],[335,29,.415],[362,21,.4]]
   const flow=paint(svg,'fin-flow','linearGradient',{},[[0,'#6ceaff',.15],[.3,'#7aeaff',1],[.5,'white',1],[.71,'#ffbe76',1],[1,'#ff8445',.25]])
   const select=edges(svg,fins.map(([a,b,m])=>'M'+a+' '+(b+11)+' Q'+a+' '+(b-8)+' '+(a+20)+' '+(b+7)+' L380 '+(b+(380-a)*m)),'fin-flow',2)
   return (x,y)=>{
    const distance=([a,b,m])=>Math.hypot(Math.max(0,a-x),y-b-(x-a)*m)
    const i=nearest(fins,distance)
    select(distance(fins[i])<42?i:-1)
    attr(flow,{x1:x-86,y1:y-44,x2:x+86,y2:y+44})
   }
  }
 }
 for(const plate of document.querySelectorAll('.viewplate,.specplate')){
  const key=plate.parentElement.id
  if(!effects[key])continue
  let svg,render,frame=0,event
  function draw(){
   frame=0
   const r=plate.getBoundingClientRect()
   if(!r.width||!r.height||motion.matches)return
   const cell=key==='battery'
   if(!svg){
    svg=make(plate,'svg',{class:'material-light',viewBox:'0 0 380 380',preserveAspectRatio:'xMidYMid '+(cell?'meet':'slice'),'aria-hidden':'true',focusable:'false'})
    render=effects[key](svg)
   }
   const scale=(cell?Math.min:Math.max)(r.width,r.height)/380
   render(190+(event.clientX-r.left-r.width/2)/scale,190+(event.clientY-r.top-r.height/2)/scale,!svg.classList.contains('active'))
   svg.classList.add('active')
  }
  function move(e){
   if(motion.matches)return
   event=e
   if(!frame)frame=requestAnimationFrame(draw)
  }
  function reset(){
   cancelAnimationFrame(frame)
   frame=0
   svg?.classList.remove('active')
  }
  for(const name of ['pointerenter','pointermove','pointerdown'])plate.addEventListener(name,move,{passive:true})
  for(const name of ['pointerleave','pointercancel'])plate.addEventListener(name,reset)
  plate.addEventListener('pointerup',e=>{if(e.pointerType==='touch')reset()})
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('resize',reset)
  motion.addEventListener('change',reset)
  new MutationObserver(reset).observe(plate.parentElement,{attributeFilter:['hidden']})
 }
})()
