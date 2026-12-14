"use strict";
const $=s=>document.querySelector(s), root=$('#game');
const paths={
 dice:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-10 12 12)"/><path d="M7 9h.1M12 12h.1M17 15h.1" stroke-width="3"/>',
 broken:'<path fill="currentColor" stroke="none" d="M12 4C7-2 0 2 .5 8.5c.25 4 4 7.5 9.5 12l2-6.5-4-2.5zm2-.5c6-5 12 1 9 7.5-1.5 3.5-6.5 7.5-11.5 11l4-9-4-2.5z"/>',
 heart:'<path fill="currentColor" stroke="none" d="M12 21.5C4 15 .6 12 1 7.5 1.5 1.8 8 .1 12 5c4-4.9 10.5-3.2 11 2.5.4 4.5-3 7.5-11 14Z"/>',
 back:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m6 6 12 12M18 6 6 18" stroke-width="2.5"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 verified:'<path stroke="none" fill="currentColor" d="m12 0 3 2 3-.2 1.4 2.8L22 6v3l2 3-2 3v3l-2.6 1.4L18 22l-3-.1L12 24l-3-2.1L6 22l-1.4-2.6L2 18v-3l-2-3 2-3V6l2.6-1.4L6 1.8 9 2Z"/><path stroke="#242027" stroke-width="2.4" d="m7 12 3.5 3.5L17 9"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 silent:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6M22 9l-6 6"/>',
 album:'<path d="M6 4h12v6a6 6 0 0 1-12 0ZM6 6H2q0 7 5 7M18 6h4q0 7-5 7M12 16v5m-4 0h8"/>',
 cards:'<rect x="9" y="4" width="12" height="17" rx="3" transform="rotate(11 15 12)"/><path d="M6 5q-4 0-4 3l2 11q.5 2.5 3.5 2"/>',
 refresh:'<path d="M4 11a8 8 0 1 1 1 6M4 5v6h6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 camera:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>'
};
function ico(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+paths[k]+'</svg>'}
const roster=dates.map((_,i)=>i);
const mutual=roster.filter(i=>dates[i].routes);
const total=mutual.length*2,storageKey='belovida.mismatch.v4',reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function shuffled(list){
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[j],list[i]]=[list[i],list[j]]}
 return list
}
function newOrder(){
 const pool=shuffled(roster.filter(i=>!dates[i].routes)), targets=shuffled(mutual.slice());
 const positions=[2+Math.floor(Math.random()*3)];
 while(positions.length<targets.length){
  let n=5+Math.floor(Math.random()*(dates.length-5));
  if(positions.every(p=>Math.abs(p-n)>3))positions.push(n)
 }
 positions.sort((a,b)=>a-b).forEach((p,j)=>pool.splice(p,0,targets[j]));
 return pool
}
let state={face:0,hair:2,beard:0,sound:true,found:{},plays:0,cursor:0,matched:[],order:[]};
try{
 const stored=JSON.parse(localStorage.getItem(storageKey)||'null');
 if(stored)Object.assign(state,stored);
 else{
  const old=JSON.parse(localStorage.getItem('belovida.mismatch.v1')||'{}');
  state.sound=old.sound!==false;
  for(let k=0;k<6;k++)if(old.found && k in old.found){
   state.found[k]=old.found[k];
   if(!state.matched.includes(k>>1))state.matched.push(k>>1)
  }
 }
}catch{}
if(state.order.length!==roster.length||new Set(state.order).size!==roster.length||!state.order.every(i=>roster.includes(i)))state.order=newOrder();
state.matched=state.matched.filter(i=>mutual.includes(i));
const profiles=()=>state.matched;
let saved=true, lastScene=null;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{if(saved)notice('Progress lasts for this session only.');saved=false}}
const count=()=>profiles().reduce((sum,i)=>sum+foundFor(i),0);
let currentView='',route='start',id=0,opening=0,ending=0,phase=0,epoch=0,locked=false,fresh=false,from='start',archiveY=0,viewing=false,toastTimer,ctx;
const sheet=['coast','','scenes'];
function pic(file,x,y,cls,alt=''){
 return '<span class="pic '+cls+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+' style="--img:url('+sheet[file]+'.jpg);--x:'+x*50+'%;--y:'+y*50+'%"></span>'
}
function grid(file,tile,c,label){
 return '<span class="pic tile '+c+'" role="img" aria-label="'+label+'" style="--img:url(cast'+file+'.jpg);--x:'+tile%6*20+'%;--y:'+Math.floor(tile/6)*20+'%"></span>'
}
function portrait(i,c='avatar',col=0){
 const d=dates[i],r=col&&d.routes[col-1];
 if(i<3)return pic(0,col,i,c,col?r.scene:d.name);
 return col?grid(7,r.photo,c,r.title):grid(Math.floor(d.photo/36),d.photo%36,c,d.name)
}
const prop=(i,c='full')=>pic(2,i,0,c,dates[i].alt);
const me=(i=state.face,c='avatar')=>grid(6,i*6+state.hair+state.beard*3,c,'Alex');
const logo='<div class="logo" aria-label="MisMatch">'+ico('broken')+'<span>Mis</span>Match</div>';
function btn(action,content,cls='',label='',more=''){return '<button type="button" class="'+cls+'" data-action="'+action+'" '+(label?'aria-label="'+label+'" ':'')+more+'>'+content+'</button>'}
const trophy=()=>btn('album',ico('album')+count()+'/'+total,'chip','Hall of Shame, '+count()+' of '+total+' endings');
const volume=()=>btn('volume',ico(state.sound?'sound':'silent'),'round',state.sound?'Mute sound':'Enable sound');
function notice(t){let n=$('#notice');n.textContent=t;n.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.className='',1900)}
function tone(type='tap'){
 if(!state.sound)return;
 try{
 ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
 if(ctx.state==='suspended')ctx.resume();
 const notes={tap:[530],pass:[310,235],match:[523,659,784,1046],in:[660,880],out:[830],fail:[440,349,293,207],win:[523,659,784,1046,1318]}[type];
 let t=ctx.currentTime;
 notes.forEach((hz,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),start=t+i*(type==='fail'?.125:.065),dur=type==='tap'?.055:type==='fail'?.32:.17;
 o.type=type==='fail'?'triangle':'sine';o.frequency.setValueAtTime(hz,start);if(type==='fail')o.frequency.exponentialRampToValueAtTime(hz*.82,start+dur);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.08,start+.008);g.gain.exponentialRampToValueAtTime(.0001,start+dur);
 o.connect(g).connect(ctx.destination);o.start(start);o.stop(start+dur+.01)})
 }catch{}
}
function later(ms,f){let e=epoch;setTimeout(()=>{if(e===epoch)f()},reduced?0:ms)}
function show(cls,html){
 epoch++;locked=false;currentView=cls;
 root.innerHTML='<section class="screen '+cls+'">'+html+'</section>'
}
function start(){
 route='start';
 show('start','<header>'+volume()+logo+trophy()+'</header><div class="studio"><h1>Your profile</h1><div class="hero"><div id="look"></div>'+btn('shuffle',ico('dice'),'round dice','Randomize appearance')+'</div><div class="identity">Alex, 27</div></div><div class="custom"><div class="field">Face</div><div class="looks" role="group" aria-label="Face"></div>'+options('hair','Hairstyle',['Buzz cut','Classic','Tousled'])+options('beard','Facial hair',['Clean-shaven','Beard'])+'</div>'+btn('go',ico('cards')+(state.cursor||state.matched.length?'Keep swiping':'Start swiping'),'primary'));
 selection()
}
function options(key,label,labels){
 return '<div class="field">'+label+'</div><div class="choices" role="group" aria-label="'+label+'">'+labels.map((s,i)=>btn(key+i,s)).join('')+'</div>'
}
function selection(){
 $('#look').innerHTML=me(state.face,'full');
 $('.looks').innerHTML=Array.from({length:6},(_,i)=>btn('face'+i,me(i,'full'),'look','Face '+(i+1))).join('');
 for(const key of ['face','hair','beard']){
 document.querySelectorAll('[data-action^="'+key+'"]').forEach((el,i)=>{el.classList.toggle('selected',i===state[key]);el.setAttribute('aria-pressed',String(i===state[key]))})
 }
 save()
}
const foundFor=i=>Number(2*i in state.found)+Number(2*i+1 in state.found);
function begin(){renderDeck()}
function card(i,under=false){
 let d=dates[i];return '<div class="card '+(under?'under':'top')+'" '+(under?'aria-hidden="true"':'')+'>'+portrait(i,'full face')+'<div class="bio"><h1>'+d.name+', '+d.age+ico('verified')+'</h1><p>'+d.bio+'</p><div class="where">'+ico('pin')+d.place+'</div></div>'+(under?'':'<span class="stamp">LIKE</span><span class="stamp skip">PASS</span>')+'</div>'
}
function renderDeck(){
 id=state.order[state.cursor];route='deck';
 show('deck','<header>'+btn('start',me(),'mini','Edit profile')+logo+trophy()+'</header><div class="stack">'+card(state.order[(state.cursor+1)%dates.length],true)+card(id)+'</div><div class="actions">'+btn('pass',ico('close'),'no','Pass')+btn('like',ico('heart'),'yes','Like '+dates[id].name)+'</div><div class="hint">'+(state.cursor+1)+' / '+dates.length+' &nbsp; · &nbsp; '+(profiles().includes(id)?'Already matched':profiles().length+' '+(profiles().length===1?'match':'matches'))+'</div>');
 bindSwipe()
}
function advance(){renderDeck()}
function swipe(right){
 if(currentView!=='deck'||locked)return;
 locked=true;let el=$('.top'),sign=right?1:-1;
 el.style.transition='transform .26s ease-in,opacity .27s';el.style.transform='translateX('+sign*146+'%) rotate('+sign*21+'deg)';el.style.opacity=0;
 $(right?'.top .stamp:not(.skip)':'.top .skip').style.opacity=1;
 const success=right&&!!dates[id].routes;
 if(success&&!profiles().includes(id))state.matched.push(id);
 state.cursor=(state.cursor+1)%dates.length;
 if(!state.cursor)state.order=newOrder();
 save();tone(success?'match':'pass');
 later(255,()=>{
  if(success)return chat();
  advance();
  if(right){
   const hint=$('.hint'),old=hint.innerHTML;
   hint.innerHTML='<strong>No match</strong> · Keep swiping';
   later(1100,()=>hint.innerHTML=old)
  }
 })
}
function bindSwipe(){
 let el=$('.top'),startX=null,dx=0;
 el.onpointerdown=e=>{if(locked||!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);startX=e.clientX;dx=0;el.style.transition='none'};
 el.onpointermove=e=>{if(startX===null||locked||!e.isPrimary)return;dx=e.clientX-startX;el.style.transform='translateX('+dx+'px) rotate('+dx*.052+'deg)';$('.top .stamp').style.opacity=Math.max(0,dx/75);$('.top .skip').style.opacity=Math.max(0,-dx/75)};
 function finish(cancel){if(startX===null||locked)return;startX=null;if(!cancel&&Math.abs(dx)>el.clientWidth*.19){swipe(dx>0);return}el.style.transition='transform .22s ease-out';el.style.transform='';$('.top .stamp').style.opacity=$('.top .skip').style.opacity='0'}
 el.onpointerup=e=>{if(e.isPrimary)finish(false)};el.onpointercancel=el.onlostpointercapture=()=>finish(true);
}
function bubble(s,mine=false){return '<div class="bubble'+(mine?' mine':'')+'">'+s+'</div>'}
function append(html){let box=$('.messages');box.insertAdjacentHTML('beforeend',html);box.scrollTop=box.scrollHeight}
function answers(){
 let d=dates[id],choices=phase===0?d.open.map(o=>o[0]):d.routes.map(r=>r.say);
 $('.options').innerHTML=phase===2?btn('reveal',ico('camera')+'See what happened','primary'):choices.map((c,i)=>btn('reply'+i,c,i?'outline':'primary')).join('');
}
function chat(){
 if(!profiles().includes(id))return begin();
 phase=0;let d=dates[id];
 show('chat','<header>'+btn('deck',ico('back'),'bare','Back to profiles')+portrait(id)+'<b class="contact">'+d.name+'<span class="dot"></span></b>'+volume()+'</header><div class="messages" aria-live="polite"><div class="matchArt">'+me(state.face,'')+portrait(id,'')+'<span class="linkHeart">'+ico('heart')+'</span></div><div class="match">'+ico('heart')+'You and '+d.name+' matched!</div>'+bubble(d.hi)+'</div><div class="options"></div>');
 answers()
}
function reply(i){
 if(locked||phase>=2)return;
 tone('out');let d=dates[id],first=phase===0;
 if(first){opening=i;$('.matchArt')?.remove()}else ending=i;
 locked=true;$('.options').innerHTML='';append(bubble(first?d.open[i][0]:d.routes[i].say,true)+'<div class="bubble typing"><i></i><i></i><i></i></div>');
 later(690,()=>{
 $('.typing').remove();append(bubble(first?d.open[i][1]:d.routes[i].text)+(first?(id<3?btn('zoom',prop(id),'attachment','Open photo'):'<div class="invitation">'+ico('pin')+'<div><small>Suggested date</small><b>'+d.place+'</b></div></div>'):''));
 tone('in');phase++;locked=false;answers()
 })
}
function reveal(){
 const key=id*2+ending;
 fresh=!(key in state.found);
 if(fresh)state.found[key]=opening;
 state.plays++;save();tone(fresh&&count()===total?'win':'fail');viewing=false;result()
}
function result(){
 const d=dates[id],r=d.routes[ending],complete=count()===total;
 let tag=viewing?'Collected':fresh?'New ending':'Seen before';
 show('result','<div class="outcome"><h1>DATE FAILED'+ico('broken')+'</h1><div class="polaroid">'+portrait(id,'',ending+1)+'<div class="row">'+r.title+'<span class="tag">'+ico('album')+tag+'</span></div></div></div><div class="punch"><h2>'+r.end[opening]+'</h2><p>'+r.tail+'</p></div><div class="ctas">'+btn(viewing?'returnAlbum':complete&&fresh?'album':'next',viewing?'Back to Hall of Shame':complete&&fresh?'All 40 found! View album':'Keep swiping','primary')+'<div class="row">'+btn('retry',ico('refresh')+'Try again','link')+(viewing||complete&&fresh?btn('next',ico('cards')+'Swipe','link'):trophy())+'</div></div>')
}
function album(restore=false){
 if(!restore){from=currentView;archiveY=0;lastScene={id,opening,ending,fresh,viewing}}
 let c=count(),s='<header>'+btn('leaveAlbum',ico('back'),'round','Back')+'<h1>Hall of Shame</h1><b>'+c+'/'+total+'</b></header><div class="progress">'+Array.from({length:total},(_,k)=>'<i class="'+(k<c?'got':'')+'"></i>').join('')+'</div><p>'+profiles().length+' / '+mutual.length+' matches · '+(c===total?'All endings found!':c+' endings found')+'</p>';
 if(!profiles().length)s+='<div class="empty">'+grid(7,35,'emptyPic','Broken heart')+'<h2>Your first match awaits</h2><p>Swipe right to like a profile. If she likes you back, her dates will appear here.</p></div>';
 profiles().slice().reverse().forEach(i=>{const d=dates[i];s+='<h2>'+portrait(i)+d.name+'<span>'+foundFor(i)+' / 2</span></h2><div class="pair">';
 d.routes.forEach((r,j)=>{let key=i*2+j,got=key in state.found;
 s+=btn('collect'+key,(got?portrait(i,'',j+1):'<span class="lock">'+ico('lock')+'</span>')+'<span class="caption">'+(got?r.title:'Try this date')+'</span>','collect',got?r.title:'Play '+d.name+'’s date')});
 s+='</div>'});
 show('album',s+btn('go','Keep swiping','primary')+btn('start','Edit profile','link'));$('.album').scrollTop=archiveY
}
function collect(key){
 if(!Number.isInteger(key)||!profiles().includes(key>>1))return;
 archiveY=$('.album').scrollTop;id=key>>1;ending=key%2;
 if(key in state.found){viewing=true;opening=state.found[key];fresh=false;result()}
 else{chat()}
}
root.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el||!root.contains(el))return;let a=el.dataset.action;
 if(locked&&a!=='deck'&&a!=='volume')return;
 if(a==='volume'){state.sound=!state.sound;save();el.outerHTML=volume();tone();return}
 if(a==='like'||a==='pass')return swipe(a==='like');
 if(a.startsWith('reply'))return reply(Number(a.slice(-1)));
 if(a==='reveal')return reveal();
 tone();
 if(a==='shuffle'){
  const k=(state.face*6+state.hair+state.beard*3+1+Math.floor(Math.random()*35))%36;
  state.face=Math.floor(k/6);state.hair=k%3;state.beard=k%6>=3?1:0;selection();return
 }
 if(/^(face|hair|beard)\d$/.test(a)){state[a.slice(0,-1)]=Number(a.at(-1));selection();return}
 if(a.startsWith('collect'))return collect(Number(a.slice(7)));
 switch(a){
 case 'start':start();break;
 case 'go':begin();break;
 case 'deck':renderDeck();break;
 case 'next':advance();break;
 case 'retry':chat();break;
 case 'album':album();break;
 case 'returnAlbum':album(true);break;
 case 'leaveAlbum':
 if(from==='result'&&lastScene){({id,opening,ending,fresh,viewing}=lastScene);result()}
 else if(from==='start')start();else renderDeck();
 break;
 case 'zoom':root.insertAdjacentHTML('beforeend',btn('unzoom',prop(id,'')+ico('close'),'preview','Close photo'));$('.preview').focus();break;
 case 'unzoom':el.remove();$('.attachment').focus();break;
 }
});
document.addEventListener('keydown',e=>{
 if(currentView==='deck'&&!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();swipe(e.key==='ArrowRight')}
 if(e.key==='Escape'){if($('.preview'))$('.preview').click();else if(currentView==='chat')renderDeck();else if(currentView==='album')$('[data-action="leaveAlbum"]').click();else if(currentView==='deck')start()}
});
start();
