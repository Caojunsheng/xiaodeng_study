import {extra,illustrate,perform} from "./stories.js?v=2";
// 首页不请求游戏模块或游戏样式。学习进度、点读和答对反馈由主页面统一管理。
let musicTimer, note=0, musicContext;
// 已打开的旧首页可能在发布后才首次进入乐园，沿用它的停止音效接口。
const legacyFx=typeof playClip==='undefined'?new Audio():null;
export function silence(){legacyFx?.pause();document.querySelector('.storyStage')?.sound?.stop()}
export function leave(){
  clearInterval(musicTimer);
}
function music(){
  if(!data.music||!data.auto||document.hidden||!window.AudioContext)return;
  musicContext??=new AudioContext();
  musicContext.resume().catch(()=>{});
  musicTimer=setInterval(()=>{
    if(!data.auto||document.hidden||!player.paused||playing||utterance)return;
    const ctx=musicContext,t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.frequency.value=[392,494,587,659,587,494,440,330][note++%8];
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(.025,t+.06);
    gain.gain.linearRampToValueAtTime(0,t+.8);
    osc.connect(gain).connect(ctx.destination);
    osc.start();osc.stop(t+.81);
  },930);
}
function sound(name,manual=false){
  if(!manual&&(data.quiet||!data.auto))return;
  stopSound();
  const url='audio/nature/'+name+'.mp3';
  const failed=()=>tell('暂时听不到，点一下再试试');
  if(legacyFx){
    legacyFx.volume=.78;
    legacyFx.src=url;
    legacyFx.play().catch(e=>{if(e.name!=='AbortError')failed()});
    return;
  }
  playClip(url,1,audioGeneration,()=>{},failed,.78);
}
const calls={cat:'cat',dog:'dog',sheep:'sheep',cow:'cow',chicken:'rooster',pig:'pig',frog:'frog'};
// 拟音仅用于场景，不放进真声辨识题。
const effects={...calls,chicken:'hen',duck:'quack',elephant:'trumpet',monkey:'chatter',rabbit:'crunch',panda:'crunch',lion:'roar',tiger:'roar',car:'car_horn',bus:'engine',truck:'engine',airplane:'airplane',helicopter:'helicopter',
  motorcycle:'engine',train:'train','high-speed-train':'train',clock:'clock_tick',door:'door_wood_knock',
  shower:'water_drops',ocean:'sea_waves',rain:'rain',lightning:'thunderstorm',tree:'chirping_birds',
  clap:'clapping',laugh:'laughing',drink:'drinking_sipping',water:'pouring_water',
  'brush-your-teeth':'brushing_teeth','wash-your-hands':'water_drops'};
const meals={carrot:'🐰',banana:'🐵',apple:'🐴',fish:'🐱',corn:'🐔',bread:'🐻'};
const games={
  sound:['👂','听声猜动物','谁在叫呀？'],
  hide:['🌳','森林捉迷藏','点开树丛找朋友'],
  feed:['🥕','喂小动物','把食物送给它'],
  bubble:['🫧','魔法泡泡','听英语，戳泡泡'],
  road:['🏡','送朋友回家','点亮三枚脚印'],
  garden:['🐱','小橘的花园','动动小爪子'],
  ocean:['🐳','海底世界','跟着小鱼游'],
  book:['⭐','我的贴纸书','重温认识的朋友']
};
const ids=list=>list.map(k=>all.get(k));
const play=(key,label,cls='secondary',id='')=>`<button class="${cls}" data-play="${key}" data-id="${id}">${label}</button>`;
const back=(label='游戏乐园')=>`<div class="park-bar"><button class="return" data-to="home">${icon('back')}乐园</button><b>${label}</b>${play('park','游戏','return')}</div>`;
function menuPage(){
  render(`<section class="park-wrap">${back()}<div class="park-head"><h1>登登，今天玩什么？</h1><p>选一个喜欢的小游戏吧</p></div>
  <div class="game-list">${Object.entries(games).map(([k,[symbol,name,hint]])=>
    play(k,`<span>${symbol}</span><b>${name}<small>${hint}</small></b>`,'game-link')).join('')}</div>
  <h2>主题探索</h2><div class="themes">${topics.map((g,n)=>play('scene',g.name,'secondary',shuffle(g.items)[0].id)).join('')}</div></section>`,'park');
  // 在菜单停留时准备实际要玩的首题，离开菜单即取消。
  plans=new Map();
  if(!navigator.connection?.saveData&&data.auto&&context){
    const list=$('.game-list');
    const modes=['feed','sound','hide','bubble','road'];
    function prepare(){
      if(!list.isConnected||document.hidden||!modes.length)return;
      const mode=modes.shift(),round=planGame(mode),item=round.questions[0];
      plans.set(mode,round);
      if(mode==='sound'||!selectedVoice('en')){
        const url=mode==='sound'?'audio/nature/'+calls[item.id]+'.mp3':clipURL(item,mode!=='feed');
        audioBuffer(url,'low').catch(()=>{});
      }
      setTimeout(prepare,400);
    }
    setTimeout(prepare,100);
  }
}
function album(){
  const owned=data.stars.map(id=>all.get(id)).filter(i=>!i.car);
  const sections=topics.map(group=>{
    const list=group.items.filter(i=>owned.includes(i));
    return `<section class="collection"><h2>${group.name}<small>${list.length} / ${group.items.length}</small></h2>
      <div class="stickers">${group.items.map(i=>list.includes(i)?
        play('scene',svg(i.id,'',false,true)+i.zh,'earned',i.id):'<span aria-label="等待收集">☆</span>').join('')}</div></section>`;
  }).join('');
  render(`<section class="park-wrap">${back('我的贴纸书')}
    <div class="park-head"><h1>收集了 ${owned.length} / ${bank(false).length} 张贴纸</h1>
    <p>找对就能收藏，点亮后可以再玩一次</p>
    <div class="actions">${play('park','去收集','primary')}</div></div>${sections}</section>`,'park');
}

// 游戏只奖励贴纸，避免把猜声音和翻草丛记作英语听力成绩。
let three=false;
function planGame(mode,first){
  const pool=mode==='hide'?ids(['rabbit','cat','dog']):mode==='sound'?ids(Object.keys(calls)):mode==='feed'?ids(Object.keys(meals)):
    mode==='bubble'?shuffle([topics[1],topics[2],topics[5]])[0].items:topics[0].items;
  const fresh=shuffle(pool.filter(i=>i!==first)).sort((a,b)=>
    Number(data.stars.includes(a.id))-Number(data.stars.includes(b.id)));
  const questions=fresh.slice(0,first?2:3);
  if(first)questions.unshift(first);
  const choices=questions.map(i=>{
    const peers=['feed','hide'].includes(mode)?pool:i.group.items;
    const others=shuffle(peers.filter(j=>j!==i)).slice(0,mode==='road'||(mode==='hide'&&!three)?1:2);
    return shuffle([i,...others]);
  });
  return {car:false,list:questions,questions,index:0,wins:0,game:{mode,choices,question,ask,retry,win}};
}
let plans;
function beginGame(mode,first){
  carMode=false;
  session=(!first&&plans?.get(mode))||planGame(mode,first);
  plans=null;
  quiz();
}
function question(s,i){
  const mode=s.game.mode,hide=mode==='hide',food=mode==='feed',bubbles=mode==='bubble';
  const options=s.game.choices[s.index];
  const prompt=mode==='sound'?'谁在叫呀？':food?'请喂我 · '+i.en:promptFor(i);
  const hints={hide:'看看耳朵和尾巴',feed:'点一点食物，送到嘴边',sound:'听叫声，找出小动物',road:'帮小伙伴沿着脚印走回家',bubble:'戳一下听到的泡泡'};
  render(`<section class="lesson game ${mode} ${hide&&three?'trio':''}">${back(games[mode][1])}
    <div class="quiz"><h1>${prompt}</h1>
    <button data-action="question" class="listen">${icon('sound')}再听一次</button>
    ${food?`<div class="hungry">${meals[i.id]}</div>`:''}
    <div class="choices">${options.map((j,k)=>`<button data-choice="${j.id}" aria-label="${hide?'草丛 '+(k+1):j.zh}">${svg(j.id)}${hide?'<span class="bush '+j.id+'"><i></i></span>':''}</button>`).join('')}</div>
    ${bubbles?'<div class="basket">🧺</div>':''}
    ${trail(s)}<div id="feedback" role="status">${hints[mode]}</div>
    <button class="primary" id="advance" data-action="advance" hidden>${s.index===2?'完成挑战':'下一题'}${icon('right')}</button>
    </div></section>`,'quiz');
  if(hide){
    const target=root.querySelector('[data-choice="'+i.id+'"]');
    const hint=cls=>{if(target.isConnected&&!s.done&&!document.hidden)target.classList.add(cls)};
    setTimeout(()=>hint('peek'),4000);
    setTimeout(()=>{hint('more');if(target.isConnected&&!s.done&&!document.hidden&&!playing&&!utterance&&player.paused)pronounce(i)},8000);
  }
  ask(false);
  const next=s.questions[s.index+1];
  if(next&&!legacyFx)warmNext(s.game.choices[s.index+1],next,!food,mode==='sound'?'audio/nature/'+calls[next.id]+'.mp3':'');
  if(data.auto)preparePraise();
}
function ask(explicit){
  const s=session,i=s.questions[s.index];
  if(s.game.mode==='sound'){if(explicit||data.auto)sound(calls[i.id],true)}
  else pronounce(i,s.game.mode!=='feed',explicit);
}
function reveal(btn){
  btn.classList.add('reveal');
  btn.setAttribute('aria-label',all.get(btn.dataset.choice).zh);
}
function retry(btn){
  reveal(btn);
  btn.disabled=true;
  btn.classList.add('tried');
  if(session.game.mode==='hide')root.querySelector('[data-choice="'+session.questions[session.index].id+'"]')?.classList.add('peek');
  $('#feedback').textContent='再试试看，还有小伙伴呢！';
  ask(false);
}
function win(btn,i){
  reveal(btn);
  const hungry=$('.hungry'),basket=$('.basket');
  if(hungry||basket){
    const dest=hungry||basket;
    const from=btn.getBoundingClientRect(),to=dest.getBoundingClientRect();
    const copy=document.createElement('span');
    copy.className='delivery';
    copy.innerHTML=svg(i.id);
    copy.style.left=from.left+from.width/2-28+'px';
    copy.style.top=from.top+from.height/2-28+'px';
    copy.style.setProperty('--dx',to.left+to.width/2-from.left-from.width/2+'px');
    copy.style.setProperty('--dy',to.top+to.height/2-from.top-from.height/2+'px');
    dest.append(copy);
    dest.classList.add('yum');
  }
}
function aquarium(){
  const list=shuffle(topics[9].items).slice(0,6);
  render(`<section class="park-wrap">${back('海底世界')}<div class="sea">
    ${list.map(i=>play('swim',svg(i.id),'swimmer',i.id)).join('')}
    </div><h1 id="sea-name">点点海里的朋友</h1><div class="actions">${play('ocean','换一群','primary')}<button class="secondary" data-group="9">去学习</button></div></section>`,'park');
  root.querySelectorAll('.swimmer').forEach((btn,k)=>btn.setAttribute('aria-label',list[k].zh));
  music();
}

function carArt(){
  return `<svg viewBox="0 0 320 210" class="roadster" aria-hidden="true">
    <ellipse cx="156" cy="184" rx="133" ry="10" fill="#31546435"/>
    <path d="M22 150V113Q22 93 63 90L96 48Q110 33 189 38Q213 38 246 95Q298 96 298 132V156Q290 170 33 165Z" fill="var(--paint)" stroke="#78333130" stroke-width="4"/>
    <path d="M81 90L111 52H144V90ZM157 52H191Q207 55 226 90H157Z" fill="#d9f5ff" stroke="#354859" stroke-width="6"/>
    <path d="M24 120h20m120-14h14" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    ${[82,239].map(x=>`<g class="wheel"><circle cx="${x}" cy="157" r="31" fill="#303842"/><circle cx="${x}" cy="157" r="18" fill="#d4dfe6"/><path d="M${x} 142v30m-15-15h30" stroke="#859bad" stroke-width="6"/></g>`).join('')}
    <ellipse class="headlight" cx="283" cy="119" rx="12" ry="8" fill="#fffad8"/>
  </svg>`;
}
const tasks=['找一找','摘水果','动一动','出发','做点心','涂颜色','变天气','跟我做','收进篮子','游一游'];
const props=['🍃','🧺','✨','🚦','🍽️','🎨','☁️','👏','🧥','🫧'];
function art(i){
  const {id,index:n}=i;
  if(phrases[id])return picture(id);
  if(n===5)return carArt();
  if(n===7&&actions.has(id)){
    const face={smile:'😊',laugh:'😄',cry:'😢',sleep:'😴',drink:'🥤',eat:'😋','brush-your-teeth':'🪥','wash-your-hands':'🧼'};
    return `<div class="dancer"><span>${face[id]||'😊'}</span><i></i><i></i><i></i><i></i></div>`;
  }
  return svg(id,'object');
}
function scene(i,fromLesson=false,swapped=false,keepWord=false){
  const {id,index:n,group}=i, soundKey=effects[id];
  const paint=swatches[id]||'#e45e44';
  const task=({lamp:'开关灯',door:'敲敲门',clock:'听滴答',umbrella:'撑雨伞',rain:'下雨啦',snow:'下雪啦',lightning:'听雷声'}[id]||tasks[n]);
  const next=fromLesson?null:upcoming(i,swapped||!$('.main-toy'));
  const choice=play('animate',props[n]+' '+task,'chip')+(soundKey?play('listen',icon('sound')+'听声音','chip'):'');
  render(`<section class="lesson playground">${back(group.name)}
    <div class="stage ${'zone'+n}" data-subject="${id}" style="--paint:${paint}">
      <div class="hills" aria-hidden="true"></div>
      ${play('sun','☀️','sunny')}${play('fly',n===9?'🫧':'🦋','flutter')}
      ${play('animate',art(i),'main-toy')}
      <span class="spray" aria-hidden="true">${n===6?'🌈':n===1?'🧺':n===4?'🍽️':n===8?'🧺':'✨'}</span>
      <span class="grass">🌼</span>
    </div>
    <button class="caption" data-say="${id}">${svg(id)}<span>${titleOf(i)}<small>${i.zh+' · 听单词'}</small></span>${icon('sound')}</button>
    ${phrases[id]?'<button class="phrase">点一点，听一句英语</button>':'<div class="themes">'+choice+'</div>'}
    ${[1,5,6,8].includes(n)?`<div class="picker">${group.items.map(k=>play('swap',svg(k.id,'',false,true,true),'pick',k.id)).join('')}</div>`:''}
    <div class="actions">${fromLesson?play('resume','回到卡片'):play('scene','换一个','secondary',next.id)}
    ${`<button class="primary" data-group="${n}">去学习</button>`}</div>
  </section>`,'park',keepWord);
  if(phrases[id])bindScene(i);
  if(!keepWord)pronounce(i);
  $('.main-toy').setAttribute('aria-label',phrases[id]?.[1]||task);
  root.querySelectorAll('.pick').forEach((btn,k)=>{
    btn.setAttribute('aria-label',group.items[k].zh);
    if(btn.dataset.id===id){
      btn.setAttribute('aria-pressed','true');
      btn.parentNode.scrollLeft=btn.offsetLeft-btn.parentNode.clientWidth/2+25;
    }
  });
  if(!fromLesson||swapped)touchWord(i);
  if(phrases[id]&&!fromLesson){
    const nextButton=$('.playground .actions [data-play=scene]');
    nextButton.className='primary';
    $('.playground .actions [data-group]').remove();
  }
  if(!fromLesson)warmNext([next],next);
  music();
}
function replay(el,cls){
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
function action(key){
  const stage=$('.stage'),i=all.get(stage.dataset.subject);
  switch(key){
    case 'sun':$('.sunny').textContent=$('.sunny').textContent==='☀️'?'🌞':'☀️';break;
    case 'fly':replay($('.flutter'),'away');break;
    case 'listen':sound(effects[i.id],true);replay(stage,'active');break;
    case 'animate':
      if(phrases[i.id]){stage.perform();return}
      stage.classList.toggle('changed');
      replay(stage,'active');
      if(effects[i.id]&&!data.quiet&&data.auto)sound(effects[i.id]);
      else pronounce(i);
      break;
  }
}
export function open(key,id,keepWord=false){
  switch(key){
    case 'call':sound(calls[id],true);return;
    case 'meow':sound('cat',true);replay($('.kitten'),'sing');return;
    case 'park':menuPage();return;
    case 'book':album();return;
    case 'swap':{
      const resume=!!$('[data-play="resume"]');
      scene(all.get(id),resume,true);
      $('.stage').classList.add('active');
      return;
    }
    case 'scene':scene(all.get(id),view==='lesson',false,keepWord);return;
    case 'resume':lesson(true);return;
    case 'ocean':aquarium();return;
    case 'swim':{
      const i=all.get(id);
      $('#sea-name').textContent=description(i);
      touchWord(i);pronounce(i,false,true);
      replay(root.querySelector('[data-id="'+id+'"]'),'splash');
      return;
    }
    case 'more-hide':three=!three;plans=null;beginGame('hide');return;
    case 'sound':case 'hide':case 'feed':case 'bubble':case 'road':beginGame(key,all.get(id));return;
    default:action(key);
  }
}

const phrases={
 "excavator": [
  "The excavator digs.",
  "挖掘机在挖土。"
 ],
 "excavator1": [
  "The arm lifts.",
  "大臂抬起来了。"
 ],
 "excavator2": [
  "The bucket tips.",
  "铲斗翻过来了。"
 ],
 "bus": [
  "The bus stops.",
  "公交车停下了。"
 ],
 "bus1": [
  "The doors open.",
  "车门打开了。"
 ],
 "bus2": [
  "The bus goes.",
  "公交车出发了。"
 ],
 "car": [
  "The car goes.",
  "小汽车出发了。"
 ],
 "car1": [
  "The car stops.",
  "小汽车停下了。"
 ],
 "apple": [
  "The apple falls.",
  "苹果掉下来啦。"
 ],
 "banana": [
  "Peel the banana.",
  "剥香蕉。"
 ],
 "lamp": [
  "The lamp is on.",
  "灯亮了。"
 ],
 "umbrella": [
  "Open the umbrella.",
  "撑开雨伞。"
 ],
 "carrot": [
  "Pull up the carrot.",
  "拔出胡萝卜。"
 ],
 "milk": [
  "Pour the milk.",
  "倒牛奶。"
 ],
 "red": [
  "A red car.",
  "一辆红色的车。"
 ],
 "blue": [
  "A blue car.",
  "一辆蓝色的车。"
 ],
 "rain": [
  "It is raining.",
  "下雨啦。"
 ],
 "flower": [
  "The flower opens.",
  "花开了。"
 ],
 "clap": [
  "Clap your hands.",
  "拍拍手。"
 ],
 "eye": [
  "Blink!",
  "眨眨眼。"
 ],
 "hat": [
  "Put on the hat.",
  "戴帽子。"
 ],
 "boots": [
  "Put on the boots.",
  "穿雨靴。"
 ],
 "crab": [
  "The crab walks sideways.",
  "螃蟹横着走。"
 ],
 "whale": [
  "The whale blows.",
  "鲸鱼喷气啦。"
 ]
};

// Local coordinates keep the excavator pins shared by the two adjoining links.
Object.assign(phrases,extra);
function picture(id){
 const shapes={
 apple:'<path d="M0 37Q121 3 164 51" fill="none" stroke="#75402c" stroke-width="17"/><g class="part"><path d="M160 49C207 19 196 110 160 98C127 112 110 21 160 49" fill="#dd362e"/><path d="M158 49Q125 44 131 26Q157 22 158 49" fill="#55982e"/><ellipse cx="141" cy="63" rx="5" ry="10" fill="#ffb098"/></g><path fill="#c18437" d="M93 138H227L211 192H109Z"/><path stroke="#f9bb52" stroke-width="9" d="M90 139H230M104 158H216M109 178H211"/>',
 banana:'<path d="M98 54Q120 183 230 116" stroke="#fff3bd" stroke-width="33" fill="none"/><path class="part" d="M98 54Q120 183 230 116" stroke="#ffca23" stroke-width="39" fill="none" stroke-linecap="round"/>',
 lamp:'<circle class="light" cx="160" cy="91" r="89" fill="#fff3a2"/><path stroke="#805031" stroke-width="13" d="M160 94V174M118 174H202"/><path fill="#ef8a3a" d="M119 29H201L227 108H93Z"/>',
 umbrella:'<path d="M160 26V163q0 45 32 9" stroke="#67452e" stroke-width="9" fill="none"/><g class="part"><path fill="#ef6447" d="M43 111Q53 -3 160 31Q267 -3 277 111Q250 93 219 111Q160 91 101 111Q71 93 43 111"/><path fill="#ffad42" d="M101 111Q110 45 160 29Q210 45 219 111Q160 91 101 111"/></g>',
 carrot:'<g class="part"><path fill="#4c982d" d="M157 141Q70 51 143 98Q164 12 175 102Q261 40 157 141"/><path fill="#ed7126" d="M125 143Q153 111 193 137Q189 173 154 207Z"/><path stroke="#bf4f23" stroke-width="5" d="M131 151h29m8 21h10"/></g><path fill="#815038" d="M0 162Q161 113 320 161V210H0Z"/>',
 milk:'<path fill="#d8f9ff" stroke="#70bfd8" stroke-width="5" d="M158 90H240L231 188H167Z"/><rect class="part" x="170" y="105" width="58" height="80" fill="white"/><path class="pour" stroke="white" stroke-width="9" fill="none" d="M129 64Q200 43 200 183"/><text class="jug" x="88" y="107">🥛</text>',
 flower:'<path stroke="#228254" stroke-width="10" d="M160 78V191"/><path fill="#409b43" d="M160 166Q93 172 77 115Q130 117 160 166Q184 118 243 116Q214 177 160 166"/><g class="part"><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(0 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(45 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(90 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(135 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(180 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(225 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(270 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><ellipse cx="160" cy="49" rx="18" ry="37" transform="rotate(315 160 82)" fill="#ff879e" stroke="#e55d7c" stroke-width="2"/><circle cx="160" cy="82" r="24" fill="url(#gold)"/></g>',
 eye:'<g class="part"><path fill="white" stroke="#8a523c" stroke-width="6" d="M44 109Q160 -21 276 109Q160 239 44 109"/><circle cx="160" cy="109" r="54" fill="#6d4330"/><circle cx="160" cy="109" r="33"/><circle cx="175" cy="90" r="11" fill="white"/></g>',
 clap:'<text class="part" x="75" y="142">🫱</text><text class="other" x="245" y="142">🫲</text>',
 hat:'<text x="160" y="177">🐻</text><text class="part" x="160" y="61" style="font-size:74px">👒</text>',
 boots:'<path stroke="#586bab" stroke-width="41" d="M109 26V158M211 26V158"/><text class="part" x="109" y="179">👢</text><text class="other" x="211" y="179">👢</text>',
 crab:'<g class="part"><g transform="translate(120 123) scale(-1 1)"><path d="M30 -4L65 -11L77 6M30 6L60 7L69 25M28 15L45 21L49 37M39 -12L65 -43" stroke="#bf4c29" stroke-linecap="round" stroke-width="8" fill="none"/><path d="M61 -33Q37 -42 53 -74L65 -54L78 -78Q98 -36 61 -33" fill="#ff8250"/></g><g transform="translate(120 123) scale(1 1)"><path d="M30 -4L65 -11L77 6M30 6L60 7L69 25M28 15L45 21L49 37M39 -12L65 -43" stroke="#bf4c29" stroke-linecap="round" stroke-width="8" fill="none"/><path d="M61 -33Q37 -42 53 -74L65 -54L78 -78Q98 -36 61 -33" fill="#ff8250"/></g><ellipse cx="120" cy="119" rx="46" ry="33" fill="#ed5c2c"/><path stroke="#913728" d="M102 96V73M138 96V73" stroke-width="9"/><circle cx="102" cy="73" r="8"/><circle cx="138" cy="73" r="8"/></g>',
 whale:'<path d="M41 143Q54 50 165 107Q242 162 265 102Q214 103 226 64Q260 66 268 87Q293 48 313 75Q312 99 278 104Q246 205 85 178Q40 175 41 143" fill="#285d91"/><path fill="#a2d7e8" d="M42 148Q86 169 160 144Q256 206 83 177Q52 171 42 148"/><circle cx="86" cy="126" r="7"/><circle cx="84" cy="124" r="2" fill="white"/><path fill="#407cb0" d="M126 121Q127 174 191 172L170 145"/><path class="spout" d="M113 93Q83 18 53 58M113 93Q131 8 179 56M113 93L112 29" stroke="#f6fdff" stroke-linecap="round" stroke-width="10" fill="none"/>',
 rain:'<text x="160" y="131">🌧️</text>'
 };
 if(swatches[id])return carArt();
 const wheel=x=>`<g class="rim"><circle cx="${x}" cy="160" r="26" fill="#263645"/><circle cx="${x}" cy="160" r="16" fill="#c4ced2"/><path stroke="#596779" stroke-width="6" d="M${x-13} 160h26M${x} 147v26"/></g>`;
 const bus=id==='bus';
 const road=`<g class="lanes" stroke="#fff" stroke-width="4" stroke-dasharray="25 20"><path d="M-400 199H740"/></g><g class="vehicle"><path fill="${bus?'#267aba':'#de422e'}" stroke="#304654" stroke-width="3" d="${bus?'M31 158V49Q31 29 53 29H260Q286 29 286 65V158Z':'M20 156V117Q20 98 68 95L101 57H189L234 96Q300 96 300 133V156Z'}"/><path fill="#bce8f6" d="${bus?'M44 45H270V87H44Z':'M87 94L110 65H184L216 94Z'}"/><path stroke="#28485a" stroke-width="6" d="M148 64V97"/><path d="M45 105H145" stroke="white" opacity=".8" stroke-width="6"/><path stroke="#ffdb75" stroke-width="9" d="M271 119h12"/><rect x="25" y="118" width="13" height="17" rx="5" fill="#ffa68b" class="brake"/>${bus?'<rect x="161" y="44" width="58" height="114" fill="#1c3848"/><g fill="#8ec7d1" stroke="#293e45" stroke-width="4"><rect class="left" x="163" y="46" width="27" height="109"/><rect class="right" x="190" y="46" width="27" height="109"/></g>':''}${wheel(81)+wheel(249)}</g>`;
 const dig=`<path fill="#bc8051" d="M0 173Q256 181 320 157V210H0Z"/>
 <rect x="21" y="147" width="131" height="38" rx="19" fill="#242f37"/><rect x="30" y="156" width="113" height="20" rx="10" fill="#61717a" stroke="#98a0a3" stroke-dasharray="6 4" stroke-width="5"/>
 <g stroke="#704327" stroke-width="3"><path fill="url(#gold)" d="M17 145V104H70V58H114L134 109V145Z"/><path fill="#36596a" d="M78 65H109L121 104H78Z"/><path stroke="#fff" opacity=".4" d="M84 95L101 69M94 95L111 74"/>
 <path d="M28 114h28m-28 8h28m-28 8h28" stroke="#66422d"/>
 <path d="M62 60V34H51" stroke="#3e474a" stroke-width="7" fill="none"/><path d="M73 53h44" stroke="#49413d" stroke-width="7"/><path d="M26 139h81" stroke="#fef2af" stroke-width="4"/>
 <g id="boom"><path stroke="#434544" stroke-width="7" d="M112 115L146 62"/><path stroke="#cfd5d5" stroke-width="4" d="M112 115L146 62"/><path stroke="#c78527" stroke-width="9" d="M112 115L132 85"/><path fill="url(#gold)" d="M117 121L153 40L218 32L218 47L167 58L140 128Z"/><circle cx="129" cy="121" r="6"/>
 <g id="stick"><path fill="url(#gold)" d="M204 25L224 27L258 131L245 134Z"/><path d="M215 55L237 122" stroke="#ffe6a2" stroke-width="4"/><circle cx="215" cy="40" r="5"/>
 <g id="scoop"><path class="earth" d="M210 148Q227 121 248 139L244 163Z" fill="#965022"/><path fill="#525c62" d="M246 124Q282 185 207 168L196 156Q252 164 246 124Z"/><circle cx="251" cy="131" r="6"/></g></g></g></g>
 <path class="pile" d="M175 184Q201 111 250 184" fill="#ac6438"/>
 <path d="M266 154H317L311 189H274Z" fill="#3677a0"/><path stroke="#96c2ce" stroke-width="6" d="M265 154H319"/>
 <path class="load" fill="#95552f" d="M268 151Q291 126 315 151Z"/>`;
 return `<svg viewBox="0 0 320 210" class="story" text-anchor="middle" font-size="94"><defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffdd62"/><stop offset="1" stop-color="#ec8916"/></linearGradient></defs>${extra[id]?illustrate(all.get(id)):id==='excavator'?dig:shapes[id]||road}</svg>`;
}
function bindScene(i){
 const stage=$('.stage'),phrase=$('.phrase'),id=i.id;
 let step=0,current,spoken=-1,ready=0;
 const names=[id,id+'1',id+'2'].filter(k=>phrases[k]);
 const warm=()=>{if(data.auto&&context&&!navigator.connection?.saveData&&!selectedVoice('en'))audioBuffer('audio/actions/'+names[step]+'.mp3','low').catch(()=>{})};
 const say=manual=>{
   if(!current||(!data.auto&&!manual))return;
   pronounce(i,false,manual,null,{...current,started(){spoken=audioGeneration},finish(){spoken=-1;if(stage.isConnected)warm()}});
   spoken=audioGeneration;
 };
 phrase.onclick=()=>say(true);
 stage.classList.add('storyStage');
 stage.perform=()=>{
   const quiet=data.still||matchMedia('(prefers-reduced-motion:reduce)').matches;
   if(performance.now()<ready||spoken===audioGeneration){
     if(!quiet)phrase.animate([{background:'#ffe7ab'}, {background:'#e3f5ea'}],350);
     return;
   }
   const k=names[step],[text,zh]=phrases[k];
   current={text,url:'audio/actions/'+k+'.mp3'};
   phrase.innerHTML='<b lang="en">'+text+'</b><small>'+zh+'</small>';
   step=(step+1)%names.length;
   stage.querySelector('.main-toy').setAttribute('aria-label',phrases[names[step]][1]);
   ready=performance.now()+(quiet?150:1600);
   stage.classList.add('changed','active');
   stage.dataset.phase=k;
   // Cancel previous taps once, keeping simultaneous movement and opacity tracks.
   const touched=new Set();
   const animate=(selector,frames,duration=1400)=>{
     for(const el of stage.querySelectorAll(selector)){
       if(!touched.has(el)){el.getAnimations().forEach(a=>a.cancel());touched.add(el)}
       el.animate(frames.map(v=>typeof v==='string'?{transform:v}:v),{duration:quiet?1:duration,fill:'forwards',easing:'ease-in-out'});
     }
   };
   const rotate=(name,...values)=>animate(name,values.map(v=>'rotate('+v+'deg)'));
   const slide=(name,...values)=>animate(name,values.map(v=>'translateX('+v+'px)'));
   const fade=(name,...values)=>animate(name,values.map(opacity=>({opacity})));
   const rest='translate(0)';
   switch(k){
     case 'excavator':
       rotate('#boom',-14,4,0);rotate('#stick',9,3,9);rotate('#scoop',0,-20,5);
       fade('.earth',0,0,1);fade('.pile',1,1,.25);fade('.load',1,0,0);break;
     case 'excavator1':
       rotate('#boom',0,-23);rotate('#stick',9,12);rotate('#scoop',5,12);break;
     case 'excavator2':
       rotate('#scoop',12,-96,-96,0);rotate('#boom',-23,-23,-23,-14);rotate('#stick',12,12,12,9);
       fade('.earth',1,1,0,0);animate('.load',[{opacity:0},{opacity:0,transform:'translateY(-24px)'},{opacity:1,transform:'translateY(-13px)'},{opacity:1}]);
       fade('.pile',.25,.25,1);break;
     case 'bus':case 'car1':
       slide('.vehicle',-10,0);slide('.lanes',0,-75,-90);rotate('.rim',0,165,198);fade('.brake',.2,1,1);break;
     case 'bus1':slide('.left',0,-26);slide('.right',0,26);break;
     case 'bus2':slide('.left',-26,0,0,0);slide('.right',26,0,0,0);
     case 'car':
       slide('.vehicle',0,0,-10);slide('.lanes',0,0,-50,-180);rotate('.rim',0,0,110,396);fade('.brake',1,.1);break;
     case 'apple':animate('.part',[rest,rest,'translateY(57px)','translateY(44px)','translateY(53px)']);break;
     case 'banana':rotate('.part',0,-38,-76);break;
     case 'lamp':fade('.light',0,.95);break;
     case 'umbrella':animate('.part',['scaleX(.08)','scaleX(1.04)','scaleX(1)']);break;
     case 'carrot':animate('.part',[rest,'translateY(-68px)']);break;
     case 'milk':rotate('.jug',0,55,55,0);fade('.pour',0,1,1,0);animate('.part',['scaleY(0)','scaleY(.1)','scaleY(1)']);break;
     case 'blue':case 'red':fade('.roadster',.45,1);rotate('.wheel',0,36,0);break;
     case 'rain':replay(stage,'changed');break;
     case 'flower':animate('.part',['scale(.18)','scale(1.06)','scale(1)']);break;
     case 'clap':slide('.part',0,51,0,51,0);slide('.other',0,-51,0,-51,0);break;
     case 'eye':animate('.part',[rest,'scaleY(.03)',rest],490);break;
     case 'hat':animate('.part',[rest,'translateY(39px)']);break;
     case 'boots':for(const part of ['.part','.other'])animate(part,['translateY(48px)',rest],part==='.part'?650:1400);break;
     case 'crab':slide('.part',0,22,25,53,56,85);rotate('.part g path:first-child',0,9,0,-9,0);break;
     case 'whale':animate('.spout',[{opacity:0,transform:'translateY(33px)'},{opacity:1},{opacity:0}]);break;
     default:perform(id,{animate,slide,rotate,fade});
   }
   const fx={excavator:'sand',excavator1:'lift',excavator2:'sand',clap:'clapping',milk:'pouring_water',rain:'rain',whale:'water_drops',car:'engine',bus2:'engine','dump-truck':'sand','garbage-truck':'lift','fire-truck':'lift'}[k]||effects[k];
   say(false);
   if(fx&&data.auto&&!data.quiet&&context){
     const gen=audioGeneration;
     audioBuffer('audio/nature/'+fx+'.mp3','low').then(buffer=>{
       if(gen!==audioGeneration||document.hidden||!stage.isConnected)return;
       const node=context.createBufferSource(),gain=context.createGain();
       node.buffer=buffer;node.connect(gain).connect(context.destination);
       gain.gain.value=.12;
       stage.sound=node;
       node.start(context.currentTime+(k==='excavator2'?.42:k==='excavator'?.24:0),0,1.1);
     }).catch(()=>{});
   }
 };
 warm();
}
