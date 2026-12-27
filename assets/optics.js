(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const ns='http://www.w3.org/2000/svg'
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 document.querySelectorAll('.prism-window,.scene1').forEach((plate,n)=>{
  const area=plate.closest('.mast')||plate
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('class','optical-light')
  svg.setAttribute('viewBox','0 0 600 400')
  svg.setAttribute('aria-hidden','true')
  const id='refraction-'+n
  svg.innerHTML=`
   <defs>
    <radialGradient id="${id}-spot">
     <stop stop-color="#fff"/><stop offset=".09" stop-color="#c5fcff" stop-opacity=".95"/>
     <stop offset=".27" stop-color="#48d9ff" stop-opacity=".6"/>
     <stop offset="1" stop-color="#1955ff" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="${id}-glass"><path d="M95 275L220 62 350 276 128 282Z"/></clipPath>
   </defs>
   <g clip-path="url(#${id}-glass)">
    <ellipse class="glow" rx="114" ry="92" fill="url(#${id}-spot)" opacity=".58"/>
    <path d="M96 274L220 62 349 275 128 282ZM220 62L218 113 128 282M218 113L263 132" fill="none" stroke="#86cdff" stroke-width="1" opacity=".65"/>
   </g>
   <g class="rays" fill="none" stroke-linecap="round"></g>
   <circle class="in" r="34" fill="url(#${id}-spot)"/>
   <circle class="out" r="23" fill="url(#${id}-spot)"/>`
  plate.append(svg)
  const rayGroup=svg.querySelector('.rays')
  function beam(color,width,opacity){
   const path=document.createElementNS(ns,'path')
   path.setAttribute('stroke',color)
   path.setAttribute('stroke-width',width)
   path.setAttribute('opacity',opacity)
   rayGroup.append(path)
   return path
  }
  // Coordinates measured on the centre photograph in a 600 × 400 viewport.
  // Never draw a second, deflected image of the existing beams.
  const paths=[
   'M0 180L110 182 171 181 240 176 284 172',
   'M171 181L284 162 390 136 470 117 545 99 600 86',
   'M171 181L284 165 390 144 470 129 545 115 600 105',
   'M171 181L284 167 390 151 470 141 545 131 600 125',
   'M171 181L284 169 390 159 470 153 545 147 600 143',
   'M171 181L284 172 390 168 470 165 545 163 600 162',
   'M171 181L284 175 390 178 470 182 545 185 600 187',
   'M171 181L284 177 390 190 470 201 545 212 600 219'
  ]
  const colors=['#d9fbff','#6b80ff','#76aaff','#91e3ff','#afffff','#bcffff','#80dfff','#6fb4ff']
  const bands=paths.map((d,i)=>{
   const halo=beam(colors[i],i?5:7,.16),line=beam(colors[i],i?1.6:2,.9)
   for(const p of [halo,line]){p.setAttribute('d',d);p.setAttribute('pathLength','100')}
   line.setAttribute('stroke-dasharray','16 84')
   return {halo,line}
  })
  const glow=svg.querySelector('.glow'),entry=svg.querySelector('.in'),exit=svg.querySelector('.out')
  let x=220,y=181,tx=x,ty=y,alpha=0,target=0,frame=0,last=0
  function move(el,x,y){el.setAttribute('transform','translate('+x+' '+y+')')}
  function draw(time){
   frame=0
   const dt=last?clamp(time-last,1,44):16
   last=time
   const blend=1-Math.exp(-dt/(target?85:150))
   x+=(tx-x)*blend;y+=(ty-y)*blend;alpha+=(target-alpha)*blend
   const progress=clamp((x-92)/490,0,1)
   const focus=clamp(3+(y-160)/21,0,6)
   bands.forEach(({line,halo},i)=>{
    const strength=i===0?.85:.19+.81*Math.exp(-.32*(i-1-focus)**2)
    halo.setAttribute('opacity',strength*.23)
    line.setAttribute('opacity',strength*.94)
    line.setAttribute('stroke-dashoffset',i?-(8+progress*76):-(clamp(x/284,0,1)*84))
   })
   move(glow,clamp(x,101,346),clamp(y,63,275))
   move(entry,171,181);move(exit,284,162+focus*2.5)
   entry.setAttribute('r',22+16*Math.exp(-((x-171)**2+(y-181)**2)/4900))
   exit.setAttribute('r',18+17*Math.exp(-((x-284)**2+(y-171)**2)/7700))
   svg.style.opacity=alpha
   if(Math.abs(x-tx)+Math.abs(y-ty)>.24||Math.abs(alpha-target)>.005)queue()
   else{last=0;svg.style.opacity=target}
  }
  function queue(){if(!frame)frame=requestAnimationFrame(draw)}
  function reset(){
   if(!target)return
   tx=220;ty=181;target=0;queue()
  }
  function stop(){
   cancelAnimationFrame(frame);frame=last=target=alpha=0
   x=tx=220;y=ty=181;svg.style.opacity=0
  }
  function point(e){
   if(document.hidden||reduce.matches||e.target.closest('button,a'))return reset()
   const r=svg.getBoundingClientRect()
   if(!r.width||!r.height)return reset()
   const u=600*(e.clientX-r.left)/r.width,v=400*(e.clientY-r.top)/r.height
   const glass=v>=60&&v<=282&&u>=218-(v-62)*.59&&u<=222+(v-62)*.61
   const light=u>=0&&u<=600&&v>=166-Math.max(0,u-250)*.26&&v<=196+Math.max(0,u-280)*.13
   if(!glass&&!light)return reset()
   tx=u;ty=v;target=1;queue()
  }
  area.addEventListener('pointermove',point,{passive:true})
  area.addEventListener('pointerdown',point,{passive:true})
  area.addEventListener('pointerup',e=>{if(e.pointerType==='touch')reset()})
  for(const name of ['pointerleave','pointercancel'])area.addEventListener(name,reset)
  window.addEventListener('scroll',reset,{passive:true})
  for(const name of ['resize','blur'])window.addEventListener(name,stop)
  document.addEventListener('visibilitychange',stop);reduce.addEventListener('change',stop)
 })
})()
