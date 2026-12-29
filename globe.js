(()=>{
const section=document.querySelector('#globe'), canvas=section.querySelector('canvas'), ctx=canvas.getContext('2d'), menu=section.querySelector('.places'), toggle=section.querySelector('.spin'), links=section.querySelector('.sources'), label=section.querySelector('h3')
const archiveCities=[[-74,40.71,'manhattan','Brooklyn','queens'],[-71.06,42.36,'Boston','Cambridge'],[-77.04,38.91,'DC'],[-80,40.44,'Pittsburgh'],[-118.24,34.05,'LA'],[-122.33,47.61,'Seattle'],[-.13,51.51,'London'],[2.35,48.86,'paris'],[4.9,52.37,'Amsterdam']]
const archiveNames=menu.dataset.names.split('|'), projection=d3.geoOrthographic().scale(373).translate([400,400]).precision(.5), path=d3.geoPath(projection,ctx), grid=d3.geoGraticule().step([15,15])()
let lon=-45,lat=32,selected=0,drag,points=[],spin=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=false,last=0
const ocean=ctx.createRadialGradient(270,210,10,400,400,380)
ocean.addColorStop(0,'#263f48');ocean.addColorStop(1,'#0b151d')
function draw(){
 projection.rotate([-lon,-lat])
 ctx.clearRect(0,0,800,800)
 ctx.beginPath();ctx.arc(400,400,373,0,Math.PI*2);ctx.fillStyle=ocean;ctx.fill();ctx.strokeStyle='#77959a';ctx.lineWidth=2;ctx.stroke()
 ctx.beginPath();path(memorialLand);ctx.fillStyle='#526761';ctx.fill();ctx.strokeStyle='#8b9984';ctx.lineWidth=1;ctx.stroke()
 ctx.beginPath();path(grid);ctx.strokeStyle='#ffffff22';ctx.stroke()
 points=[]
 cities?.forEach((c,i)=>{
 if(d3.geoDistance(c,[lon,lat])>Math.PI/2)return
 const [x,y]=projection(c);points.push({i,x,y})
 ctx.beginPath();ctx.arc(x,y,mode?6:3+Math.sqrt(c[4])*3,0,7);ctx.fillStyle='#ffdc88';ctx.shadowColor='#ffbd39';ctx.shadowBlur=15;ctx.fill();ctx.shadowBlur=0
 if(i===selected){ctx.beginPath();ctx.arc(x,y,15,0,7);ctx.strokeStyle='#fff3cc';ctx.lineWidth=2;ctx.stroke()}
 })
}
function tick(t){if(!visible||!spin)return
 if(t-last>40){lon+=Math.min(t-last,100)*.003;last=t;draw()}
 frame=requestAnimationFrame(tick)}
let frame
function run(on){spin=on;cancelAnimationFrame(frame);toggle.textContent=on?toggle.dataset.pause:toggle.dataset.play;if(on&&visible)frame=requestAnimationFrame(tick)}
function choose(i,focus=true){
 selected=i
 if(focus){run(false);[lon,lat]=cities[i]}
 Array.from(menu.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 label.textContent=names[i];links.replaceChildren()
 if(!mode){label.textContent+=" · "+cities[i][4];draw();return}
 cities[i].slice(2).forEach(folder=>{
 const a=document.createElement('a'), dir='12-12-'+folder
 a.href=root+'tree/main/'+dir;a.target='_blank';a.rel='noopener'
 a.textContent=folder[0].toUpperCase()+folder.slice(1)+' ('+files.filter(f=>f.startsWith(dir+'/')).length+')'
 links.append(a)
 });draw()
}
let cities=[],names,mode=0,data={time:'',places:[]}
const tabs=section.querySelectorAll('.modes button')
function show(m){
 if(!m&&!data.places.length)return
 const previous=cities?.[selected]
 mode=m
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
 cities=mode?archiveCities:data.places
 names=mode?archiveNames:cities.map(c=>(document.documentElement.lang.startsWith('zh')&&c[3])||c[2])
 menu.replaceChildren()
 names.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);menu.append(b)})
choose(Math.max(0,cities.findIndex(c=>previous&&c[0]===previous[0]&&c[1]===previous[1])),false)
}
tabs.forEach((b,i)=>b.onclick=()=>show(i))
toggle.onclick=()=>run(!spin)
canvas.onpointerdown=e=>{run(false);canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,lon,lat]}
canvas.onpointermove=e=>{if(!drag)return
 const k=150/canvas.clientWidth;lon=drag[2]-(e.clientX-drag[0])*k;lat=Math.max(-90,Math.min(90,drag[3]+(e.clientY-drag[1])*k));draw()}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
 const r=canvas.getBoundingClientRect(),dist=p=>Math.hypot(p.x-(e.clientX-r.left)*800/r.width,p.y-(e.clientY-r.top)*800/r.height)
 const hit=points.sort((a,b)=>dist(a)-dist(b))[0];if(hit&&dist(hit)<30)choose(hit.i)
}drag=null}
const local=new URL('memorial-counts.json',document.currentScript.src)
async function refresh(){
 for(const url of ['https://raw.githubusercontent.com/elaine-luuu/Justice-for-Jacky-Liang/main/memorial-counts.json?v='+Math.floor(Date.now()/300000),local]){
 try{
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)})
 const d=await response.json()
 if(!d.places?.length)continue
 if(data&&data.time>=d.time)return
 data=d
 const totals=[d.total,d.places.reduce((n,c)=>n+c[4],0),d.places.length]
 section.querySelectorAll('.stats b').forEach((el,i)=>el.textContent=totals[i])
 section.querySelector('time').textContent=new Date(d.time).toLocaleString(document.documentElement.lang)
 if(!mode)show(0)
 return
 }catch{}
 }
}
run(spin);refresh();setInterval(()=>{if(!document.hidden)refresh()},60000)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run(spin)}).observe(canvas)
})()
