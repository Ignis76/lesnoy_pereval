(()=>{
const cover=document.querySelector('.room-cover')
for(const link of cover.querySelectorAll('[data-home]')){
 const image=cover.querySelector('[data-for="'+link.dataset.home+'"]')
 link.onpointerenter=e=>{if(e.pointerType==='mouse') image.classList.add('peek')}
 link.onfocus=()=>image.classList.add('peek')
 link.onblur=link.onpointerleave=()=>image.classList.remove('peek')
}
const darkSections=[...document.querySelectorAll('.another')]
function scrollScene(){
 const y=window.scrollY
 const height=cover.offsetHeight
 const dark=darkSections.some(el=>{
  const rect=el.getBoundingClientRect()
  return rect.top<38&&rect.bottom>38
 })
 header.classList.toggle('light',y>height-38&&!dark)
}
addEventListener('scroll',scrollScene,{passive:true})
addEventListener('resize',scrollScene)
scrollScene()
for(const element of document.querySelectorAll('.feature,.writeup,.estimate>*,.matrix a,.another h2,.moments figure,.scene,.visit>div:first-child')){
 element.classList.add('reveal')
 reveal.observe(element)
}
for(const album of document.querySelectorAll('.album')){
 const shots=[...album.querySelectorAll('img')]
 const strip=document.createElement('div')
 strip.className='film'
 const frames=shots.map((shot,i)=>{
   const button=document.createElement('button')
   button.type='button'
   button.setAttribute('aria-label',shot.alt)
   button.setAttribute('aria-pressed',i===0)
   const pic=new Image()
   pic.src=shot.src
   pic.alt=''
   button.append(pic)
   button.onclick=()=>change(i-index)
   strip.append(button)
   return button
 })
 cover.append(strip)
 let index=0,begin
 function change(step){
  cover.classList.toggle('viewing',(index+step+shots.length)%shots.length!==0)
  shots[index].classList.remove('show')
  index=(index+step+shots.length)%shots.length
  shots[index].classList.add('show');frames.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
  album.querySelector('output').textContent='0'+(index+1)+' / 0'+shots.length
 }
 album.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>change(i?1:-1))
 album.ontouchstart=e=>begin=e.touches[0]
 album.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-begin.clientX
  if(Math.abs(dx)>Math.max(45,Math.abs(begin.clientY-e.changedTouches[0].clientY)))change(dx<0?1:-1)
 }
 album.onkeydown=e=>{
  if(e.key==='ArrowLeft')change(-1)
  if(e.key==='ArrowRight')change(1)
 }
}
if(!reduced.matches){
 const photos=document.querySelectorAll('.frame img,.moments figure img,.mountains>img')
 let pending=false
 function drift(){
  pending=false
  photos.forEach(img=>{
   const b=img.parentElement.getBoundingClientRect()
   if(b.bottom>0&&b.top<innerHeight)img.style.setProperty('--shift',((innerHeight/2-b.top-b.height/2)/(innerHeight+b.height)*12)+'%')
  })
 }
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(drift)}},{passive:true})
 drift()
}
const calc=document.querySelector('.estimate form')
if(calc){
 const {arrival,departure}=calc.elements
 arrival.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Almaty'}).format(new Date())
 departure.min=arrival.min
 calc.oninput=()=>{
  departure.min=arrival.value?new Date(arrival.valueAsNumber+86400000).toISOString().slice(0,10):arrival.min
  if(arrival.value&&departure.value<departure.min)departure.value=departure.min
  const nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000
  calc.querySelector('output').textContent=arrival.validity.valid&&departure.validity.valid?
   'Ночей - '+nights+' / '+(nights*calc.dataset.price).toLocaleString('ru-RU')+' ₸':''
 }
}
})()
