// 坐标均为 400 × 300 画布内的局部坐标。固定骨架定位和关节动画分层。
const friends={
  cat:['#ffbf68','#dc702d','拨毛线球','cat'],
  dog:['#ffcd81','#b97537','接皮球','dog'],
  rabbit:['#fffdf5','#edd8c4','跳一跳',''],
  panda:['#fffdf4','#dedaca','吃竹子','crunch'],
  lion:['#ffd371','#dc812d','吼一声','roar'],
  tiger:['#ffb637','#ef671a','扑蝴蝶',''],
  monkey:['#d68b48','#8b4523','摘香蕉','chatter'],
  elephant:['#9fc4ed','#6287bd','喷水花','trumpet'],
  giraffe:['#ffd571','#e59533','够树叶','crunch'],
  horse:['#c58048','#904422','扬蹄跑',''],
  cow:['#fffdf7','#e1d5c0','低头吃草','cow'],
  sheep:['#fffdf2','#e1d7bb','抖抖羊毛','sheep'],
  pig:['#ffb7b8','#ef7c87','拱苹果','pig'],
  duck:['#369781','#164d51','划水','quack'],
  chicken:['#e9a54b','#b3532b','啄玉米','hen'],
  goose:['#fffef4','#cfdeea','扇翅膀',''],
  zebra:['#fffdfa','#d5dce1','跨步跑',''],
  bear:['#c68855','#7d4229','尝蜂蜜',''],
  fox:['#ff9b48','#d94418','甩尾巴',''],
  squirrel:['#e5994c','#a54d21','吃坚果',''],
  mouse:['#bfb2aa','#8a7982','闻奶酪',''],
  frog:['#b1df56','#50ab4c','捉飞虫','frog'],
  snail:['#e5e790','#96ba52','伸触角',''],
  penguin:['#374965','#142034','滑冰','']
};
const dark='#35232a',milk='#fff6df',pink='#ff9083',ink='#282938',fur='url(#coat)';
const path=(d,c,other='')=>`<path d="${d}" fill="${c}" ${other}/>`;
const line=(d,c,w)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
const at=(x,y,body,transform='')=>`<g transform="translate(${x} ${y}) ${transform}">${body}</g>`;
const joint=(name,body)=>`<g class="z-${name}">${body}</g>`;
const pair=fn=>[-1,1].map(side=>at(0,0,fn(side),`scale(${side} 1)`)).join('');
const repeat=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
const glow=(a,b,id)=>`<linearGradient id="${id}" x1=".28" y1="0" x2=".52" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const eye=(x,y,r=9)=>at(x,y,joint('eye',oval(0,0,r,r*1.24,'#321f23')+oval(-2,-4,3.1,3.1,'white')+oval(3,4,1.5,1.5,'#ffdb95')));
const cheek=(x,y)=>oval(x,y,10,5,'#ff827391');
const leaf=(x,y,a,c='#409e51')=>at(x,y,path('M0 0Q-25-26 4-44Q23-15 0 0',c)+line('M0 0L2-30','#fff7b64a',2),`rotate(${a})`);
const flower=(x,y,c)=>at(x,y,repeat(5,n=>at(0,0,oval(0,-6,4,6,c),'rotate('+72*n+')'))+oval(0,0,4,4,'#ffc34b'));
const cloud=path('M0 3Q-5-12 17-13C22-40 62-43 66-19Q89-23 92-6Q110-7 111 3Z','#ffffffc9');
function landscape(id){
  const pond=['frog','duck','goose'].includes(id),ice=id==='penguin';
  const sunny=['lion','elephant','giraffe','zebra'].includes(id);
  const base=ice?'#e6faff':pond?'#51c5ce':sunny?'#ffd585':'#b4df69';
  const green=sunny?'#b3b954':ice?'#88c4e7':'#74ba68';
  const horizon=ice?path('M-80 202L30 73L105 151L160 55L280 150L361 47L494 199','#a6d5eb')+path('M-4 112L30 73L68 114L42 103L25 116L13 103ZM312 110L361 47L422 116L365 91L339 114','white'):
    repeat(6,n=>oval(n*123-110,209-n%2*13,112,43+n%3*13,green));
  const tree=path('M-13 210Q-2 155-19 114L-10 117L2 143L26 102L18 139L37 122L8 155L13 210','#955733')+
    oval(0,90,49,54,'#4a9e62')+oval(26,99,41,40,'#6cba54')+oval(-7,66,39,34,'#93ce55')+oval(0,53,24,11,'#c9eb706e');
  const sides=ice?'':at(9,5,tree)+at(383,53,tree,'scale(-.72 .72)')+
    repeat(6,k=>oval(k%2?405-k*8:-7+k*10,208,k*3+23,30,k%3?'#579e52':'#70af45'));
  const surface=pond||ice?repeat(11,k=>line(`M${k*73%468-48} ${205+k*31%88}h${16+k%4*10}`,'#ffffff88',3)):
    repeat(18,k=>oval(k*79%427-15,210+k*29%83,9+k%3*4,3,'#fff8ab65'));
  const plants=ice?'':pair(d=>at(-200,0,leaf(0,305,16,'#16845a')+leaf(16,298,56,'#4ba846')+leaf(45,307,12)+
    leaf(68,309,52,'#76be48')+flower(25,274,d>0?'#fff':'#ffb982')+flower(64,287,'#fff')));
  return glow(ice?'#78c5ee':sunny?'#ffd190':'#86dafa',sunny?'#fff2be':'#fffbd7','sky')+
    glow(base,pond?'#319db7':ice?'#a9e1fb':sunny?'#e8ba51':'#86c95b','ground')+
    path('M-400 0H800V300H-400Z','url(#sky)')+oval(300,57,40,40,'#fff9cd66')+oval(300,57,30,30,'#fff7bc')+
    joint('cloud',at(46,65,cloud,'scale(.64)')+at(297,92,cloud,'scale(.8)'))+horizon+sides+
    path('M-400 200Q-150 169 185 198T800 195V300H-400Z','url(#ground)')+surface+at(200,0,plants);
}
function face(id){
  const tiger=id==='tiger',fox=id==='fox',cat=id==='cat',pig=id==='pig',panda=id==='panda',mouse=id==='mouse';
  const sheep=id==='sheep',bunny=id==='rabbit',monkey=id==='monkey',lion=id==='lion';
  const ear=()=>{
    if(cat||fox)return path('M18-42Q74-108 75-74L69-6Z',fox?ink:fur)+path('M39-41L68-69L62-22Z',pink);
    if(bunny)return oval(34,-65,18,41,fur)+oval(34,-70,10,29,'#ffa9a9');
    if(id==='dog')return path('M19-34C63-80 90-26 91 9S63 52 52 24L37-10Z','#9b5526');
    if(pig||sheep)return path('M38-39Q112-72 73-14L53-6Z',sheep?'#bd8759':'#ef7582')+path('M49-33L79-42L58-15Z',pink);
    if(id==='squirrel')return path('M28-33Q32-73 65-83L56-25Z','#9f4924')+oval(46,-49,9,19,'#ffd58d');
    const r=mouse?40:monkey?27:23;
    return oval(54,monkey?-3:-41,r,r,tiger||panda?ink:fur)+oval(54,monkey?-3:-41,r*.64,r*.64,panda?'#635661':mouse?'#ffafa9':tiger?'#ffe6bb':'#ad5c40');
  };
  const mane=lion?joint('mane',repeat(14,k=>at(0,0,oval(0,-68,26,28,k%2?'#b84b22':'#d15a24'),'rotate('+k*360/14+')'))+oval(0,0,82,80,'#d96826')):'';
  const fleece=sheep?repeat(13,k=>at(0,0,oval(0,-49,22,23,'#fffbeb'),'rotate('+k*360/13+')')):'';
  const base=fox?path('M-63-19Q0-88 63-19L81 9L6 61H-6L-81 9Z',fur):oval(0,0,tiger?80:68,tiger?63:56,sheep?'#db9c63':fur);
  const stripes=tiger?pair(()=>path('M71-29L49-16L79-14L61-5L80 1L60 15L77 13Q88-11 71-29M40-54L24-29L23-60Z',ink)+
    path('M5 29Q29 5 61 20L73 12L67 33L55 36Q30 68 0 57V30','white'))+
    path('M-10-62L0-27L10-62M-18-48L0-43L18-48L0-54Z',ink):'';
  const patch=pair(d=>{
    if(panda)return at(32,-2,oval(0,0,21,27,ink),'rotate(-30)');
    if(id==='dog'&&d===1)return oval(33,-10,24,31,'#b9642b');
    if(fox)return path('M0 28Q46-3 78 7Q59 39 0 60Z',milk);
    if(monkey)return oval(20,2,36,41,'#ffd297');
    if(cat)return path('M6-54L12-35L20-53M51 7L68 2L67 12','#c56a2d');
    if(mouse||id==='squirrel')return oval(26,29,29,20,milk);
    return '';
  });
  const muzzle=pig?oval(0,23,30,19,'#f26a79')+pair(()=>oval(10,22,5,7,'#ab414d')):
    oval(0,25,monkey?41:31,23,monkey?'#ffd297':milk)+
    (bunny||mouse||id==='squirrel'?path('M-8 31H8V44H-8Z','white')+line('M0 33v10','#e7ccb2',1):'')+
    joint('jaw',path('M-14 29Q0 35 14 29Q0 52-14 29',dark)+oval(0,36,6,3,'#fb827b'))+
    pair(()=>line('M0 23Q5 34 15 28',dark,2.7))+
    path('M-10 17Q0 11 10 17Q9 23 0 26Q-9 23-10 17',bunny||mouse?'#ec767a':dark);
  return mane+pair(()=>joint('ear',ear()))+fleece+base+patch+stripes+
    pair(()=>eye(32,-2)+cheek(44,16)+((cat||mouse)?line('M43 18L83 14M41 26L81 34','#754536',2):''))+muzzle;
}
function sitter(id){
  const tail={
    fox:path('M35 66C159 128 166 6 119-33C126 7 60-2 79 45Q78 54 35 45',fur)+path('M119-33Q153-4 144 40L131 22L116 35L115 15L91 17Q126-11 119-33',milk),
    squirrel:path('M15 77C175 125 173-80 100-60C41-44 87 13 107-14Q125 54 30 54',fur)+line('M109-49Q156-41 131 20','#ffc477',7),
    monkey:line('M28 69Q110 109 127 40C146-24 73-29 95 11Q108 27 113 6','#804529',13),
    mouse:line('M21 79Q83 92 98 56T142 55','#ec9ca1',6),
    pig:line('M42 54Q115 1 81 10Q54 25 89 33T113 13','#e46681',6)
  }[id]||(['lion','cat','tiger','dog'].includes(id)?
    line('M38 68Q112 92 113 7',fur,18)+(id==='lion'?oval(113,6,13,20,'#b64d21'):id==='tiger'?line('M111 30l5 1M109 47l5 3M111 8h5',ink,9):''):'');
  const paw=id==='panda'?ink:fur;
  return joint('tail',tail)+joint('torso',oval(0,44,59,56,paw)+oval(0,52,43,41,milk))+
    pair(d=>joint('leg',oval(45,83,26,18,paw)+oval(45,85,14,9,id==='panda'?'#665455':'#ffbca4'))+
      joint(d===1?'reach':'arm',oval(44,45,17,27,paw)+oval(44,62,18,14,id==='panda'?ink:milk)))+
    at(0,-20,joint('head',face(id)));
}
function walker(id){
  const tall=id==='giraffe',cow=id==='cow',zebra=id==='zebra',ele=id==='elephant';
  const mane=zebra?ink:'#693923',coat=ele?'#7696c6':tall?'#efa738':cow||zebra?'#faf8ee':'#ab602e';
  const marks=tall?repeat(7,k=>at(-51+k*15,6+k%2*30,path('M-12-7L5-11L11 5L2 13L-12 5Z','#ad5524'),'scale(.85)')):
    zebra?repeat(6,k=>at(-54+k*20,0,path('M-7-20L1 23L8-20Z M2 60L12 24L12 56Z',ink))):
    cow?oval(-27,8,32,25,ink)+oval(34,29,21,22,ink):'';
  const leg=(x,far)=>at(x,38,joint(far?'far':'near',
    line('M0 0L-2 32L2 58',far?ele?'#6584ae':cow||zebra?'#bbb9ac':'#854525':coat,ele?29:19)+
    (zebra?line('M-9 16H7M-9 28H7M-6 41H9',ink,6):'')+oval(5,59,ele?17:14,9,ele?'#a8c1de':dark)));
  const body=at(-22,0,leg(-29,true)+leg(49,true)+joint('tail',line('M-61 8Q-97 16-91 71',id==='horse'||zebra?mane:coat,id==='horse'||zebra?18:6)+oval(-92,70,9,14,mane))+
    oval(0,18,76,46,fur)+marks+leg(-50,false)+leg(28,false));
  const head=ele?pair(()=>joint('ear',oval(53,0,39,56,'#789ac8')+oval(57,1,26,39,'#f4afa4')))+oval(0,0,59,61,fur)+
    pair(()=>path('M28 27Q35 55 54 52Q22 75 17 32',milk)+eye(28,-3)+cheek(36,15))+
    joint('trunk',line('M0 16C-6 96 51 96 53 55','#7096c5',25)+line('M-7 25H6M-4 37H9M49 56l9 1','#5077a6',3)):
    pair(()=>joint('ear',at(34,-29,oval(0,-15,11,22,fur)+oval(0,-15,5,14,pink),'rotate(39)'))+
      (tall?line('M15-32L21-62',coat,8)+oval(21,-62,7,7,mane):cow?path('M15-30Q32-30 29-60Q47-34 28-24Z','#e9ae64'):''))+
    oval(0,1,44,46,fur)+(cow?oval(-21,-10,18,26,ink):'')+
    (zebra?pair(()=>path('M36-24L18-15L42-12M43-8L23 5L44 2',ink)):tall||cow?'':path('M-7-31L-13 28H7L10-32Z',milk))+
    path('M-28-37Q-8-63 31-37L15-32L26-21Q-2-21-28-37',mane)+pair(()=>eye(21,-4,6.8))+
    joint('jaw',oval(3,29,37,25,cow?'#ffb2aa':zebra?'#535662':'#ffdfaa')+pair(()=>oval(13,26,4,5,dark))+line('M-5 38Q3 44 11 38',zebra?'white':dark,2.5));
  return body+at(34,16,joint('neck',
    (!ele?line(`M-27 0L4 ${tall?-96:-53}`,mane,22):'')+
    line(`M0 0L28 ${tall?-101:-53}`,coat,ele?65:43)+
    (tall?line('M12-37L24-79','#b05a29',13).replace('stroke-width','stroke-dasharray="6 21" stroke-width'):zebra?line('M-12-16l39 7M-6-31l38 9',ink,8):'')+
    at(26,tall?-95:-44,joint('head',head))));
}
function bird(id){
  const goose=id==='goose',duck=id==='duck',hen=id==='chicken';
  const wing=duck?'#85644c':hen?'#923c20':'#d4e3ed';
  return joint('tail',path('M-48 13Q-112-59-105-15L-88 3L-113-6Q-89 51-50 48',duck?'#405044':wing))+
    oval(-12,36,85,47,duck?'#b98265':fur)+
    (hen?pair(()=>joint('leg',line('M23 70V94L36 98M23 94L18 101','#e78c1e',7))):'')+
    joint('wing',path('M23 32C15-7-55 8-87-7Q-92 22-74 28Q-85 45-49 49Q-55 70-15 58Q21 57 23 32',wing)+
       line('M-56 28Q-35 46-9 35',duck?'#234a99':'#ffffff70',9))+
    at(42,26,joint('neck',line(`M0 0Q-8-40 18 ${goose?-91:-56}`,goose?'#fffef3':duck?'#276958':'#d07b39',goose?30:50)+
    at(18,goose?-93:-61,joint('head',
      (hen?oval(-9,-40,15,21,'#dd3b30')+oval(11,-38,14,16,'#ee4831')+oval(24,34,12,18,'#ec3c22'):'')+
      oval(0,0,43,45,fur)+joint('jaw',hen?path('M33 0L71 15L35 24Z','#ffbd29'):
      path('M29 1Q85 8 78 19Q66 34 27 22Z',duck?'#ffbe25':'#f5882c')+line('M42 18H72','#d7741f',2))+
      eye(10,-4)+cheek(5,15)))))+
    (hen?'':joint('wake',line('M-112 68Q-89 59-68 70T-14 68T41 68T99 70','#e6ffff',5)+line('M-69 87H53','#ecffffa6',4)));
}
function specials(id){
  if(id==='penguin')return pair(()=>oval(33,92,28,12,'#ff9d27')+joint('wing',path('M48-23Q86-7 94 65Q61 48 41 21',ink)))+
    oval(0,6,68,94,fur)+oval(0,29,52,64,milk)+joint('head',oval(0,-43,63,59,fur)+
    pair(()=>oval(22,-33,29,39,milk)+eye(23,-38,8)+cheek(33,-20))+path('M-15-26Q0-37 15-26L0-12Z','#ff9e24'));
  if(id==='snail')return joint('foot',path('M-139 85Q-43 55 15 52Q48 23 53-6H107Q125 101 60 99H-88Z',fur))+
    joint('shell',oval(-36,15,79,77,'#934129')+oval(-36,15,72,72,'#ec8941')+
    line('M26 44C60-85-123-77-97 35C-75 118 37 53 1-4C-27-48-84 1-54 27Q-29 47-24 15','#ffc069',11))+
    at(80,0,joint('head',pair(()=>joint('stalk',line('M15-16L29-63','#99bf45',9)+oval(29,-67,17,18,'#f7ffd1')+eye(29,-68,8)))+
    oval(0,4,43,45,fur)+pair(()=>cheek(25,7))+line('M-12 6Q0 22 12 6',dark,4)));
  return pair(()=>joint('leg',at(60,66,oval(0,0,27,40,'#569f3b'),'rotate(44)')))+oval(0,47,62,57,fur)+
    oval(0,55,43,42,'#f3f7a5')+pair(()=>joint('arm',line('M29 42L44 93','#70bb42',16)+oval(47,94,24,8,'#6cbe44')))+
    joint('head',oval(0,-8,83,51,fur)+pair(()=>oval(43,-43,32,34,'#93cc44')+oval(43,-44,25,26,'#fff')+eye(43,-44,13)+cheek(58,3))+
      line('M-35 4Q0 31 35 4',dark,4)+joint('tongue',line('M5 15L111-36','#fd7c8b',8)));
}
function animal(id){
  if(['duck','goose','chicken'].includes(id))return bird(id);
  if(['giraffe','horse','cow','elephant','zebra'].includes(id))return walker(id);
  if(['penguin','frog','snail'].includes(id))return specials(id);
  return sitter(id);
}
function prop(id){
  const apple=oval(-6,0,13,16,'#f8523e')+oval(6,0,13,16,'#ef4631')+line('M-1-12L3-23',dark,3)+at(2,-16,leaf(0,0,58),'scale(.45)');
  const bug=pair(()=>oval(9,-5,10,12,'#f88025')+oval(6,7,7,6,'#f5ce25')+oval(11,-8,4,4,milk))+line('M0-9V6',dark,3);
  const nut=oval(0,4,13,16,'#c16824')+oval(0,-6,16,10,'#71361c')+line('M1-11L5-20','#71361c',4);
  const toys={
    cat:oval(0,0,22,22,'#e84165')+line('M-18 7Q-9-9 14-15M-13 15Q0-7 20-6M-15-13Q7-5 11 15Q16 27 33 15','#ffadc0',3),
    dog:oval(0,0,22,22,'#418aea')+line('M-14-15Q3-3-13 15M13-14Q-3-2 14 15','white',4),
    rabbit:path('M-5 25L-14-8Q1-29 13-10L1 25Z','#ff7a14')+leaf(0,-15,35)+leaf(0,-15,-19),
    panda:line('M0 35V-36','#74a839',8)+leaf(0,12,-46)+leaf(0,-5,46),
    lion:bug,tiger:bug,fox:bug,frog:bug,snail:bug,
    monkey:path('M-24 8Q12 15 12-24L19-25Q30 32-24 14Z','#ffda37')+line('M-17 13Q14 22 17-18','#e19416',2),
    giraffe:leaf(0,0,-20)+leaf(0,0,50),cow:leaf(0,0,-30)+leaf(0,0,24),
    chicken:repeat(7,n=>oval(n*7-22,n%3*5,4,3,'#ffbb13')),
    pig:apple,squirrel:nut,mouse:path('M-23 12L-10-13L20-23L24 12Z','#ffce40')+oval(10,-8,5,5,'#ec8f16')+oval(-5,3,4,4,'#ec8f16'),
    bear:path('M-16-13H16Q32 28 0 24Q-30 28-16-13','#bd6727')+oval(0,-12,20,7,'#ffb70d')+line('M-10-9v10M3-10V5','#ffb70d',6)
  };
  return toys[id]||'';
}
const translate=(x,y,r=0)=>`translate(${x}px,${y}px) rotate(${r}deg)`;
const still=translate(0,0);
const reduced=()=>data.still||matchMedia('(prefers-reduced-motion: reduce)').matches;
function direct(stage,id){
  // One transform layer per joint keeps mirrored ears and translated necks anchored.
  function move(part,frames,duration,repeatCount=1,origin='center',delay=0){
    stage.querySelectorAll('.z-'+part).forEach(el=>{
      el.style.transformBox='fill-box';
      el.style.transformOrigin=origin;
      el.animate(frames.map(transform=>typeof transform==='string'?{transform}:transform),
        {duration,iterations:repeatCount,easing:'ease-in-out',delay});
    });
  }
  const rock=(part,angle,ms=420,times=2,origin='center')=>
    move(part,[still,translate(0,0,angle),still],ms,times,origin);
  const bounce=(x,y,ms=850)=>move('animal',[still,translate(-5,7,-4),translate(x*.4,-y*.85,1),translate(x*.7,-y,4),translate(x,-3,6),translate(x,4,0),still],ms);
  const eat=(x,y)=>{move('toy',[still,translate(x,y,-22),translate(x+3,y+5,-10),translate(x,y)+' scale(.05)',still],1300);
    rock('head',10,550);move('jaw',[still,'translateY(4px)',still],220,4)};
  const walk=(ms=320,count=4)=>{
    rock('near',29,ms,count,'top');rock('far',-32,ms,count,'top');
    move('animal',[still,translate(0,-6),still],ms,count);
    rock('neck',7,ms,count,'bottom');rock('tail',-15,ms,count,'top');
  };
  const bits=(color,x,y,dx,dy,n=10)=>{
    for(let k=0;k<n;k++){
      const b=document.createElementNS('http://www.w3.org/2000/svg','circle');
      const t=k/n;
      for(const [key,v] of Object.entries({cx:x,cy:y,r:2+k%4,fill:color}))b.setAttribute(key,v);
      stage.querySelector('.world').append(b);
      const run=b.animate(Array.from({length:13},(_,j)=>{
        const f=j/12;
        return {transform:translate((dx+65*(t-.5))*f,(dy-45*t)*f+98*f*f),opacity:1-f*f};
      }),{duration:660+150*t,delay:k*29,fill:'both'});
      run.onfinish=run.oncancel=()=>b.remove();
    }
  };
  let run=0;
  return alternate=>{
    run++;
    if(reduced()||!stage.animate){stage.style.boxShadow=run%2?'inset 0 0 0 4px #5dbe82':'none';return}
    for(const a of stage.getAnimations({subtree:true}))a.cancel();
    const sign=run%2?1:-1;
    if(typeof alternate==='string'){
      const pose=(part,x,y,a=0)=>move(part,[still,translate(x,y,a),translate(x,y,a),still],1450);
      switch(alternate){
        case 'yawn':rock('head',-12,1460,1);move('jaw',[still,'scale(1.5,2.3)',still],1440);break;
        case 'shake':rock('animal',9,215,6,'bottom');rock('ear',-22,210,6);break;
        case 'nibble':eat(-99,-54);rock('ear',13,480,3,'bottom');break;
        case 'trunk':rock('trunk',-103,1550,1,'left top');break;
        case 'roll':move('animal',[still,translate(-38,-10,-160),translate(-4,0,-360)],1550);break;
        case 'crouch':move('animal',[still,'scaleY(.7)','scaleY(.7)',still],1550,1,'bottom');rock('tail',30,600,2);break;
        case 'swing':rock('animal',22,730,2,'top');pose('arm',0,-65,155);break;
        case 'chew':move('jaw',[still,translate(3,6),still],260,5);rock('neck',6,1200,1,'bottom');break;
        case 'nod':rock('head',21,680,2);break;
        case 'moo':rock('neck',-18,1400,1,'bottom');move('jaw',[still,translate(0,7),still],1250);break;
        case 'step':walk(640,2);pose('animal',27,0);break;
        case 'sniff':move('head',[still,translate(6,5,5),still],340,4);break;
        case 'dive':pose('animal',24,63,50);rock('wing',32,430,3);break;
        case 'scratch':rock('leg',42,440,3,'top');bits('#b58140',205,249,-63,-29);break;
        case 'stretch':move('neck',[still,'scaleY(1.18)',still],1500,1,'bottom');break;
        case 'tail':rock('tail',43,480,3,'top');break;
        case 'wave':pose('reach',10,-59,-160);rock('head',9,730,2);break;
        case 'listen':rock('ear',-25,490,3,'bottom');pose('head',0,-3,11);break;
        case 'bury':pose('reach',4,24,-30);move('toy',[still,translate(-30,28),{opacity:0,transform:translate(-31,39)},still],1600);bits('#885137',271,250,35,-38);break;
        case 'hide':move('animal',[still,'translateY(235px)','translateY(235px)',still],1530);break;
        case 'jump':rock('leg',-28,470,2);bounce(52,69,1300);break;
        case 'retract':move('stalk',[still,'scaleY(.12)','scaleY(.12)',still],1500,1,'bottom');break;
        case 'waddle':move('animal',[still,translate(10,-5,9),translate(22,0,-9),translate(36,-5,9),still],1500);rock('wing',24,480,3);break;
      }
      return;
    }
    if(alternate){
      if(id==='cat'){
        const stretch=(part,x,y,a)=>move(part,[still,translate(x,y,a),translate(x,y,a),still],2050);
        stretch('head',0,41,6);stretch('torso',0,9,0);
        for(const paw of ['reach','arm'])stretch(paw,18,33,-36);
        rock('tail',-42,2000,1,'bottom');
      }else if(id==='dog'){rock('tail',-48,260,6,'bottom');rock('head',10,820,2)}
      else rock('ear',id==='rabbit'?23:31,510,3,id==='rabbit'?'bottom':'left');
      return;
    }
    rock('ear',8,310);
    switch(id){
      case 'cat':case 'dog':
        rock('reach',-64,460,1,'top');rock('tail',-26,id==='dog'?190:360,4,'bottom');
        move('toy',[still,translate(-34,-13,-30),translate(27,-75,90),translate(46,-38,150),translate(40,3,195),translate(28,-16,155),still],1170);
        move('head',[still,translate(-4,-3,-6),translate(6,-8,14),still],1080);
        if(id==='dog')bounce(23,24);
        break;
      case 'rabbit':bounce(26*sign,16,720);rock('ear',17,450);bits('#fff',200,248,35,-90,5);break;
      case 'panda':rock('reach',-49,650,2,'top');eat(-82,-53);break;
      case 'lion':move('jaw',['scale(1)','scale(2.2,2.6)','scale(2,2)','scale(1)'],1050);
        rock('mane',8,220,4);move('head',[still,translate(0,-12),still],1100);bits('#fff9b6',198,163,96,-95);break;
      case 'tiger':case 'fox':
        move('toy',[still,translate(20,-30),translate(-112,19,-15),translate(-160,-7,18),still],1550);
        rock('tail',-29,490,3,'bottom');rock('reach',-62,650,2,'top');
        if(id==='tiger')bounce(39,30,780);else rock('head',-18,730);
        break;
      case 'monkey':rock('reach',-126,930,1,'top');bounce(23,32);eat(-102,75);break;
      case 'elephant':
        rock('trunk',-22,1000,1,'top');bits('#47b3ff',315,162,48,-167,20);bits('#dbfaff',311,162,40,-151);
        rock('ear',-14,530);break;
      case 'giraffe':rock('neck',18,1250,1,'bottom');move('toy',[still,translate(-40,56,-40),still],1210);rock('jaw',9,260,4);break;
      case 'cow':rock('neck',64,1480,1,'bottom');rock('jaw',10,320,4);move('toy',[still,translate(-18,-29,25),still],1490);break;
      case 'horse':walk();bits('#ffedba',125,256,-56,-89);break;
      case 'zebra':walk(235,6);move('arrival',[still,translate(31,0),translate(-25,0),still],1410);break;
      case 'sheep':rock('head',-14,240,4);rock('torso',11,250,4);bits('white',150,120,-55,-88);bits('#fff',253,121,60,-100);break;
      case 'pig':rock('head',21,620);move('toy',[still,translate(-52,-21),translate(20,-76,84),translate(40,0,145),still],1250);break;
      case 'duck':move('animal',[still,translate(43,2,4),translate(5,-4,-3),still],1620);
        rock('wing',29,400,3);move('wake',[still,translate(-30,4),still],450,3);bits('#fff',100,220,-40,-84);break;
      case 'goose':rock('wing',54,315,5,'right');rock('neck',-18,780,2,'bottom');bits('#fff',84,222,-40,-104);break;
      case 'chicken':rock('neck',56,524,3,'bottom');rock('tail',22,500,3);bits('#ffcf36',332,240,6,-92,5);break;
      case 'bear':eat(-103,-70);rock('arm',33,700,2,'top');break;
      case 'squirrel':rock('tail',18,300,4,'bottom');eat(-92,-75);rock('reach',-45,505,2,'top');break;
      case 'mouse':rock('head',20,680);move('toy',[still,translate(-64,-28,-10),still],1380);rock('tail',16,370,4);break;
      case 'frog':
        move('tongue',[{opacity:0,transform:'scale(.01)'},{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.01)'}],540,1,'left bottom');
        move('toy',[still,still,translate(-93,47),translate(-103,50),still],1080);rock('leg',-23,400);break;
      case 'snail':rock('shell',12,680);rock('stalk',23,435,3,'bottom');
        move('foot',[still,'scaleX(1.12)',still],660,2);move('head',[still,translate(19,-13),still],685,2);break;
      case 'penguin':rock('wing',-35,320,4,'top');
        move('animal',[still,translate(-53,-4,-11),translate(60,0,17),translate(24,1,-7),still],1590);bits('#fff',205,252,-80,-110);break;
    }
  };
}
const sentences={
  cat:["The cat bats the yarn.","小猫在拨毛线。"],
  dog:["The dog plays ball.","小狗在玩球。"],
  rabbit:["The rabbit hops.","小兔在跳。"],
  panda:["The panda eats bamboo.","熊猫在吃竹子。"],
  lion:["The lion roars.","狮子在吼叫。"],
  tiger:["The tiger pounces.","老虎向前扑。"],
  monkey:["The monkey eats a banana.","猴子在吃香蕉。"],
  elephant:["The elephant sprays water.","大象在喷水。"],
  giraffe:["The giraffe reaches for leaves.","长颈鹿伸长脖子够树叶。"],
  horse:["The horse trots.","小马在小跑。"],
  cow:["The cow eats grass.","奶牛在吃草。"],
  sheep:["The sheep shakes.","绵羊抖了抖身子。"],
  pig:["The pig nudges an apple.","小猪用鼻子拱苹果。"],
  duck:["The duck swims.","小鸭在游泳。"],
  chicken:["The chicken pecks.","小鸡在啄食。"],
  goose:["The goose flaps its wings.","大鹅扇动翅膀。"],
  zebra:["The zebra runs.","斑马在奔跑。"],
  bear:["The bear eats honey.","小熊在吃蜂蜜。"],
  fox:["The fox wags its tail.","狐狸在摇尾巴。"],
  squirrel:["The squirrel eats a nut.","松鼠在吃坚果。"],
  mouse:["The mouse sniffs the cheese.","小老鼠在闻奶酪。"],
  frog:["The frog catches a bug.","青蛙捉住了一只虫子。"],
  snail:["The snail stretches.","蜗牛伸展身体。"],
  penguin:["The penguin slides.","企鹅在滑行。"],
};
export function effectURL(id){
  const sound=friends[id]?.[3];
  return sound?'audio/nature/'+sound+'.mp3':'';
}
export function mount(stage,item){
  const id=item.id,[top,bottom,label,sound]=friends[id];
  const [x,y]=({tiger:[299,81],fox:[296,82],monkey:[309,76],frog:[310,119],giraffe:[332,77],chicken:[335,239],snail:[334,55],lion:[319,79],cow:[335,240]})[id]||[304,232];
  stage.innerHTML=`<svg class="world" viewBox="0 0 400 300" aria-hidden="true">
    ${glow(top,bottom,'coat')}${!['frog','duck','goose','penguin'].includes(id)?'<image href="images/meadow.webp" width="400" height="300"/>':landscape(id)}
    ${oval(200,253,112,13,'#29553d26')}
    ${at(200,155,joint('arrival',joint('animal',animal(id))))}
    ${at(x,y,joint('toy',prop(id)))}</svg>`;
  stage.querySelector('.z-tongue')?.setAttribute('opacity',0);
  stage.setAttribute('aria-label',label);
  const controls=stage.closest('.zoo').querySelector('.z-buttons');
  const url=effectURL(id);
  const call={cat:'喵喵',dog:'汪汪',cow:'哞哞',sheep:'咩咩',pig:'哼哼',quack:'嘎嘎',hen:'咯咯',frog:'呱呱',roar:'吼吼',chatter:'吱吱',trumpet:'听叫声'}[sound];
  if(controls)controls.innerHTML=`<button>${icon('play')}${label}</button>`;
  if(url){
    const bubble=document.createElement('button');
    bubble.className=controls?'':'z-call';
    bubble.innerHTML=icon('sound')+(call||'咔嚓');
    bubble.setAttribute('aria-label','听'+item.zh+(call?'的叫声':'吃东西'));
    (controls||stage.parentElement).append(bubble);
    const listen=()=>{
      stopSound();
      const gen=audioGeneration;
      bubble.classList.add('playing');
      const end=()=>{if(gen===audioGeneration)bubble.classList.remove('playing')};
      playClip(url,1,gen,end,()=>{end();if(gen===audioGeneration)tell('请点一下再试试')},.9);
    };
    // Touch triggers at contact. Preserve keyboard, mouse and synthetic clicks.
    let touched=false;
    bubble.onpointerdown=e=>{
      touched=e.isPrimary&&e.pointerType==='touch';
      if(touched)listen();
    };
    bubble.onclick=e=>{
      if(!touched||!e.detail)listen();
      touched=false;
    };
  }
  const act=direct(stage,id);
  const [text,translation]=sentences[id];
  const caption=stage.closest('.zoo').querySelector('.z-caption');
  const action={
    text,
    url:'audio/actions/'+id+'.mp3?v=2',
    finish(){
      if(!stage.isConnected||document.hidden||!data.auto||data.quiet||!url)return;
      playClip(url,1,audioGeneration,()=>{},()=>{},.65);
    }
  };
  if(caption){
    caption.innerHTML=`<span><b lang="en">${text}</b><small lang="zh">${translation}</small></span>${icon('sound')}`;
    caption.onclick=()=>speak(true);
  }
  let spoken=-1,step=0,ready=0,lastMotion;
  const original=action.url,variants=[sentences[id],phrases[id+'2'],phrases[id+'3']].filter(Boolean);
  function speak(explicit=false){
    if(!explicit&&(spoken===audioGeneration||!data.auto))return;
    pronounce(item,false,explicit,null,{...action,started(){spoken=audioGeneration},finish(){
      spoken=-1;
      if(!explicit&&(action.url===original||call)){
        if(call)ready=0;
        action.finish();
      }
    }});
    spoken=audioGeneration;
  }
  stage.onclick=()=>{
    // 每次轻触都重新起跳。快速连点只合并语音，不锁住动作。
    if(spoken===audioGeneration||performance.now()<ready){
      act(lastMotion);
      return;
    }
    const [en,zh,motion]=variants[step];
    action.text=en;
    action.url=step?'audio/actions/'+id+(step+1)+'.mp3':original;
    caption.querySelector('b').textContent=en;
    caption.querySelector('small').textContent=zh;
    ready=performance.now()+(reduced()?200:step===1&&id==='cat'?2050:1600);
    lastMotion=motion||step===1;
    act(lastMotion);
    step=(step+1)%variants.length;
    caption.previousElementSibling.hidden=true;
    caption.hidden=false;
    if(data.auto&&context&&!selectedVoice('en')&&!navigator.connection?.saveData){
      const nextURL=step?'audio/actions/'+id+(step+1)+'.mp3':original;
      audioBuffer(nextURL,'low').catch(()=>{});
    }
    if(spoken!==audioGeneration)speak();
  };
  if(controls)controls.firstChild.onclick=stage.onclick;
  return action.url;
}

const phrases={
 "cat2": [
  "The cat stretches.",
  "小猫伸懒腰。"
 ],
 "dog2": [
  "The dog wags its tail.",
  "小狗摇尾巴。"
 ],
 "rabbit2": [
  "The rabbit wiggles its ears.",
  "小兔动动耳朵。"
 ],
 "elephant2": [
  "The elephant flaps its ears.",
  "大象扇耳朵。"
 ]
};

Object.assign(phrases,{
  "cat3":["The cat yawns.", "小猫打哈欠。", "yawn"],
  "dog3":["The dog shakes.", "小狗抖抖身子。", "shake"],
  "rabbit3":["The rabbit nibbles.", "小兔小口啃食。", "nibble"],
  "elephant3":["The elephant lifts its trunk.", "大象举起鼻子。", "trunk"],
  "panda2":["The panda rolls over.", "熊猫翻了个身。", "roll"],
  "lion2":["The lion yawns.", "狮子打哈欠。", "yawn"],
  "tiger2":["The tiger crouches.", "老虎伏低身子。", "crouch"],
  "monkey2":["The monkey swings.", "猴子荡来荡去。", "swing"],
  "giraffe2":["The giraffe chews.", "长颈鹿嚼树叶。", "chew"],
  "horse2":["The horse nods.", "小马点点头。", "nod"],
  "cow2":["The cow moos.", "奶牛哞哞叫。", "moo"],
  "sheep2":["The sheep takes a step.", "绵羊走了一步。", "step"],
  "pig2":["The pig sniffs.", "小猪嗅了嗅。", "sniff"],
  "duck2":["The duck dives.", "小鸭潜下水。", "dive"],
  "chicken2":["The chicken scratches the ground.", "鸡在刨地。", "scratch"],
  "goose2":["The goose stretches its neck.", "大鹅伸长脖子。", "stretch"],
  "zebra2":["The zebra swishes its tail.", "斑马甩尾巴。", "tail"],
  "bear2":["The bear waves.", "小熊挥挥手。", "wave"],
  "fox2":["The fox listens.", "狐狸竖耳听。", "listen"],
  "squirrel2":["The squirrel buries a nut.", "松鼠埋坚果。", "bury"],
  "mouse2":["The mouse hides.", "小老鼠躲起来了。", "hide"],
  "frog2":["The frog jumps.", "青蛙跳起来了。", "jump"],
  "snail2":["The snail pulls in its feelers.", "蜗牛缩回触角。", "retract"],
  "penguin2":["The penguin waddles.", "企鹅摇摇摆摆地走。", "waddle"]
});
