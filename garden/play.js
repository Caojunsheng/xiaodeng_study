const book=document.querySelector('main'), $=q=>book.querySelector(q)
const pets=['cat','dog','rabbit'], names=['小猫','小狗','小兔']
const labels={cat:'Cat',dog:'Dog',rabbit:'Rabbit',bus:'Bus',car:'Car',excavator:'Excavator','dump-truck':'Dump truck',ball:'Ball',red:'Red',blue:'Blue',yellow:'Yellow',carrot:'Carrot'}
const phrases={
board:"Get in the car!",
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
const icons={
 sound:'M3 10H8L15 4V28L8 22H3Z M20 10Q26 16 20 22 M24 5Q34 16 24 27',
 silent:'M3 10H8L15 4V28L8 22H3Z M21 12L29 20 M21 20L29 12',
 home:'M2 15L16 3L30 15H26V28H19V19H13V28H6V15Z',
 replay:'M7 8A12 12 0 1 1 5 22 M6 2V11H15',
 next:'M3 16H28M17 5L28 16L17 27',
 paw:'M7 24Q6 19 16 13Q26 19 25 24Q25 29 16 26Q7 29 7 24M4 12a2 3 0 1 0 1 0M11 5a2 3 0 1 0 1 0M20 5a2 3 0 1 0 1 0M27 12a2 3 0 1 0 1 0'
}
function icon(k){return `<svg class="icon" viewBox="0 0 32 32"><path fill="${['next','replay','sound','silent'].includes(k)?'none':'currentColor'}" style="stroke-width:${k==='replay'||k==='next'?4:2}" d="${icons[k]}"/></svg>`}
const audio=new Audio(),fx=new Audio(),images=new Map(),clips=new Map()
let pet='cat',mute=false,mode='',bag=[],step=0,busy=false,timers=[],generation=0
try{pet=pets.find(p=>p===localStorage.gardenPet)||pet;mute=localStorage.gardenMute==='1'}catch{}
const base=()=>pets.indexOf(pet)*3
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function warm(...ids){
 for(const id of ids){
  if(typeof id==='number'){
   if(!images.has(id)){const img=new Image();img.src='art/'+id+'.webp';images.set(id,img)}
  }else if(!clips.has(id)){
   const a=new Audio(file(id));a.preload='auto';clips.set(id,a)
   if(clips.size>10)clips.delete(clips.keys().next().value)
  }
 }
}
const file=k=>k==='praise'?'../audio/praise-warm.mp3':phrases[k]?'voice/'+k+'.mp3':'../audio/clips/'+k+'.mp3'
function silence(){audio.pause();fx.pause();window.speechSynthesis?.cancel()}
function speak(k,effect=false){
 if(mute||document.hidden)return
 const a=effect?fx:audio
 if(!effect){generation++;window.speechSynthesis?.cancel()}
 if(phrases[k]&&window.speechSynthesis){
  const v=speechSynthesis.getVoices().find(v=>v.localService&&/^en[-_]US/i.test(v.lang)&&/samantha|ava|jenny|zira|susan/i.test(v.name))
  if(v){
   audio.pause()
   const u=new SpeechSynthesisUtterance(phrases[k]);u.lang=v.lang;u.rate=.86;u.voice=v
   let pending=true
   u.onstart=()=>pending=false
   const fallback=()=>{
    if(!pending||mute||document.hidden||current!==generation)return
    pending=false;speechSynthesis.cancel();audio.src=file(k);audio.play().catch(()=>{})
   }
   const current=++generation
   later(fallback,500);speechSynthesis.speak(u);return
  }
 }
 a.pause();a.src=effect?'../audio/nature/'+k+'.mp3':file(k);a.volume=effect?.34:1
 a.play().catch(()=>{})
}
function say(k){
 $('#word').innerHTML=icon('sound')+(labels[k]||phrases[k])
 $('#word').onclick=()=>speak(k)
 speak(k)
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function motion(el,frames,ms,extra={}){
 return (typeof el==='string'?$(el):el).animate(frames.map(f=>typeof f==='string'?{transform:f}:f),
 {duration:reduced.matches?1:ms,easing:'ease-in-out',fill:'forwards',...extra})
}
function page(m){
 generation++;timers.forEach(clearTimeout);timers=[];silence()
 mode=m;step=0;busy=false
 book.className=m
 book.style.backgroundImage='url('+(m==='home'?'home':m==='play'?'lawn':'road')+'.webp)'
 book.innerHTML=`<header>${m==='home'?'<span></span>':'<button class="round" id="back" aria-label="换伙伴">'+icon('home')+'</button>'}<button class="round" id="volume" aria-label="声音">${icon(mute?'silent':'sound')}</button></header>`
 $('#volume').onclick=function(){
  generation++;mute=!mute;this.innerHTML=icon(mute?'silent':'sound')
  if(mute)silence();else $('#word')?.click()
  try{localStorage.gardenMute=+mute}catch{}
 }
 if($('#back'))$('#back').onclick=home
}
function home(){
 page('home')
 pets.forEach((p,i)=>{
  const b=document.createElement('button')
  b.className='spot';b.ariaLabel=names[i]
  b.style.cssText=['left:24%;width:54%;top:7%;height:34%','left:0;width:50%;top:41%;height:39%','right:0;width:50%;top:41%;height:39%'][i]
  b.onclick=()=>{pet=p;try{localStorage.gardenPet=p}catch{};enter('play')}
  book.append(b)
 })
 book.insertAdjacentHTML('beforeend','<footer><button id="start" class="gold">'+icon('paw')+'去找'+names[pets.indexOf(pet)]+'</button></footer>')
 $('#start').onclick=()=>enter('play')
 later(()=>{warm(base(),pet);new Image().src='lawn.webp'},450)
}
function put(id,n,x,y,w,cls=''){
 const e=document.createElement(n===null?'div':'img')
 e.id=id;e.className='piece '+cls
 e.style.cssText=`left:${x}%;top:${y}%;width:${w}%`
 if(n!==null)e.src='art/'+n+'.webp'
 $('#scene').append(e);return e
}
function pose(id,n){$(id).src='art/'+n+'.webp'}
function button(label,x,y,w,h,action,cue=false){
 const el=document.createElement('button')
 el.className='hot'+(cue?' cue':'');el.ariaLabel=label
 el.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`
 el.onclick=()=>{if(!busy)action()}
 $('#scene').append(el)
 return el
}
function prize(){
 speak('praise')
 book.insertAdjacentHTML('beforeend','<div id="reward">👍 登登，你真棒！</div>')
 later(()=>$('#reward')?.remove(),1900)
}
const scenes={
 bus:[9,'坐公交','bus','open ride close go stop'],
 dig:[15,'挖土装车','excavator','dig up load go dump'],
 drive:[12,'送小狗回家','car','ride go stop home'],
 wash:[11,'大象洗车','car','wash clean'],
 food:[17,'送胡萝卜','carrot','pick load go give eat']
}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function next(){
 if(!bag.length){
  bag=shuffle(['play',...Object.keys(scenes)])
  if(bag[0]===mode)bag.push(bag.shift())
 }
 enter(bag.shift(),true)
}
function enter(m,continuing=false){
 if(!continuing)bag=shuffle(['play',...Object.keys(scenes)].filter(id=>id!==m))
 page(m)
 book.insertAdjacentHTML('beforeend',`<button id="word"></button><div id="scene"></div>
 <footer><button id="again" class="round" aria-label="重玩">${icon('replay')}</button><button id="pal" class="round" aria-label="伙伴小院"><img src="art/${base()}.webp"></button><button class="gold" id="next">换一个 ${icon('next')}</button></footer>`)
 $('#again').onclick=()=>enter(m,true)
 $('#pal').onclick=()=>enter('play')
 $('#next').onclick=next
 if(m==='play')play()
 else story(m)
}
function play(){
 say(pet)
 const n=base()
 const pal=put('friend',n,10,14,54)
 const disc=n===3
 const item=put('item',n===0?16:disc?null:17,65,disc?70:62,27,disc?'':'')
 if(disc)item.id='disc'
 later(()=>warm(n+1,n+2),180)
 book.insertAdjacentHTML('beforeend','<nav>'+Object.entries(scenes).map(([id,[pic,title]])=>`<button data-route="${id}" aria-label="${title}"><img src="art/${pic}.webp"></button>`).join('')+'</nav>')
 book.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>enter(b.dataset.route))
 later(()=>{new Image().src='road.webp'},650)
 const react=()=>{
  say(pet);speak(['cat','dog','crunch'][n/3],true)
  motion(pal,['none','translateY(-7%)','none'],450)
 }
 button(names[n/3],3,12,55,68,react)
 const use=button(['滚球','抛飞盘','喂兔子'][n/3],56,49,44,48,()=>{
  busy=true;use.classList.remove('cue')
  say([step%2?'roll':'ball',step%2?'catch':'fly',step%2?'eat':'carrot'][n/3])
  pose('#friend',n+1)
  pal.style.top=n===0?'33%':'29%'
  pal.style.width='60%'
  if(!n){
   motion(item,['none','translateX(-56%) rotate(-90deg)','translateX(15%) rotate(50deg)','none'],1450)
   later(()=>{pose('#friend',2);speak('cat',true)},490)
  }else{
   motion(item,['none',disc?'translate(-25%,-420%)':'translate(-95%,-50%)'],650)
   motion(pal,['none','translate(15%,-17%)','none'],980)
   later(()=>{item.hidden=true;pose('#friend',n+2);if(!disc){pal.style.width='48%';speak('crunch',true)}},630)
  }
  later(()=>{
   item.getAnimations().forEach(a=>a.cancel());item.hidden=false
   pose('#friend',n);pal.style.top='14%';pal.style.width='54%'
   busy=false;step++
   if(step%3===0)prize()
   else if(n===0&&step%3===2)say('find')
  },1850)
 },true)
 let origin
 use.onpointerdown=e=>{origin=e.clientX;use.setPointerCapture(e.pointerId)}
 use.onpointerup=e=>{if(Math.abs(e.clientX-origin)>24)use.click()}
}
const hints={open:'开车门',ride:'让伙伴上车',close:'关上车门',go:'点车出发',stop:'停车',home:'小狗到家了',wash:'点大象喷水',clean:'摸摸小汽车',pick:'拔胡萝卜',give:'送给兔子',eat:'喂小兔',load:'装进车斗',dump:'倒出沙子',dig:'挖沙子',up:'抬起铲斗'}
function excavator(){
 put('pile',null,58,64,41,'sand')
 put('cab',15,1,39,43)
 $('#scene').insertAdjacentHTML('beforeend',`<svg id="arm" viewBox="0 0 400 400">
 <defs><linearGradient id="steel"><stop stop-color="#242c30"/><stop offset=".55" stop-color="#7c858a"/><stop offset="1" stop-color="#343739"/></linearGradient><linearGradient id="gold"><stop stop-color="#ffbd13"/><stop offset=".5" stop-color="#ffe875"/><stop offset="1" stop-color="#ec8607"/></linearGradient></defs>
 <g transform="translate(142 248)"><g id="boom">
 <path d="M0 0L57 -126L131 -158" fill="none" stroke="#944609" stroke-width="31" stroke-linejoin="round"/>
 <path d="M0 0L57 -126L131 -158" fill="none" stroke="url(#gold)" stroke-width="25" stroke-linejoin="round"/>
 <path d="M-9 -2L40 -132" stroke="#514f47" stroke-width="10"/><path d="M-9 -2L40 -132" stroke="#dadbcb" stroke-width="4"/>
 <circle r="13" fill="url(#steel)"/>
 <g transform="translate(131 -158)"><g id="stick">
 <path d="M-12 0L-14 -25L8 -27L57 107L38 117Z" fill="url(#gold)" stroke="#ad630e" stroke-width="4"/>
 <circle r="11" fill="url(#steel)"/>
 <g transform="translate(47 112)"><g id="bucket">
 <ellipse id="scoop" cx="-23" cy="18" rx="30" ry="19" fill="#e39729" opacity="0"/>
 <path d="M0 0L20 5Q24 77 -65 44L-77 33L-47 38Z" fill="url(#steel)" stroke="#333436" stroke-width="4"/>
 <circle r="9" fill="#333436"/></g></g></g></g></g></g></svg>`)
}
function story(m){
 const [,,intro,script]=scenes[m],seq=script.split(' ')
 say(intro)
 const bus=m==='bus',drive=m==='drive',food=m==='food',dig=m==='dig'
 const scene=$('#scene')
 book.insertAdjacentHTML('afterbegin','<div id="view"><i></i><i></i><i></i></div>')
 let road
 scene.onclick=e=>{
  if(busy||e.target!==scene)return
  const x=e.clientX,y=e.clientY
  for(const id of ['#root','#guest','#vehicle','#cab']){
   const obj=$(id)
   if(!obj)continue
   const box=obj.getBoundingClientRect()
   if(x<box.left||x>box.right||y<box.top||y>box.bottom)continue
   if(id==='#guest'){
    if(m==='wash')speak('trumpet',true)
    else say(food?'rabbit':drive?'dog':pet)
   }else if(id==='#root')say('carrot')
   else speak('car_horn',true)
   break
  }
 }
 if(bus){
  put('vehicle',9,3,9,94)
  put('guest',base(),20,61,30)
  warm(10)
 }else if(dig){
  excavator();warm(13,14)
 }else if(food){
  put('vehicle',13,5,10,87)
  put('guest',6,58,52,35)
  put('root',17,10,63,30);warm(8)
 }else if(drive){
  put('vehicle',12,22,26,74)
  put('guest',3,2,47,32)
  ;['red','blue','yellow'].forEach((k,i)=>{
   const b=document.createElement('button')
   b.className='color';b.ariaLabel=k
   b.style.left=21+i*22+'%';b.style.background=['#ef413a','#249cf3','#ffcd1d'][i]
   b.onclick=()=>{
    if(busy)return
    scene.querySelectorAll('.color').forEach(a=>a.setAttribute('aria-pressed',a===b))
    $('#vehicle').style.filter='hue-rotate('+[0,220,46][i]+'deg)'
    say(k)
   }
   scene.append(b)
  })
 }else{
  put('guest',11,2,0,54)
  put('vehicle',12,25,55,73)
  const mud=put('mud',null,33,72,55,'')
  mud.style.background='none'
  for(let i=0;i<24;i++){
   const r=3+Math.abs(Math.sin(i*87))*16
   mud.insertAdjacentHTML('beforeend',`<i style="position:absolute;left:${i*3.6}%;top:${Math.sin(i*46)*40}%;width:${r}%;aspect-ratio:1;border-radius:58% 40% 52% 48%;background:#744225df"></i>`)
  }
 }
 const boxes={
  open:[53,15,28,45],close:[53,15,28,45],ride:[0,43,50,56],
  go:bus?[2,8,96,59]:drive?[19,25,80,49]:food?[2,8,95,50]:[5,25,90,58],
  home:[24,18,49,53],wash:[0,0,60,56],clean:[22,50,78,49],
  dig:[49,39,51,53],up:[35,10,64,74],load:food?[0,5,73,55]:[5,12,92,70],
  dump:[4,19,70,63],pick:[0,53,49,46],give:[50,47,50,53],eat:[35,50,65,50]
 }
 let turn=0
 function target(){
  busy=false
  if(turn===seq.length){
   prize()
   button('再玩一次',0,6,100,94,()=>enter(m));return
  }
  const k=seq[turn]
  warm(k==='ride'&&drive?'board':k)
  const b=button(hints[k],...(boxes[k]||[40,84,20,18]),()=>{
   busy=true;b.remove();$('#hint')?.remove()
   say(k==='ride'&&drive?'board':k);turn++
   const duration=perform(k)
   later(target,Math.max(1200,duration||0))
  },k!=='stop')
  if(k==='stop')b.id='stop'
  later(()=>{
   if(!b.isConnected)return
   book.insertAdjacentHTML('beforeend','<div id="hint">'+hints[k]+'</div>')
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('zh'))
   if(voice&&!mute&&!document.hidden){
    const u=new SpeechSynthesisUtterance(hints[k]);u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u)
   }
  },4000)
 }
 function perform(k){
  const guest=$('#guest')
  switch(k){
   case 'open':case 'close':
    pose('#vehicle',k==='open'?10:9)
    speak('door_wood_knock',true);break
   case 'ride':
    scene.querySelectorAll('.color').forEach(b=>b.hidden=true)
    motion(guest,[{left:guest.style.left,top:guest.style.top,width:'32%'},{left:bus?'47%':'18%',top:bus?'37%':'19%',width:'24%'},{left:bus?'60%':'37%',top:bus?'32%':'30%',width:'15%'},{left:bus?'46%':'39%',top:bus?'20%':'30%',width:'12%'}],1120)
    break
   case 'go':{
    speak('engine',true)
    const parts=[$('#vehicle'),food?null:guest,$('#root'),$('#cargo')].filter(Boolean)
    const loop=bus||drive
    if(!reduced.matches){
     road=motion('#view',['none','translateX(-66.66667%)'],loop?4200:2350,{iterations:loop?Infinity:1,easing:loop?'linear':'ease-in-out'})
     if(food)motion(guest,['none','translateX(-134cqw)','translateX(-134cqw)','translateX(66cqw)','none'].map((transform,i)=>({transform,offset:[0,.39,.49,.491,1][i]})),2350)
     scene.insertAdjacentHTML('beforeend','<div id="dust"></div>')
     for(let i=0;i<6;i++)$('#dust').insertAdjacentHTML('beforeend','<i style="animation-delay:'+i*.12+'s;left:'+(drive?32:12)+'%;top:'+(drive?68:bus?62:food?56:85)+'%"></i>')
    }
    for(const el of parts)motion(el,[{translate:'0 0'},{translate:'0 -0.45cqw'},{translate:'0 0'}],390,{iterations:loop?Infinity:6,fill:'none'})
    if(!loop)later(()=>$('#dust')?.remove(),2320)
    return loop?1210:2400
   }
   case 'stop':
    road?.pause();$('#dust')?.remove()
    scene.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===Infinity).forEach(a=>a.cancel())
    speak('car_horn',true)
    if(bus)later(()=>{pose('#vehicle',10);motion(guest,[{left:'46%',top:'20%',width:'12%'},{left:'61%',top:'34%',width:'17%'},{left:'45%',top:'56%',width:'32%'}],900)},380)
    return 1510
   case 'home':
    motion(guest,[{left:'39%',top:'30%',width:'12%'},{left:'19%',top:'19%',width:'21%'},{left:'2%',top:'47%',width:'32%'}],1020)
    speak('dog',true);break
   case 'dig':
    motion('#boom',['rotate(0deg)','rotate(20deg)'],780)
    motion('#bucket',['rotate(0deg)','rotate(-24deg)','rotate(28deg)'],1110)
    motion('#scoop',[{opacity:0},{opacity:1}],360,{delay:700})
    motion('#pile',['none','translateY(24%) scale(.63)'],580,{delay:570});break
   case 'up':
    motion('#boom',['rotate(20deg)','rotate(-13deg)'],1040)
    motion('#stick',['rotate(0deg)','rotate(8deg)'],940);break
   case 'load':
    if(food){motion('#root',['none','translate(36%,-213%) rotate(-40deg)','translate(42%,-195%) scale(.66)'],1080);break}
    motion('#pile',[{opacity:1},{opacity:0}],340)
    for(const id of ['#cab','#arm'])motion(id,['none','translateX(-45cqw)'],900)
    motion(put('vehicle',13,9,42,82),['translateX(96cqw)','none'],910)
    motion('#bucket',['rotate(28deg)','rotate(-58deg)'],560,{delay:890})
    motion('#scoop',[{opacity:1},{opacity:0}],230,{delay:1080})
    motion(put('cargo',null,11,36,46,'sand'),['translate(24%,-93%) scale(.1)','none'],510,{delay:1080,fill:'both'})
    motion('#arm',['translateX(-45cqw)','translateX(-105cqw)'],750,{delay:1500})
    return 2310
   case 'dump':
    $('#cargo').remove()
    $('#vehicle').style.top='31%';pose('#vehicle',14)
    speak('engine',true);break
   case 'wash':
    speak('water_drops',true)
    for(let j=0;j<52;j++){
     const d=put('',null,50,4,1+j%3)
     d.style.cssText+=';height:3%;border-radius:100%;background:#9deaff;border:1px solid white'
     motion(d,[{left:'50%',top:'4%'},{left:'64%',top:'-3%'},{left:34+j%18*3+'%',top:'80%'}],720,{delay:j*19,fill:'both'}).onfinish=()=>d.remove()
    }
    motion('#mud',[{opacity:1},{opacity:0}],850,{delay:760});return 1700
   case 'clean':speak('car_horn',true);motion('#vehicle',['none','translateY(-4%)','none'],400);break
   case 'pick':motion('#root',['none','translateY(-60%) rotate(-25deg)'],710);break
   case 'give':motion('#root',['translate(42%,-195%) scale(.66)','translate(103%,-181%)','translate(137%,13%) rotate(170deg) scale(.75)'],1100);break
   case 'eat':$('#root').remove();pose('#guest',8);speak('crunch',true);break
  }
 }
 target()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
home()
