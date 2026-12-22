const $=selector=>document.querySelector(selector)
const form=$('#stay'), house=$('#house'), guests=$('#guests'), error=$('[role=alert]')
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Almaty'}).format(new Date())
let month=new Date(today.slice(0,7)+'-01T00:00Z')
let rooms=[], busy=[], start='', end='', room, ready=false, page='plan'
const stamp=d=>d.toISOString().slice(0,10)
const local=d=>d.split('-').reverse().join('.')
const price=n=>n.toLocaleString('ru-RU')+' ₸'
const nights=()=> (Date.parse(end)-Date.parse(start))/86400000
const overlaps=(a,b)=>busy.some(x=>x.cabin===room.id&&a<x.departure&&b>x.arrival)
const key='lesnoy-demo:'+new URL('.', location.href).pathname
let mine=[]
function refresh(){
 const items=JSON.parse(localStorage.getItem(key)||'[]')
 mine=Array.isArray(items)?items:[]
 busy=mine
 ready=true
}
function save(items){
 localStorage.setItem(key,JSON.stringify(items))
 refresh()
}
window.addEventListener('storage',event=>{
 if(event.key!==key&&event.key!==null)return
 refresh()
 draw()
 if(page==='mine')showMine()
})
function animate(el,x=0,y=12){
 if(!reduced.matches)el.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'translate(0,0)'}],{duration:530,easing:'cubic-bezier(.19,.76,.16,1)'})
}
function setPage(next,scroll=true){
 const history=next==='mine'
 page=next
 error.textContent=''
 form.hidden=history
 $('#plan').hidden=next!=='plan'
 $('#contacts').hidden=next!=='contacts'
 $('#mine').hidden=!history
 $('#headline').textContent=history?'Мои брони':next==='contacts'?'Проверка дат':'Бронирование'
 $('#progress').textContent=history?String(mine.length).padStart(2,'0'):next==='plan'?'01 / 02':'02 / 02'
 $('#history').textContent=history?'К календарю':'Мои брони'
 $('.action span').textContent=next==='contacts'?'Сохранить тестовую бронь':'Продолжить'
 animate($('#'+next),next==='plan'?-25:25,0)
 animate($('#headline'))
 if(scroll&&matchMedia('(max-width:900px)').matches)$('.sheet').scrollIntoView({block:'start'})
}
function showMine(saved=false){
 const list=$('#mine')
 list.replaceChildren()
 const message=document.createElement('p')
 message.className='fine'
 message.textContent=saved?'Тестовая бронь сохранена только в этом браузере.':mine.length?'Тестовые брони в этом браузере.':'У вас пока нет сохранённых бронирований.'
 list.append(message)
 for(const item of mine){
  const line=document.createElement('div')
  line.className='ticket'
  const name=document.createElement('h3')
  name.textContent=rooms.find(r=>r.id===item.cabin)?.name||item.name
  const summary=local(item.arrival)+' - '+local(item.departure)+'\n'+price(item.total)+' / № '+item.code.slice(0,8)
  const actions=document.createElement('div')
  const cancel=document.createElement('button'),back=document.createElement('button')
  back.hidden=true
  back.textContent='Оставить'
  back.onclick=()=>{back.hidden=true;cancel.textContent='Отменить бронь'}
  cancel.textContent='Отменить бронь'
  cancel.onclick=()=>{
   if(back.hidden){
    back.hidden=false
    cancel.textContent='Подтвердить отмену'
    return
   }
   actions.inert=true
   try{
    refresh()
    save(mine.filter(x=>x.code!==item.code))
    draw()
    showMine()
   }catch{message.textContent='Не удалось обновить данные. Проверьте доступ к хранилищу браузера.'}
   finally{actions.inert=false}
  }
  actions.append(cancel,back)
  line.append(name,summary,actions)
  list.append(line)
 }
 const close=document.createElement('button')
 close.className='outline'
 close.textContent='К календарю'
 close.onclick=()=>setPage('plan')
 list.append(close)
 setPage('mine')
}
$('#history').onclick=()=>{page==='mine'?setPage('plan'):showMine()}
function setGuests(n){
 guests.value=Math.max(1,Math.min(n,room.guests))
 $('#less').disabled=Number(guests.value)<=1
 $('#plus').disabled=Number(guests.value)>=room.guests
 animate(guests,0,5)
}
$('#less').onclick=()=>setGuests(Number(guests.value)-1)
$('#plus').onclick=()=>setGuests(Number(guests.value)+1)
function choose(selected){

 const switching=room&&room!==selected
 room=selected
 if(page!=='plan')setPage('plan',false)
 error.textContent=''
 setGuests(Number(guests.value))
 for(const [i,btn] of [...house.children].entries()){
  btn.setAttribute('aria-pressed',rooms[i]===room)
  $('.backdrop').children[i].classList.toggle('active',rooms[i]===room)
 }
 $('#name').textContent=room.name
 $('#more').href=room.id+'.html'
 $('#view').textContent=room.view
 $('#info').textContent=room.area+' м²  /  До '+room.guests+' гостей  /  '+price(room.price)+' за ночь'
 if(start&&(!end||overlaps(start,end))){
  if(end)error.textContent='Этот домик занят на выбранные даты.'
  start=end=''
 }
 animate($('#caption'),0,28)
 if(switching)history.replaceState(null,'','booking.html?house='+room.id)
 draw()
}
function draw(){
 if(!room)return
 $('#earlier').disabled=stamp(month).slice(0,7)<=today.slice(0,7)
 $('.month strong').textContent=month.toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'})
 const days=$('#days')
 days.replaceChildren()
 for(const label of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']){
  const cell=document.createElement('span')
  cell.textContent=label
  days.append(cell)
 }
 const date=new Date(month)
 while(date.getUTCMonth()===month.getUTCMonth()){
  const d=stamp(date), btn=document.createElement('button')
  btn.type='button'
  btn.dataset.day=d
  btn.textContent=date.getUTCDate()
  if(date.getUTCDate()===1)btn.style.gridColumnStart=(date.getUTCDay()+6)%7+1
  btn.setAttribute('aria-label',local(d))
  const occupied=busy.some(x=>x.cabin===room.id&&x.arrival<=d&&x.departure>d)
  btn.disabled=d<today||(!end&&start&&d>start?overlaps(start,d):occupied)
  if(d===start||d===end)btn.className='chosen'
  else if(start&&d>start&&d<end)btn.className='range'
  if(d===today)btn.classList.add('today')
  btn.onpointerenter=()=>{
   if(!start||end)return
   for(const day of days.querySelectorAll('button'))day.classList.toggle('previewed',!btn.disabled&&day.dataset.day>start&&day.dataset.day<d)
  }
  btn.onclick=()=>{
   error.textContent=''
   if(!start||end||d<=start){start=d;end=''}else end=d
   draw()
   animate(end?$('#checkout strong'):$('#checkin strong'))
   if(end)animate($('#sum'))
  }
  days.append(btn)
  date.setUTCDate(date.getUTCDate()+1)
 }
 $('#checkin strong').textContent=start?local(start):'Выбрать дату'
 $('#checkout strong').textContent=end?local(end):'Выбрать дату'
 $('#checkout').disabled=!start
 $('#checkout').classList.toggle('focused',!!start&&!end)
 $('#checkin').classList.toggle('focused',!start)
 const label=document.createElement('span'),total=document.createElement('strong')
 label.textContent=end?'Ночей - '+nights():start?'Выберите дату выезда':'Выберите дату заезда'
 total.textContent=end?price(nights()*room.price):''
 $('#sum').replaceChildren(label,total)
 $('.action').disabled=!end||!ready
}
$('#days').onpointerleave=()=>document.querySelectorAll('.previewed').forEach(el=>el.classList.remove('previewed'))
$('#checkin').onclick=()=>{
 if(start)month=new Date(start.slice(0,7)+'-01T00:00Z')
 start=end=''
 draw()
}
$('#checkout').onclick=()=>{end='';draw()}
for(const [id,step] of [['#earlier',-1],['#later',1]])$(id).onclick=()=>{
 month.setUTCMonth(month.getUTCMonth()+step)
 draw()
 animate($('#days'),step*45,0)
 animate($('.month strong'),step*20,0)
}
$('.edit').onclick=()=>setPage('plan')
form.onsubmit=e=>{
 e.preventDefault()
 if(!end||!ready)return
 if(page==='plan'){
  $('#summary').textContent='Домик «'+room.name+'» / Гостей - '+guests.value+'\n'+local(start)+' - '+local(end)
  setPage('contacts')
  return
 }
 try{
  refresh()
  if(overlaps(start,end)){
   start=end=''
   setPage('plan')
   draw()
   error.textContent='На эти даты уже есть тестовая бронь в этом браузере.'
   return
  }
  const item={code:crypto.randomUUID(),name:room.name,cabin:room.id,
    arrival:start,departure:end,total:nights()*room.price,guests:Number(guests.value)}
  save([item,...mine])
  start=end=''
  draw()
  showMine(true)
 }catch{
  error.textContent='Не удалось сохранить бронь. Разрешите хранение данных сайта в браузере.'
 }
}
async function init(){
 rooms=await (await fetch('cabins.json?v=0a6db4cc6527')).json()
 const params=new URLSearchParams(location.search)
 rooms.forEach(r=>{
  const button=document.createElement('button'),img=document.createElement('img')
  img.src=r.id==='pine'?'assets/af-outside.webp':'assets/'+r.id+'-wide.jpg'
  img.alt=''
  const label=document.createElement('span'); label.append(r.name,document.createElement('br'),r.area+' м²'); button.append(img,label)
  button.onclick=()=>choose(r)
  house.append(button)
 })
 choose(rooms.find(x=>x.id===params.get('house'))||rooms[0])
 refresh()
 const a=params.get('arrival'),b=params.get('departure')
 const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&stamp(new Date(d))===d
 if(params.get('house')===room.id&&valid(a)&&valid(b)&&b>a&&a>=today){
  setGuests(Number(params.get('guests'))||2)
  month=new Date(a.slice(0,7)+'-01T00:00Z')
  if(overlaps(a,b))error.textContent='Домик занят на выбранные даты. Выберите другие даты.'
  else {start=a;end=b}
  history.replaceState(null,'','booking.html?house='+room.id)
 }
 draw()
}
init().catch(()=>error.textContent='Не удалось загрузить календарь. Проверьте подключение и доступ к хранилищу браузера.')

