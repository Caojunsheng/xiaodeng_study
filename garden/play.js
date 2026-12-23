const book=document.querySelector('main'), $=q=>book.querySelector(q)
const pets=['cat','dog','rabbit'], names=['小猫','小狗','小兔']
const labels={cat:'Cat',dog:'Dog',rabbit:'Rabbit',bus:'Bus',car:'Car',excavator:'Excavator','dump-truck':'Dump truck',ball:'Ball',red:'Red',blue:'Blue',yellow:'Yellow',carrot:'Carrot'}
const phrases={
open: "Open the door!",
close: "Close the door!",
ride: "Get on the bus!",
go: "Go!",
stop: "Stop!",
dig: "Dig!",
up: "Lift it up!",
load: "Put it in the truck!",
dump: "Dump the sand!",
home: "We are home!",
wash: "Wash the car!",
clean: "All clean!",
roll: "Roll the ball!",
catch: "Catch the frisbee!",
eat: "Yummy!",
pick: "Pull up the carrot!",
give: "Give it to the rabbit!",
find: "Where is the ball?",
fly: "Throw the frisbee!",
}
let pet='cat',mute=false,mode='',step=0,bag=[],busy=false,timers=[],tone=0
try{pet=pets.find(p=>p===localStorage.gardenPet)||pet;mute=localStorage.gardenMute==='1'}catch{}
const audio=new Audio(),fx=new Audio(),cache=new Map()
const file=k=>k==='praise'?'../audio/praise-warm.mp3':phrases[k]?'voice/'+k+'.mp3':'../audio/clips/'+k+'.mp3'
function warm(k){
 if(cache.has(k)||navigator.connection?.saveData)return
 const a=new Audio(file(k));a.preload='auto';cache.set(k,a)
 if(cache.size>8)cache.delete(cache.keys().next().value)
}
function sound(k,effect=false){
 if(mute||document.hidden)return
 if(!effect)window.speechSynthesis?.cancel()
 const a=effect?fx:audio
 a.pause();a.volume=effect?.32:1;a.src=effect?'../audio/nature/'+k+'.mp3':file(k)
 a.play().catch(()=>{})
}
function say(k){
 $('#say').textContent=labels[k]||phrases[k]
 $('#say').onclick=e=>{e.stopPropagation();sound(k)}
 sound(k)
}
function later(f,t){timers.push(setTimeout(f,t))}
function clear(){
 window.speechSynthesis?.cancel()
 timers.forEach(clearTimeout);timers=[];busy=false;audio.pause();fx.pause()
}
function shell(bg,inside){
 clear()
 book.style.backgroundImage='url('+bg+'.webp)'
 book.innerHTML='<header><button id="back" aria-label="回小院">🏡</button><button id="volume" aria-label="声音">'+(mute?'🔇':'🔊')+'</button></header>'+inside
 $('#back').onclick=home
 $('#volume').onclick=function(){
  mute=!mute;this.textContent=mute?'🔇':'🔊'
  if(mute){window.speechSynthesis?.cancel();audio.pause();fx.pause()}else $('#say')?.click()
  try{localStorage.gardenMute=+mute}catch{}
 }
}
function home(){
 mode='home'
 shell('home','<button class="hit" id="hero" aria-label="小猫"></button><button class="hit" aria-label="小狗"></button><button class="hit" style="right:0" aria-label="小兔"></button><i class="wink" style="top:28%;left:28%">✦</i><i class="wink" style="top:57%;right:9%;animation-delay:-1s">✦</i><footer><button id="name" class="gold">🐾 去找'+names[pets.indexOf(pet)]+'</button></footer>')
 $('#back').remove();$('header').style.justifyContent='end'
 book.querySelectorAll('.hit').forEach((b,i)=>b.onclick=()=>{
   pet=pets[i];try{localStorage.gardenPet=pet}catch{};openScene('play')
 })
 $('#name').onclick=()=>openScene('play')
 later(()=>{warm(pet);new Image().src='lawn.webp'},600)
}
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const group=(id,s)=>'<g class="'+id+'">'+s+'</g>'
const yellow='url(#sun)',glass='#bce8ee',coal='#323447'
const defs=glow('#fff486','#f6980d','sun')+glow('#ff8662','#d72d21','red')
function buddy(id,x,y,s){
 const [a,b]=friends[id]
 return at(x,y,glow(a,b,'fur'+id)+animal(id).replaceAll('url(#coat)','url(#fur'+id+')'),'scale('+s+')')
}
const wheel=x=>at(x,0,group('wheel',oval(0,0,31,31,coal)+oval(0,0,19,19,'#abb6bb')+oval(0,0,12,12,milk)+line('M0 -10V10M-10 0H10','#8e9099',4)))
const paint=['url(#red)','#299bdf',yellow]
function vehicle(id,cargo=''){
 const bus=id==='bus',dump=id==='dump-truck'
 let body=rect(-155,-55,310,60,20,bus?yellow:dump?coal:paint[tone])
 if(bus){
  body+=rect(-155,-153,310,116,20,yellow)+rect(-154,-139,308,68,9,coal)
  body+=repeat(4,j=>rect(-147+j*52,-133,46,55,6,glass))+rect(113,-133,37,55,5,glass)
  body+=rect(-155,-49,310,8,1,'#eb6c24')+rect(55,-131,56,127,4,coal)+rect(57,-32,52,6,2,milk)+rect(57,-17,52,6,2,milk)
  body+=group('door',rect(55,-131,56,125,4,'#ed9827')+rect(59,-126,48,103,3,glass)+rect(81,-128,4,119,0,coal))
 }else if(dump){
  body+=rect(51,-133,99,110,15,yellow)+rect(64,-123,76,56,7,glass)
  body+=at(-152,-55,group('bed',cargo+path('M0 0L-10 -70H198L187 0Z',yellow)+repeat(4,j=>rect(16+j*44,-58,24,46,5,'#e88e15'))))
 }else{
  body+=path('M-131 -38Q-107 -122 -61 -123H30Q64 -123 109 -47Z',paint[tone])+path('M-100 -60Q-84 -109 -56 -109H-22V-60ZM-10 -109H27Q53 -109 84 -60H-10Z',glass)
 }
 return group('vehicle',body+oval(144,-30,10,12,'#fff9ba')+wheel(-99)+wheel(bus?126:100))
}
function digger(){
 const pivot=oval(0,0,10,10,coal)+oval(0,0,5,5,milk)
 const bucket=group('bucket',group('scoop',oval(-22,19,30,19,'#f8b73c'))+path('M0 0L22 5Q24 61 -23 55L-55 39Z','#515364')+line('M-42 44L-11 50','#8d979d',5)+pivot)
 const stick=group('stick',line('M0 0L47 114','#a45a12',25)+line('M0 0L47 114','#ffb71c',18)+at(47,114,bucket)+pivot)
 return group('machine',rect(-165,-42,175,53,26,coal)+repeat(5,j=>oval(-140+j*31,-16,13,13,'#9196a0'))+
 rect(-152,-104,139,67,17,yellow)+rect(-100,-153,83,88,13,coal)+rect(-91,-144,64,63,9,glass)+
 at(-25,-76,group('boom',line('M0 0L54 -122L128 -166','#af610e',33)+line('M0 0L54 -122L128 -166','#ffc22b',26)+line('M-2 -21L46 -124','#fff19c',6)+at(128,-166,stick)+pivot)))
}
const routes=['bus','dig','drive','wash','food']
const titles=['坐公交','挖土装车','送小狗回家','大象洗车','送胡萝卜']
const sand=path('M0 0Q37 -80 108 0Z','#d88b36')+path('M0 0Q38 -73 91 -5Z','#fec95a')
const carrot=prop('rabbit')
function toy(){
 return pet==='cat'?oval(0,0,33,33,'url(#red)')+oval(-10,-13,8,5,'#ffbf9d'):pet==='dog'?oval(0,0,47,15,'#db5615')+oval(0,-5,45,13,'#ffba26')+oval(0,-6,32,8,'#ef7322'):carrot
}
function art(m){
 switch(m){
 case 'play':return oval(200,370,121,15,'#4f44172e')+at(200,252,joint('arrival',joint('breath',joint('idle',joint('animal',buddy(pet,0,0,1.18))))))+at(291,386,group('item',toy()))
 case 'dig':return at(200,386,digger())+at(283,410,group('pile',sand))+at(-200,390,vehicle('dump-truck',at(22,-58,group('load',sand),'scale(1.45)')))
 case 'bus':return at(200,310,vehicle('bus'))+at(158,430,group('rider',buddy(pet,0,0,.69)))
 case 'food':return at(200,300,vehicle('dump-truck'))+at(289,417,buddy('rabbit',0,0,.7))+at(88,400,group('root',carrot),'scale(1.55)')
 case 'wash':return at(263,403,vehicle('car'),'scale(.8)')+at(45,262,buddy('elephant',0,0,.73))+group('mud',repeat(10,i=>oval(171+i*19,365+11*Math.sin(i*4),15,13,'#90532c')))
 default:return at(200,373,vehicle('car'))+at(65,273,group('passenger',buddy('dog',0,0,.52)))+
 paint.map((c,i)=>at(106+i*94,467,group('color',oval(0,0,36,36,milk)+oval(0,0,30,30,c)))).join('')
 }
}
function thumb(m){
 const a=m==='dig'?digger():m==='wash'?buddy('elephant',0,-78,1.2):vehicle(m==='bus'?'bus':m==='food'?'dump-truck':'car')
 return '<svg viewBox="-180 -245 360 360">'+a+'</svg>'
}
const scripts={bus:['open','ride','close','go','stop'],dig:['dig','up','load','go','dump'],drive:['ride','go','stop','home'],wash:['wash','clean'],food:['pick','load','go','give','eat']}
const guide={open:'点一点车门',ride:'让好朋友上车吧',close:'关上车门吧',go:'点一下，出发啦',stop:'点一下，停车啦',dig:'挖一铲沙子吧',up:'举高高',load:'装进车里吧',dump:'把沙子倒出来',pick:'拔胡萝卜',give:'送给小兔吧',wash:'让大象喷水吧'}
function hint(){
 const n=step
 later(()=>{
  if(step!==n||busy||mode==='play')return
  const text=guide[scripts[mode][step]]
  if(text&&!mute&&window.speechSynthesis&&speechSynthesis.getVoices().some(v=>v.localService&&v.lang.startsWith('zh'))){
   const msg=new SpeechSynthesisUtterance(text)
   msg.lang='zh-CN';msg.voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('zh'))
   speechSynthesis.speak(msg)
  }
  if(text&&!$('#hint'))book.insertAdjacentHTML('beforeend','<div id="hint">'+text+'</div>')
 },4400)
}
function frame(m){
 const start={play:pet,dig:'excavator',drive:'car',bus:'bus',wash:'car',food:'carrot'}[m]
 return `<button id="say"></button><div id="stage" role="button" tabindex="0" aria-label="${labels[start]}"><svg class="world" viewBox="0 0 400 600">${defs}${art(m)}</svg></div>
 ${m==='play'?'<div id="routes">'+routes.map((r,i)=>'<button aria-label="'+titles[i]+'" data-route="'+r+'" style="width:18%">'+thumb(r)+'</button>').join('')+'</div>':''}
 <footer><button id="again" aria-label="再玩一次">↻</button><button id="pal" aria-label="伙伴小院"><svg viewBox="-100 -125 200 215">${buddy(pet,0,0,.94)}</svg></button><button class="gold" id="next">换一个 →</button></footer>`
}
function openScene(m){
 mode=m;step=0
 shell(m==='play'?'lawn':'road',frame(m))
 const stage=$('#stage')
 const act=m==='play'?direct(stage,pet):null
 say({play:pet,dig:'excavator',drive:'car',bus:'bus',wash:'car',food:'carrot'}[m])
 if(m==='play'){
  new Image().src='road.webp'
  later(()=>sound({cat:'cat',dog:'dog',rabbit:'crunch'}[pet],true),1100)
 }else{warm(scripts[m][0]);hint()}
 $('#again').onclick=()=>openScene(m)
 $('#pal').onclick=()=>openScene('play')
 $('#next').onclick=()=>{
  if(!bag.length){bag=routes.concat('play');for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
  if(bag[0]===mode)bag.push(bag.shift())
  if(bag[0]===mode){bag=[];$('#next').click();return}
  openScene(bag.shift())
 }
 book.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>openScene(b.dataset.route))
 stage.onclick=e=>{
  if(busy)return
  const swatch=e.target.closest('.color')
  if(swatch){
    tone=[...stage.querySelectorAll('.color')].indexOf(swatch)
    $('.vehicle').outerHTML=vehicle('car');say(['red','blue','yellow'][tone]);return
  }
  $('#hint')?.remove()
  if(act)playPet(act,e.target.closest('.item'))
  else advance()
 }
 stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();stage.click()}}
 let x
 stage.onpointerdown=e=>x=e.clientX
 stage.onpointerup=e=>{if(Math.abs(e.clientX-x)>35)stage.click()}
}
function animate(sel,frames,ms,origin='0 0'){
 const el=$(sel)
 el.style.transformOrigin=origin
 return el.animate(frames.map(transform=>({transform})),{duration:reduced()?1:ms,fill:'forwards',easing:'ease-in-out'})
}
const zero='translate(0px,0px)',trans=(x,y)=>'translate('+x+'px,'+y+'px)'
function prize(){
 if($('#reward'))return
 book.insertAdjacentHTML('beforeend','<div id="reward">👍 登登，你真棒！</div>')
 sound('praise')
 later(()=>$('#reward')?.remove(),1950)
}
function playPet(act,item){
 if($('#reward'))return
 if(pet==='cat'&&step>0&&step%3===0&&!item){say('find');return}
 busy=true;act()
 let k
 if(pet==='cat'){
  k=step%3===0?'ball':step%3===1?'roll':'find'
  animate('.item',[zero,trans(-56,-49),trans(-104,0),trans(-155,-16),trans(-186,0)],1120)
 }else if(pet==='dog'){
  k=step%2?'catch':'fly'
  animate('.item',[zero,trans(4,-86),trans(-34,-135),trans(-91,-118)],980)
 }else{
  k=step%2?'eat':'carrot'
  animate('.item',[zero,trans(-52,-93),trans(-91,-134)+' scale(.65)',trans(-91,-134)+' scale(0)'],1150)
  sound('crunch',true)
 }
 if(item&&pet==='cat'&&step%3===0&&step>0){say('ball');later(prize,960)}
 else say(k)
 step++
 if(pet!=='cat'&&step%2===0)later(prize,1230)
 later(()=>{$('.item').getAnimations().forEach(a=>a.cancel());busy=false},1430)
}
function advance(){
 const seq=scripts[mode]
 if(step===seq.length){openScene(mode);return}
 busy=true
 const k=seq[step++]
 say(k)
 if(seq[step])warm(seq[step])
 let ms=940
 const move=(id,...a)=>animate('.'+id,a,ms)
 switch(k){
 case 'open':move('door',zero,trans(-53,0));break
 case 'close':move('door',trans(-53,0),zero);break
 case 'ride':
  if(mode==='bus')move('rider',zero,trans(84,-65),trans(124,-130),trans(124,-211)+' scale(.55)',trans(43,-224)+' scale(.30)')
  else move('passenger',zero,trans(68,-67),trans(83,14)+' scale(.77)')
  break
 case 'go':{
  sound('engine',true)
  const ride=mode==='bus'?'rider':mode==='drive'?'passenger':mode==='food'?'root':null
  const trip=(selector,dx)=>{
   const el=$(selector),base=getComputedStyle(el).transform
   const pos=x=>trans(x,0)+(base==='none'?'':' '+base)
   el.animate([{transform:pos(0)},{transform:pos(dx),offset:.5},{transform:pos(-dx),offset:.501},{transform:pos(0)}],{duration:reduced()?1:1850,easing:'ease-in-out'})
  }
  ms=1850
  trip('.vehicle',480)
  if(ride)trip('.'+ride,mode==='food'?310:480)
  book.querySelectorAll('.wheel').forEach(w=>w.animate([{transform:'rotate(0)'},{transform:'rotate(1774deg)'}],{duration:ms,easing:'ease-in-out'}))
  break
 }
 case 'stop':sound('car_horn',true);move('vehicle',zero,trans(0,4),zero);break
 case 'home':book.querySelectorAll('.color').forEach(c=>c.style.display='none');move('passenger',trans(83,14)+' scale(.77)',trans(107,-51),trans(202,168)+' scale(1.22)');break
 case 'pick':move('root',zero,trans(0,-85));break
 case 'load':
  if(mode==='food')move('root',trans(0,-85),trans(15,-197),trans(15,-132))
  else{
   move('pile',zero,trans(415,0))
   move('machine',zero,trans(-167,-49))
   move('vehicle',zero,trans(400,0))
   later(()=>{
    animate('.bucket',['rotate(44deg)','rotate(-48deg)'],450)
    $('.scoop').animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'})
    $('.load').animate([{opacity:0,transform:trans(0,-107)},{opacity:1,transform:zero}],{duration:570,fill:'forwards'})
   },950)
   later(()=>animate('.machine',[trans(-167,-49),trans(-650,-49)],650),1490)
   ms=2180
  }
  break
 case 'give':move('root',trans(15,-132),trans(75,-169),trans(109,18) + ' rotate(-40deg)');break
 case 'eat':sound('crunch',true);move('root',trans(109,18) + ' rotate(-40deg)',trans(130,8)+' scale(0)');break
 case 'dig':
  move('boom','rotate(0deg)','rotate(18deg)')
  move('bucket','rotate(0deg)','rotate(44deg)')
  move('pile','scale(1)','scale(.6)');$('.scoop').animate([{opacity:0},{opacity:1}],{delay:520,duration:380,fill:'forwards'});break
 case 'up':move('boom','rotate(18deg)','rotate(-9deg)');break
 case 'dump':
  move('vehicle',trans(400,0),trans(454,0))
  animate('.bed',['rotate(0deg)','rotate(-35deg)'],ms)
  later(()=>move('load',zero,trans(-82,-5),trans(-103,49)+' rotate(35deg) scale(.48)'),380)
  ms=1460;break
 case 'wash':
  sound('water_drops',true)
  for(let j=0;j<35;j++){
   const drop=document.createElementNS('http://www.w3.org/2000/svg','circle')
   drop.setAttribute('r',3+j%6);drop.setAttribute('fill','#89eaff')
   $('.world').append(drop)
   drop.animate([trans(134,262),trans(150+j*2,177),trans(163+j*6,380)].map(transform=>({transform})),{duration:700,delay:j*18,fill:'both'}).onfinish=()=>drop.remove()
  }
  $('.mud').animate([{opacity:1},{opacity:0}],{delay:500,duration:850,fill:'forwards'})
  ms=1400;break
 case 'clean':sound('car_horn',true);break
 }
 later(()=>{busy=false;if(step===seq.length)prize();else hint()},Math.max(ms,1250))
}
home()

document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();fx.pause()}})
