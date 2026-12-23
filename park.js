// 首页不请求游戏模块或游戏样式。学习进度、点读和答对反馈由主页面统一管理。
let musicTimer, note=0, musicContext;
// 已打开的旧首页可能在发布后才首次进入乐园，沿用它的停止音效接口。
const legacyFx=typeof playClip==='undefined'?new Audio():null;
export function silence(){legacyFx?.pause()}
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
function planGame(mode,first){
  const pool=mode==='sound'?ids(Object.keys(calls)):mode==='feed'?ids(Object.keys(meals)):
    mode==='bubble'?shuffle([topics[1],topics[2],topics[5]])[0].items:topics[0].items;
  const fresh=shuffle(pool.filter(i=>i!==first)).sort((a,b)=>
    Number(data.stars.includes(a.id))-Number(data.stars.includes(b.id)));
  const questions=fresh.slice(0,first?2:3);
  if(first)questions.unshift(first);
  const choices=questions.map(i=>{
    const peers=mode==='feed'?pool:i.group.items;
    const others=shuffle(peers.filter(j=>j!==i)).slice(0,mode==='road'?1:2);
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
  const hints={hide:'翻开草丛，看看谁躲在后面',feed:'点一点食物，送到嘴边',sound:'听叫声，找出小动物',road:'帮小伙伴沿着脚印走回家',bubble:'戳一下听到的泡泡'};
  render(`<section class="lesson game ${mode}">${back(games[mode][1])}
    <div class="quiz"><h1>${prompt}</h1>
    <button data-action="question" class="listen">${icon('sound')}再听一次</button>
    ${food?`<div class="hungry">${meals[i.id]}</div>`:''}
    <div class="choices">${options.map((j,k)=>`<button data-choice="${j.id}" aria-label="${hide?'草丛 '+(k+1):j.zh}">${svg(j.id)}${hide?'<span>🌳</span>':''}</button>`).join('')}</div>
    ${bubbles?'<div class="basket">🧺</div>':''}
    ${trail(s)}<div id="feedback" role="status">${hints[mode]}</div>
    <button class="primary" id="advance" data-action="advance" hidden>${s.index===2?'完成挑战':'下一题'}${icon('right')}</button>
    </div></section>`,'quiz');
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
  if(n===5)return carArt();
  if(n===7&&actions.has(id)){
    const face={smile:'😊',laugh:'😄',cry:'😢',sleep:'😴',drink:'🥤',eat:'😋','brush-your-teeth':'🪥','wash-your-hands':'🧼'};
    return `<div class="dancer"><span>${face[id]||'😊'}</span><i></i><i></i><i></i><i></i></div>`;
  }
  return svg(id,'object');
}
function scene(i,fromLesson=false,swapped=false){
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
    <div class="themes">${choice}</div>
    ${[1,5,6,8].includes(n)?`<div class="picker">${group.items.map(k=>play('swap',svg(k.id,'',false,true,true),'pick',k.id)).join('')}</div>`:''}
    <div class="actions">${fromLesson?play('resume','回到卡片'):play('scene','换一个','secondary',next.id)}
    ${`<button class="primary" data-group="${n}">去学习</button>`}</div>
  </section>`,'park');
  pronounce(i);
  $('.main-toy').setAttribute('aria-label',task);
  root.querySelectorAll('.pick').forEach((btn,k)=>{
    btn.setAttribute('aria-label',group.items[k].zh);
    if(btn.dataset.id===id){
      btn.setAttribute('aria-pressed','true');
      btn.parentNode.scrollLeft=btn.offsetLeft-btn.parentNode.clientWidth/2+25;
    }
  });
  if(!fromLesson||swapped)touchWord(i);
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
      stage.classList.toggle('changed');
      replay(stage,'active');
      if(effects[i.id]&&!data.quiet&&data.auto)sound(effects[i.id]);
      else pronounce(i);
      break;
  }
}
export function open(key,id){
  switch(key){
    case 'call':sound(calls[id],true);return;
    case 'meow':sound('cat',true);replay($('.kitten'),'sing');return;
    case 'park':menuPage();return;
    case 'book':album();return;
    case 'swap':{
      const resume=!!$('[data-play="resume"]');
      scene(all.get(id),resume,true);
      $('.stage').classList.add('changed','active');
      return;
    }
    case 'scene':scene(all.get(id),view==='lesson');return;
    case 'resume':lesson(true);return;
    case 'ocean':aquarium();return;
    case 'swim':{
      const i=all.get(id);
      $('#sea-name').textContent=description(i);
      touchWord(i);pronounce(i,false,true);
      replay(root.querySelector('[data-id="'+id+'"]'),'splash');
      return;
    }
    case 'sound':case 'hide':case 'feed':case 'bubble':case 'road':beginGame(key,all.get(id));return;
    default:action(key);
  }
}
