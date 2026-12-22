(()=>{
const find=s=>document.querySelector(s)
const clamp=n=>Math.min(1,Math.max(0,n))
const still=matchMedia('(prefers-reduced-motion:reduce)')
const sky=find('.sky'), winter=find('#winter'), night=find('#night'), words=find('.title'), season=find('.hero-scroll')
const story=find('.mountain-story')
const last=find('.finale'), topbar=find('header')
function render(){
 const y=scrollY,h=sky.offsetHeight,limit=winter.offsetHeight-h
 const p=clamp(y/limit)
 if(y<=winter.offsetHeight){
  const move=(h*.54-night.offsetWidth*.724)*p
  night.style.transform='translate3d(-50%,calc(-27.6% + '+move+'px),0)'
  words.style.translate='0 '+(-y*.83)+'px'
  words.style.opacity=1-clamp(y/(h*.36))
  season.style.transform='translateY('+(-Math.max(0,y-h*.46)*.91)+'px)'
  season.style.opacity=1-clamp((y/h-.55)*4)
  season.inert=y>h*.78
 }
 updateStory()
 const box=story.getBoundingClientRect()
 const end=last.getBoundingClientRect()
 const dark=box.bottom>36||end.top<36
 topbar.classList.toggle('light',!dark)
 if(end.top<innerHeight&&end.bottom>0&&!still.matches){
  const progress=clamp((innerHeight-find('footer').getBoundingClientRect().top)/innerHeight)
  last.firstElementChild.style.translate='0 '+(-end.top*.12)+'px'
  last.style.setProperty('--haze',progress*24+'px')
  last.lastElementChild.style.opacity=1-clamp(progress*2)
  last.lastElementChild.inert=progress>.45
 }
}
let pending=false
function request(){
 if(!pending)requestAnimationFrame(()=>{pending=false;render()})
 pending=true
}
addEventListener('scroll',request,{passive:true})
addEventListener('resize',render)
addEventListener('pageshow',render)
document.addEventListener('visibilitychange',request)
still.addEventListener('change',render)

for(const el of document.querySelectorAll('.facts div,.answers h2,.choices a,.finale div')){
 el.classList.add('reveal')
 reveal.observe(el)
}

const moments=[...story.querySelectorAll('.pass-scene')]
const controls=[...story.querySelectorAll('.pass-times button')]
const day=find('.pass-day')
const track=find('.day-track')
const intro=find('.pass-intro')
const route=find('#pass-line')
const routeLength=route.getTotalLength()
const dot=find('.pass-dot')
const ink=find('.pass-ink')
function drawRoute(progress){
 const point=route.getPointAtLength(progress*routeLength)
 dot.setAttribute('transform','translate('+point.x+' '+point.y+')')
 ink.setAttribute('stroke-dashoffset',1-progress)
}
const pin=matchMedia('(min-height:600px) and (prefers-reduced-motion:no-preference)')
let active=0
function setMoment(index){
 if(active===index)return
 active=index
 moments.forEach((scene,i)=>{
  scene.inert=i!==index
  scene.setAttribute('aria-hidden',String(i!==index))
  controls[i].setAttribute('aria-pressed',String(i===index))
 })
}
function positionSun(p){
 const x=.05+p*.9+.05*clamp(6*p-5)
 day.style.setProperty('--sun-x',x*100+'%')
 day.style.setProperty('--sun-frac',(69-268*x*(1-x))/70)
}
function momentProgress(index){
 return index===2?1:(index+.5)/3
}
function updateStory(){
 const bounds=track.getBoundingClientRect()
 const vh=innerHeight
 if(!still.matches){
  const view=intro.getBoundingClientRect()
  if(view.top<vh&&view.bottom>0){
   const f=clamp((vh-view.top)/(vh+view.height))
   const center=view.bottom-find('.pass-route').getBoundingClientRect().height/2
   drawRoute(clamp((vh-center)/Math.max(1,vh-topbar.offsetHeight)))
   intro.style.setProperty('--drift',(f-.5)*14+'%')
  }
 }
 if(still.matches)drawRoute(.35)
 if(!pin.matches){
  positionSun(momentProgress(active))
  return
 }
 if(bounds.top>vh||bounds.bottom<0)return
 const range=bounds.height-day.offsetHeight
 const p=clamp(-bounds.top/Math.max(1,range))
 const open=clamp(1-bounds.top/(vh*.83))
 const ease=open*open*(3-2*open)
 day.style.setProperty('--inset',(1-ease)*16+'%')
 day.style.setProperty('--radius',(1-ease)*15+'vw')
 day.style.setProperty('--pan',(p-.5)*-5+'%')
 const next=Math.min(2,Math.floor(p*3))
 setMoment(next)
 positionSun(p)
}
function selectMoment(index){
 if(pin.matches){
  const bounds=track.getBoundingClientRect()
  const y=scrollY+bounds.top+(bounds.height-day.offsetHeight)*momentProgress(index)
  window.scrollTo({top:Math.ceil(y),behavior:'instant'})
 }
 setMoment(index)
 positionSun(momentProgress(index))
}
render()
controls.forEach((button,i)=>{
 button.onclick=()=>selectMoment(i)
 button.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const next=(i+(e.key==='ArrowLeft'?-1:1)+controls.length)%controls.length
  controls[next].focus({preventScroll:true})
  selectMoment(next)
 }
})
let start
day.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
day.addEventListener('touchend',e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX
 const dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)>Math.max(55,Math.abs(dy)*1.5)){
  const current=moments.findIndex(scene=>!scene.inert)
  selectMoment((current+(dx<0?1:-1)+moments.length)%moments.length)
 }
},{passive:true})
})()
