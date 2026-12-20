const $ = s => document.querySelector(s);
const page = $('#page'), back = $('#back'), music = $('#music'), g = greeting;
const svg = (id, cls='') => '<svg aria-hidden="true" class="'+cls+'"><use href="#'+id+'"/></svg>';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const textOf = value => value?.text ?? value;
const cakeImage='assets/finale/cake-24.webp';
// 只在需要时取原图。网络偶发失败的 JPG 改用新请求重试一次。
function fallbackURL(src){
  if(src.endsWith('.webp'))return src.slice(0,-5)+'.png';
  return src+(src.includes('?')?'&':'?')+'retry=1';
}
page.addEventListener('error',({target})=>{
  if(!target.matches('img, image') || target.dataset.retried)return;
  const attr=target.tagName==='IMG'?'src':'href', src=target.getAttribute(attr);
  if(!src)return;
  target.dataset.retried='true';
  setTimeout(()=>{
    if(target.isConnected && target.getAttribute(attr)===src)target.setAttribute(attr,fallbackURL(src));
  },350);
},true);
function warmImage(src){
  const image=new Image();
  image.fetchPriority='low';
  image.src=src;
  return image;
}
// 正文和自带的手写图片保留原样。界面文字逐字排版，换页时笔迹不变。
function prose(value) {
  // 白纸手稿按原图坐标取景，透明 PNG 和普通正文仍走原来的显示方式。
  if(value?.src && value.paper){
    const {width,height,viewBox}=value.paper;
    return '<svg class="writing manuscript" role="img" aria-label="'+esc(value.text)+'" viewBox="'+esc(viewBox)+'">'+
      '<image href="'+esc(value.src)+'" width="'+esc(width)+'" height="'+esc(height)+'" filter="url(#paperInk)"/></svg>';
  }
  if(value?.src) return '<img class="writing" src="'+esc(value.src)+'" alt="'+esc(value.text)+'">';
  return esc(textOf(value) ?? '').replaceAll('\n','<br>');
}
function lettering(value) {
  if(value?.src) return prose(value);
  const letters=Array.from(textOf(value) ?? '', c=>c==='\n'?'<br>':'<span>'+esc(c)+'</span>');
  return '<span class="pencil">'+letters.join('')+'</span>';
}
function writeUI(el,value) {
  if(el.textContent!==value) el.innerHTML=lettering(value);
}
const title = value => '<h1>'+lettering(value)+'</h1>'+svg('bow','bow');
const sprite = (key) => '<span aria-hidden="true" class="sprite '+key+'"></span>';
// Each leaf keeps its pattern from the story button to the collection row and the clover.
const leafAngles = [-36, 54, -126, 144];
function leafArt(i, filled=true) {
  const flip = i===1 || i===2 ? ' transform="translate(112 0) scale(-1 1)"' : '';
  if (!filled) return '<use href="#leafEdge" fill="#fff7e9" stroke="#c78179" stroke-width="5.5"/><use href="#midrib"'+flip+' fill="#e8ac9e" stroke="none"/>';
  const pattern = ['leafSpots', '', '', 'leafStripes'][i];
  return '<use href="#leafPaint"/><use href="#leafVeins"'+flip+'/>' + (pattern ? '<use href="#'+pattern+'"/>' : '');
}
function leaf(i, filled=true) {
  return '<svg aria-hidden="true" class="leaf" viewBox="0 0 112 102"><g filter="url(#leafPencil)">'+leafArt(i,filled)+'</g></svg>';
}
function clover() {
  const stem = 'M100 94C94 148 76 195 124 220';
  return '<svg class="clover" viewBox="0 0 200 230" role="img" aria-label="四片心形叶子组成的粉色四叶草">'+
    '<g class="stem" filter="url(#leafPencil)"><path d="'+stem+'" stroke="#df6687" stroke-width="11"/><path d="'+stem+'" stroke="#ffa6bc" stroke-width="5.5"/></g>'+
    '<g transform="translate(100 94)">'+leafAngles.map((angle,i)=>
      '<g class="leaflet" transform="rotate('+angle+')"><g transform="translate(-56 -98)" filter="url(#leafPencil)">'+leafArt(i)+'</g></g>'
    ).join('')+'<circle class="core" r="5" stroke="#db6082" fill="#ffe5bf"/></g></svg>';
}
const action = (id,value,cls='')=>'<button class="action '+cls+'" id="'+id+'"><svg aria-hidden="true" viewBox="0 0 280 68" preserveAspectRatio="none"><path d="M26 59C-2 65 -4 17 22 15Q31 -3 60 9Q80 -3 103 8Q124 -2 141 8Q156 0 179 8Q198 -1 220 9Q247 -2 260 15C286 18 281 64 254 59Q234 70 214 60Q195 68 174 60Q155 70 138 60Q115 69 94 60Q74 69 57 60Q43 68 26 59Z"/></svg><span>'+lettering(value)+'</span></button>';
const rawKey='pink-clover-progress-v1';
let state={count:0,finished:false}, mode='', active=-1, busy=false, timer, epoch=0;
try{const saved=JSON.parse(localStorage.getItem(rawKey)); if(Number.isInteger(saved?.count)&&saved.count>=0&&saved.count<=4) state={count:saved.count,finished:saved.count===4&&!!saved.finished};}catch{}
function save(){try{localStorage.setItem(rawKey,JSON.stringify(state))}catch{}}
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
function toast(msg){
  const el=$('#toast');clearTimeout(timer); writeUI(el,msg);el.classList.add('open');
  timer=setTimeout(()=>el.classList.remove('open'),2200);
}
function show(name, html, canBack=true, keepSong=false){
  $('.sheets')?.cleanup();
  epoch++; busy=false; endMic(); clearHold();
  if(name!=='final')stopParty();
  if(!keepSong)musicBox.play(-1);
  mode=name;back.hidden=!canBack;$('#toast').classList.remove('open');
  back.setAttribute('aria-label',name==='letter'?'返回生日蛋糕':'回到主页');
  page.className=name;page.innerHTML=html;page.focus({preventScroll:true});window.scrollTo(0,0);
  $('#book').dataset.scene=name;syncMusic();
}
function syncMusic(){
  music.setAttribute('aria-pressed',musicBox.enabled);
  music.setAttribute('aria-label',musicBox.enabled?'关闭音乐':'开启音乐');
  music.querySelector('use').setAttribute('href',mode==='home'?'#sound':'#note');
}
music.onclick=()=>{musicBox.toggle();syncMusic();};
back.onclick=()=>{if(!busy) mode==='letter'?finale(true):home();};
$('#dust').innerHTML=Array.from({length:46},(_,i)=>'<i style="left:'+((i*29.89+4)%99)+'%;top:'+((i*43.19+8)%100)+'%;--size:'+(2+(i%4))+'px"></i>').join('')+
  [['star',5,18],['heart',88,25],['star',92,55],['heart',4,71],['star',7,89],['star',89,91]].map(([id,x,y])=>'<div style="left:'+x+'%;top:'+y+'%">'+svg(id,id)+'</div>').join('');
function home(animate=false){
  const n=state.count;
  show('home','<header>'+title(g.title)+'</header>'+
    '<div class="grid">'+g.surprises.map((item,i)=>'<button class="gift '+(i===n?'next':i<n?'done':'later')+'" aria-label="'+(i+1)+' '+esc(textOf(item.label || item.title) || '回忆')+(i<n?'，已收集':i===n?'，打开':'，按顺序打开')+'"><span class="drawing">'+
    (item.icon?'<img fetchpriority="'+(i===n?'high':'auto')+'" src="'+esc(item.icon)+'" alt="">':sprite('item'+i))+
    (i<n?'<b>'+leaf(i)+'</b>':i===n?svg('rays','rays')+'<b class="hint">'+leaf(i,false)+'</b>':'')+'</span></button>').join('')+'</div>'+
    '<footer>'+svg('bow','bow')+'<div class="slots" aria-hidden="true">'+leafAngles.map((_,i)=>'<span class="slot">'+leaf(i,i<n)+'</span>').join('')+'</div>'+
    (n===4&&!animate?'<button class="resume">'+lettering(state.finished?g.seeAgain:g.goWish)+'</button>':'<p aria-live="polite">'+lettering('已收集 '+n+' / 4')+'</p>')+'</footer>',false);
  document.querySelectorAll('.gift').forEach((el,i)=>el.onclick=()=>{
    if(busy)return;
    if(i>n){toast('先打开第 '+(n+1)+' 份惊喜吧');document.querySelector('.next .drawing')?.animate([{transform:'rotate(-5deg)'},{transform:'rotate(5deg)'},{transform:'none'}],{duration:430});return;}
    musicBox.unlock();detail(i);
  });
  if($('.resume'))$('.resume').onclick=()=>{if(state.finished){finale(false);musicBox.play(4);}else wish();};
  // 等首页图标下载完再准备当前可打开的回忆，不抢首屏带宽。
  const next=g.surprises[n], mark=epoch;
  if(next && !navigator.connection?.saveData){
    const pending=Array.from(page.querySelectorAll('.drawing img')).filter(img=>!img.complete || !img.naturalWidth);
    function prepareStory(){
      if(epoch!==mark)return;
      const photo=Array.isArray(next.photo)?next.photo[0]:next.photo;
      if(photo)warmImage(photo);
      if(next.body?.src)warmImage(next.body.src);
    }
    Promise.all(pending.map(img=>new Promise(resolve=>img.addEventListener('load',resolve,{once:true}))))
      .then(prepareStory);
  }
}
function detail(i){
  active=i;const item=g.surprises[i], photos=Array.isArray(item.photo)?item.photo:[item.photo];let photo=0;
  const polaroid=item.photo===false?'':'<figure><div class="photo photo'+i+'"></div><figcaption>'+lettering(item.caption)+'</figcaption></figure>';
  show('story','<header>'+title(item.title)+'</header>'+polaroid+(photos.length>1?'<div class="album"></div>':'')+
    '<div class="bodycopy '+(polaroid?'':'paper')+'">'+prose(item.body)+'</div>'+
    action('collect',i<state.count?g.returnHome:g.collect,i<state.count?'':'with-heart'));
  if(i>=state.count) $('#collect span').insertAdjacentHTML('afterbegin',leaf(i));
  musicBox.play(i);
  function refresh(){
    const box=$('.photo');if(!box)return;
    if(photos[photo])box.innerHTML='<img src="'+esc(photos[photo])+'" alt="第 '+(photo+1)+' 张回忆照片">';
    else {box.setAttribute('role','img');box.setAttribute('aria-label',textOf(item.caption));}
    if(photos.length>1){
      $('.album').innerHTML=photos.map((_,j)=>'<button aria-label="查看第 '+(j+1)+' 张照片" aria-pressed="'+(j===photo)+'">'+svg('heart')+'</button>').join('');
      document.querySelectorAll('.album button').forEach((b,j)=>b.onclick=()=>{photo=j;refresh();});
    }
  }
  refresh();
  if(photos.length>1)$('figure').onclick=()=>{photo=(photo+1)%photos.length;refresh();};
  $('#collect').onclick=()=>{if(!busy){if(i<state.count)home();else collect(i);}};
}
async function collect(i){
  if(i===3)warmImage(cakeImage);
  const from=$('#collect .leaf').getBoundingClientRect();
  state.count=i+1;save();home(true);busy=true;
  const fly=document.querySelectorAll('.slot .leaf')[i],to=fly.getBoundingClientRect();
  const dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2;
  if(!motionPreference.matches) await fly.animate([
    {transform:`translate(${dx}px,${dy}px) scale(${from.width/to.width})`},
    {transform:'translateY(-60px) rotate(-12deg) scale(1.4)',offset:.65},
    {transform:'none'}
  ],{duration:780,easing:'ease-out'}).finished;
  if(i<3){busy=false;return;}
  const starts=Array.from(document.querySelectorAll('.slot .leaf'),el=>el.getBoundingClientRect());
  show('merge',clover()+'<p>'+lettering(g.clover)+'</p>',false);busy=true;
  // Convert slot centres to SVG units relative to the shared base of the leaflets.
  const box=$('.clover').getBoundingClientRect(),unit=box.width/200;
  if(!motionPreference.matches) await Promise.all(Array.from(document.querySelectorAll('.leaflet'),(el,j)=>{
    const s=starts[j],angle=leafAngles[j],scale=s.width/(112*unit);
    const x=(s.left+s.width/2-box.left)/unit-100,y=(s.top+s.height/2-box.top)/unit-94;
    return el.animate([
      {transform:`translate(${x}px,${y+47*scale}px) rotate(0deg) translateY(0) scale(${scale})`},
      {transform:`translate(0,0) rotate(${angle}deg) translateY(-19px) scale(1.04)`,offset:.68},
      {transform:`translate(0,0) rotate(${angle}deg) translateY(0) scale(1)`}
    ],{duration:1450,easing:'ease-in-out'}).finished;
  }));
  await new Promise(resolve=>setTimeout(resolve,motionPreference.matches?200:1200));wish();
}
const cakeLabel = lit => '写着 24 的粉色生日蛋糕，蜡烛'+(lit?'亮着':'已熄灭');
function cake(lit=true){
  const flame = '<svg class="flame" viewBox="0 0 40 58" aria-hidden="true"><g filter="url(#pencil)">'+
    '<path d="M22 3C24 17 38 25 37 39C36 50 29 55 19 55C8 55 2 47 3 36C4 24 15 17 22 3Z" fill="#ffdb80" stroke="#e69a60" stroke-width="2"/>'+
    '<path d="M20 25C22 32 29 36 28 44C27 54 11 55 11 44Q10 38 20 25Z" fill="#fff7c9" stroke="none"/></g></svg>';
  return '<div class="cake" role="img" aria-label="'+cakeLabel(lit)+'"><img src="'+cakeImage+'" alt="">'+
    '<div class="candle">'+(lit?flame:'')+'</div></div>';
}
function wish(){
  show('wish',clover()+'<p>'+lettering(g.clover)+'</p>'+svg('bow','bow')+'<h1>'+lettering(g.wish)+'</h1><p>'+lettering(g.quiet)+'</p>'+cake()+action('ready',g.ready));
  if(musicBox.enabled)musicBox.prepareBirthday();
  $('#ready').onclick=()=>{musicBox.unlock();blow();};
}
let stream=null, frame=0, holdTimer=0, micPending=false;
function endMic(){
  micPending=false;cancelAnimationFrame(frame);
  stream?.getTracks().forEach(t=>t.stop()); stream=null;
}
function clearHold(){clearTimeout(holdTimer);$('#hold')?.classList.remove('holding');}
function blow(){
  musicBox.prepareBirthday();
  show('blow','<header>'+title(g.blow)+'</header><p id="listenText" aria-live="polite">'+lettering('对着手机轻轻吹一口气')+'</p>'+cake()+'<div class="controls">'+action('listen',g.listen)+'<p>'+lettering('或者')+'</p>'+action('hold',g.hold)+'</div>');
  const listen=$('#listen'),hold=$('#hold');
  if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){
    writeUI($('#listenText'),'按住下面的按钮，让烛光慢慢熄灭');listen.hidden=true;$('.controls p').hidden=true;
  }
  listen.onclick=listenNow;
  const start=e=>{
    if(busy||hold.classList.contains('holding'))return;
    if(e.pointerId!==undefined)hold.setPointerCapture(e.pointerId);
    musicBox.unlock();hold.classList.add('holding');holdTimer=setTimeout(extinguish,1100);
  };
  hold.onpointerdown=start;hold.oncontextmenu=e=>e.preventDefault();
  hold.onpointercancel=hold.onlostpointercapture=clearHold;
  hold.onpointerup=()=>{if(!busy && hold.classList.contains('holding'))toast('再按久一点点，就快吹灭啦');clearHold();};
  hold.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start(e);}};
  hold.onkeyup=clearHold;
  hold.onclick=e=>{if(e.detail===0&&!busy&&!hold.classList.contains('holding'))extinguish();};
}
async function listenNow(){
  if(busy||micPending)return;
  const label=$('#listenText'),btn=$('#listen'),mark=epoch;
  if(stream){endMic();writeUI(label,'麦克风已关闭');btn.querySelector('span').innerHTML=lettering(g.listen);return;}
  micPending=true;
  const ctx=musicBox.unlock();writeUI(label,'允许使用麦克风后，就可以吹气啦');
  try{
    const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(mark!==epoch||busy||!micPending||document.hidden){input.getTracks().forEach(t=>t.stop());return;}
    stream=input;micPending=false;
    const analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.35;
    ctx.createMediaStreamSource(input).connect(analyser);
    const samples=new Float32Array(analyser.fftSize);
    writeUI(btn.querySelector('span'),'关闭麦克风');writeUI(label,'先安静一小会儿…');
    let start=performance.now(),last=start,base=0,count=0,energy=0;
    function listenLoop(now){
      if(!stream||mark!==epoch||busy)return;
      analyser.getFloatTimeDomainData(samples);
      let power=0;for(const sample of samples)power+=sample*sample;
      const level=Math.sqrt(power/samples.length);
      if(now-start<650){base+=level;count++;}
      else{
        writeUI(label,'现在，朝麦克风吹一口气吧');
        const threshold=Math.max(.026,Math.min(.22,2.8*base/Math.max(1,count)));
        const dt=Math.min(60,now-last);
        energy=Math.max(0,energy+(level>threshold?dt:-dt*.8));
        $('.flame').style.rotate=Math.min(50,level/threshold*17)+'deg';
        if(energy>320){extinguish();return;}
      }
      last=now;frame=requestAnimationFrame(listenLoop);
    }
    frame=requestAnimationFrame(listenLoop);
  }catch{
    if(mark!==epoch||busy)return;endMic();
    writeUI(label,'没能开启麦克风，也可以长按吹灭');
    writeUI(btn.querySelector('span'),'再试一次');
  }
}
function extinguish(){
  if(busy||mode!=='blow')return;
  busy=true;endMic();clearHold();musicBox.unlock();
  $('.flame').remove();$('.candle').insertAdjacentHTML('beforeend','<i class="smoke"></i>');
  $('.cake').setAttribute('aria-label',cakeLabel(false));
  state.finished=true;save();$('.controls').style.visibility='hidden';writeUI($('#listenText'),'愿望已收到 ♡');
  $('h1').innerHTML=lettering(g.finale);back.hidden=true;
  musicBox.play(4);party();
  const first=warmImage(g.letter[0]);
  setTimeout(()=>finale(true,first),motionPreference.matches?150:1850);
}
function finale(keepSong,first=warmImage(g.letter[0])){
  show('final','<header>'+title(g.finale)+'</header>'+cake(false)+$('#envelopeArt').innerHTML,true,keepSong);
  const envelope=$('#envelope');
  envelope.onclick=()=>{
    if(busy)return;
    busy=true;
    if(!musicBox.birthdaySelected) musicBox.play(4);
    envelope.classList.add('opening');
    if(motionPreference.matches) openLetter(first);
    else setTimeout(()=>openLetter(first),520);
  };
}
// 换页只更新信纸，保留生日歌的播放位置。每页各自滚动，从页首开始读。
function openLetter(first){
  const arrow=(id,label)=>'<button id="'+id+'" aria-label="'+label+'">'+svg('returnIcon')+'</button>';
  show('letter','<div class="sheets" aria-label="生日信" role="region"></div>'+
    '<div class="turns">'+arrow('prev','上一页')+arrow('down','往下读')+arrow('next','下一页')+'</div>',true,true);
  const stage=$('.sheets'), prev=$('#prev'), next=$('#next'), down=$('#down');
  const pages=g.letter, last=pages.length-1, mark=epoch;
  let index=0, current, turning=false, start=null, upcoming=first;
  function controls(){
    prev.disabled=index===0;
    next.disabled=index===last;
    down.disabled=current.scrollTop+current.clientHeight>=current.scrollHeight-2;
  }
  function sheet(image,i){
    const leaf=document.createElement('article');
    leaf.className='sheet';
    leaf.innerHTML='<div class="sheet-content"><div class="stationery"></div></div>';
    image.alt='手写生日信，第'+(i+1)+'页';
    image.draggable=false;
    leaf.querySelector('.stationery').append(image);
    if(i===last){
      leaf.firstChild.insertAdjacentHTML('beforeend','<div class="again"><button id="again">'+lettering(g.again)+'</button><button id="review">'+lettering(g.review)+'</button></div>');
      leaf.querySelector('#again').onclick=wish;
      leaf.querySelector('#review').onclick=()=>home();
    }
    leaf.onscroll=controls;
    return leaf;
  }
  async function turn(i){
    if(turning || i<0 || i>last || (current && i===index))return;
    turning=true;
    let image=upcoming?.getAttribute('src')===pages[i]?upcoming:new Image();
    if(!image.src)image.src=pages[i];
    stage.setAttribute('aria-busy','true');
    try{
      // 翻页前图片还没放入 DOM，单独处理加载失败，当前页保持可读。
      try{await image.decode();}
      catch{
        if(mark!==epoch)return;
        image=new Image();
        image.src=fallbackURL(pages[i]);
        await image.decode();
      }
    }catch{
      if(mark!==epoch)return;
      upcoming=null;turning=false;
      stage.removeAttribute('aria-busy');
      toast('信纸加载失败，点一下重试');
      stage.onclick=()=>{stage.onclick=null;turn(i);};
      return;
    }
    if(mark!==epoch)return;
    stage.onclick=null;
    stage.removeAttribute('aria-busy');
    const incoming=sheet(image,i);
    stage.append(incoming);
    if(current && !motionPreference.matches){
      stage.classList.add('turning');
      await foldPaper(current,incoming,i<index);
      if(mark!==epoch)return;
      stage.classList.remove('turning');
    }
    current?.remove();
    current=incoming;index=i;turning=false;
    current.scrollTop=0;
    controls();
    upcoming=i<last?warmImage(pages[i+1]):null;
  }
  prev.onclick=()=>turn(index-1);
  next.onclick=()=>turn(index+1);
  down.onclick=()=>current?.scrollBy({top:current.clientHeight*.75,behavior:motionPreference.matches?'instant':'smooth'});
  stage.onpointerdown=e=>{
    if(turning || !e.isPrimary || e.button!==0 || e.target.closest('button'))return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    stage.setPointerCapture(e.pointerId);
  };
  stage.onpointercancel=()=>{start=null;};
  stage.onpointerup=e=>{
    if(!start || start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.5))turn(index+(dx<0?1:-1));
  };
  const resize=new ResizeObserver(()=>{if(current)controls();});
  resize.observe(stage);
  function onKey(e){
    if(e.key==='ArrowRight')next.click();
    if(e.key==='ArrowLeft')prev.click();
    if(e.key==='Escape')back.click();
  }
  document.addEventListener('keydown',onKey);
  stage.cleanup=()=>{resize.disconnect();document.removeEventListener('keydown',onKey);};
  prev.disabled=next.disabled=down.disabled=true;
  turn(0);
}

// 纸的正面沿斜折痕逐渐收窄，背面以两倍速度翻过折痕，回翻时反向播放。
async function foldPaper(from,to,reverse){
  const top=reverse?to:from, under=reverse?from:to;
  const paper=top.querySelector('.stationery');
  const folded=document.createElement('div');
  folded.className='paper-back';
  folded.style.setProperty('--paper-image','url("'+paper.firstChild.src+'")');
  paper.append(folded);
  top.style.zIndex=1;
  const timing={duration:620,easing:'cubic-bezier(.38,.04,.24,1)',direction:reverse?'reverse':'normal',fill:'both'};
  const animations=[
    paper.animate([
      {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'},
      {clipPath:'polygon(0 0,59% 0,41% 100%,0 100%)'},
      {clipPath:'polygon(0 0,0 0,0 100%,0 100%)'}
    ],timing),
    folded.animate([
      {transform:'translateX(100%) rotate(0deg)'},
      {transform:'translateX(0) rotate(8deg)'},
      {transform:'translateX(-100%) rotate(0deg)'}
    ],timing),
    under.animate([{opacity:0},{opacity:1,offset:.48},{opacity:1}],timing)
  ];
  const actions=top.querySelector('.again');
  if(actions)animations.push(actions.animate([{opacity:1},{opacity:0,offset:.25},{opacity:0}],timing));
  await Promise.all(animations.map(a=>a.finished));
  animations.forEach(a=>a.cancel());
  folded.remove();top.style.zIndex='';
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){musicBox.hide();clearHold();if(stream||micPending){endMic();epoch++;if(mode==='blow'&&!busy){writeUI($('#listenText'),'麦克风已关闭');$('#listen span').innerHTML=lettering(g.listen);}}}
  else musicBox.show();
});
window.addEventListener('pagehide',()=>{endMic();musicBox.hide();});
let partyFrame=0;
function stopParty(){cancelAnimationFrame(partyFrame);$('#party').width=1;}
function party(){
  const canvas=$('#party'),ctx=canvas.getContext('2d'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
  const start=performance.now(),confetti=[],colors=['#ff769a','#ffae55','#ffce54','#b7a3ed','#89d7c1','#f896bb'];
  let next=0;
  function draw(now){
    const t=(now-start)/1000;ctx.clearRect(0,0,w,h);
    if(t>next && next<4.3){
      const x=w/2+(Math.random()-.5)*Math.min(w*.82,500),y=h*(.08+.39*Math.random());
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16,v=45+Math.random()*125;
        confetti.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:t,kind:j%4,color:colors[j%6],r:Math.random()*4+3});
      }
      next+=.48;
    }
    for(const p of confetti){
      const age=t-p.life;if(age>2.4)continue;
      ctx.save();ctx.translate(p.x+p.vx*age,p.y+p.vy*age+110*age*age);
      ctx.rotate(age*(p.kind+1));ctx.globalAlpha=Math.min(1,(2.4-age)*1.4);ctx.fillStyle=p.color;
      const r=p.r;ctx.beginPath();
      if(p.kind===0){ctx.moveTo(0,r);ctx.bezierCurveTo(-r*2,-r*.4,-r,-r*1.6,0,-r*.5);ctx.bezierCurveTo(r,-r*1.6,r*2,-r*.4,0,r);}
      else if(p.kind===1){for(let j=0;j<8;j++){const k=j%2?r*.35:r*1.5;ctx.lineTo(k*Math.cos(j*Math.PI/4),k*Math.sin(j*Math.PI/4));}}
      else ctx.roundRect(-r/3,-r,r*.7,r*2,1.5);
      ctx.fill();ctx.restore();
    }
    if(t<6.9)partyFrame=requestAnimationFrame(draw);else stopParty();
  }
  if(!motionPreference.matches)partyFrame=requestAnimationFrame(draw);
}
if(state.finished)finale(false);else home();
