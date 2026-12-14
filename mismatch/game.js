"use strict";
const $=s=>document.querySelector(s), root=$('#game');
const paths={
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
 play:'<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',
 camera:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>'
};
function ico(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+paths[k]+'</svg>'}
const total=dates.length*2, storageKey='belovida.mismatch.v1', reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let state={player:0,pref:2,sound:true,found:{},plays:0};
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
let saved=true, lastScene=null;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{if(saved)notice('Progress lasts for this session only.');saved=false}}
const count=()=>Object.keys(state.found).length, names=['Alex','Liv'];
let currentView='',route='start',id=0,opening=0,ending=0,deck=[],phase=0,epoch=0,locked=false,fresh=false,from='start',archiveY=0,viewing=false,toastTimer,ctx,voiceOn=false;
const sheet=['coast','city','scenes'];
function pic(file,x,y,cls,alt=''){
 return '<span class="pic '+cls+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+' style="--img:url('+sheet[file]+'.jpg);--x:'+x*50+'%;--y:'+y*50+'%"></span>'
}
const portrait=(i,c='avatar',col=0)=>pic(Math.floor(i/3),col,i%3,c,col?dates[i].routes[col-1].scene:dates[i].name);
const prop=(i,c='full')=>pic(2,i%3,Math.floor(i/3),c,dates[i].alt);
const me=(i=state.player,c='avatar')=>pic(2,i,2,c,names[i]);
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
function stopVoice(){if(voiceOn){window.speechSynthesis?.cancel();voiceOn=false}}
function show(cls,html){
 epoch++;locked=false;currentView=cls;stopVoice();
 root.innerHTML='<section class="screen '+cls+'">'+html+'</section>'
}
function start(){
 route='start';
 show('start','<header>'+volume()+trophy()+'</header>'+logo+'<p class="slogan">Perfect matches. Terrible dates.</p><h1 class="who">Who’s swiping?</h1><div class="players" role="group" aria-label="Play as">'+names.map((n,i)=>btn('player'+i,me(i,'full')+'<span class="check">'+ico('check')+'</span><span class="label">'+n+'<small>'+(i?'26 · She/her':'27 · He/him')+'</small></span>','person','Play as '+n)).join('')+'</div><div class="prefs"><p>Show me</p><div class="segments" role="group" aria-label="Show me">'+['Women','Men','Everyone'].map((n,i)=>btn('pref'+i,n)).join('')+'</div></div>'+btn('go',ico('cards')+(state.plays?'Keep swiping':'Start swiping'),'primary'));
 selection();
}
function selection(){
 for(let s of ['player','pref'])document.querySelectorAll('[data-action^="'+s+'"]').forEach((el,i)=>{el.classList.toggle('selected',i===state[s]);el.setAttribute('aria-pressed',String(i===state[s]))});
}
const foundFor=i=>Number(2*i in state.found)+Number(2*i+1 in state.found);
function begin(){
 let order=state.player?[3,0,4,1,5,2]:[0,3,1,4,2,5];
 deck=order.filter(i=>state.pref===2||Math.floor(i/3)===state.pref).sort((a,b)=>foundFor(a)-foundFor(b));
 renderDeck();
}
function card(i,under=false){
 let d=dates[i];return '<div class="card '+(under?'under':'top')+'" '+(under?'aria-hidden="true"':'')+'>'+portrait(i,'full face')+'<div class="bio"><h1>'+d.name+', '+d.age+ico('verified')+'</h1><p>'+d.bio+'</p><div class="where">'+ico('pin')+d.place+'</div></div>'+(under?'':'<span class="stamp">LIKE</span><span class="stamp skip">PASS</span>')+'</div>'
}
function renderDeck(){
 id=deck[0];route='deck';
 show('deck','<header>'+btn('start',me(),'mini','Change player or preferences')+logo+trophy()+'</header><div class="stack">'+card(deck[1],true)+card(id)+'</div><div class="actions">'+btn('pass',ico('close'),'no','Pass')+btn('like',ico('heart'),'yes','Like '+dates[id].name)+'</div><div class="hint">'+(foundFor(id)?foundFor(id)+' of 2 endings found with '+dates[id].name:'Swipe right to match or left to pass')+'</div>');
 bindSwipe()
}
function advance(){if(deck[0]===id)deck.push(deck.shift());renderDeck()}
function swipe(right){
 if(currentView!=='deck'||locked)return;
 locked=true;let el=$('.top'),sign=right?1:-1;
 el.style.transition='transform .26s ease-in,opacity .27s';el.style.transform='translateX('+sign*146+'%) rotate('+sign*21+'deg)';el.style.opacity=0;
 $(right?'.top .stamp:not(.skip)':'.top .skip').style.opacity=1;
 tone(right?'match':'pass');
 later(255,()=>right?chat():advance())
}
function bindSwipe(){
 let el=$('.top'),startX=null,dx=0;
 el.onpointerdown=e=>{if(locked||!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);startX=e.clientX;dx=0;el.style.transition='none'};
 el.onpointermove=e=>{if(startX===null||locked||!e.isPrimary)return;dx=e.clientX-startX;el.style.transform='translateX('+dx+'px) rotate('+dx*.052+'deg)';$('.top .stamp').style.opacity=Math.max(0,dx/75);$('.top .skip').style.opacity=Math.max(0,-dx/75)};
 function finish(cancel){if(startX===null||locked)return;startX=null;if(!cancel&&Math.abs(dx)>el.clientWidth*.19){swipe(dx>0);return}el.style.transition='transform .22s ease-out';el.style.transform='';$('.top .stamp').style.opacity=$('.top .skip').style.opacity='0'}
 el.onpointerup=e=>{if(e.isPrimary)finish(false)};el.onpointercancel=el.onlostpointercapture=()=>finish(true);
}
function bubble(s,mine=false){return '<div class="bubble'+(mine?' mine':'')+'">'+s+'</div>'}
function note(){
 return btn('voice',ico('play')+'<span class="wave">'+[7,12,18,10,21,25,14,10,16,9,21,25,15,6,10,17,12,6,14,19,9,6].map(h=>'<i style="height:'+h+'px"></i>').join('')+'</span><small>Voice note</small>','voice','Play voice note and show transcript')
}
function playVoice(el){
 let d=dates[id],synth=window.speechSynthesis;
 if(!$('.transcript'))el.insertAdjacentHTML('afterend','<div class="bubble transcript">'+d.voice+'</div>');
 if(!synth||!window.SpeechSynthesisUtterance||!state.sound){if(!state.sound)notice('Sound is off. Transcript shown.');return}
 stopVoice();let msg=new SpeechSynthesisUtterance(d.voice);msg.lang='en-US';
 let voices=synth.getVoices().filter(v=>v.lang.startsWith('en'));
 let suited=voices.find(v=>(id<3?/samantha|zira|victoria|susan|karen|female/i:/david|alex|daniel|mark|fred|guy/i).test(v.name));
 if(suited||voices.length)msg.voice=suited||voices[id%voices.length];
 msg.pitch=id<3?1.1:.92;msg.rate=1.03;voiceOn=true;msg.onend=msg.onerror=()=>voiceOn=false;synth.speak(msg)
}
function append(html){let box=$('.messages');box.insertAdjacentHTML('beforeend',html);box.scrollTop=box.scrollHeight}
function answers(){
 let d=dates[id],choices=phase===0?d.open.map(o=>o[0]):d.routes.map(r=>r.say);
 $('.options').innerHTML=phase===2?btn('reveal',ico('camera')+'See what happened','primary'):choices.map((c,i)=>btn('reply'+i,c,i?'outline':'primary')).join('');
}
function chat(){
 phase=0;let d=dates[id];
 show('chat','<header>'+btn('deck',ico('back'),'bare','Back to profiles')+portrait(id)+'<b class="contact">'+d.name+'<span class="dot"></span></b>'+volume()+'</header><div class="messages" aria-live="polite"><div class="matchArt">'+me(state.player,'')+portrait(id,'')+'<span class="linkHeart">'+ico('heart')+'</span></div><div class="match">'+ico('heart')+'You and '+d.name+' matched!</div>'+bubble(d.hi)+note()+'</div><div class="options"></div>');
 answers()
}
function reply(i){
 if(locked||phase>=2)return;
 stopVoice();tone('out');let d=dates[id],first=phase===0;
 if(first){opening=i;$('.matchArt')?.remove()}else ending=i;
 locked=true;$('.options').innerHTML='';append(bubble(first?d.open[i][0]:d.routes[i].say,true)+'<div class="bubble typing"><i></i><i></i><i></i></div>');
 later(690,()=>{
 $('.typing').remove();append(bubble(first?d.open[i][1]:d.routes[i].text)+(first?btn('zoom',prop(id),'attachment','Open photo'):''));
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
 show('result','<div class="outcome"><h1>DATE FAILED'+ico('broken')+'</h1><div class="polaroid">'+portrait(id,'',ending+1)+'<div class="row">'+r.title+'<span class="tag">'+ico('album')+tag+'</span></div></div></div><div class="punch"><h2>'+r.end[opening]+'</h2><p>'+r.tail+'</p></div><div class="ctas">'+btn(viewing?'returnAlbum':complete&&fresh?'album':'next',viewing?'Back to Hall of Shame':complete&&fresh?'All 12 found! View album':'Keep swiping','primary')+'<div class="row">'+btn('retry',ico('refresh')+'Try again','link')+(viewing||complete&&fresh?btn('next',ico('cards')+'Swipe','link'):trophy())+'</div></div>')
}
function album(restore=false){
 if(!restore){from=currentView;archiveY=0;lastScene={id,opening,ending,fresh,viewing}}
 let c=count(),s='<header>'+btn('leaveAlbum',ico('back'),'round','Back')+'<h1>Hall of Shame</h1><b>'+c+'/'+total+'</b></header><div class="progress">'+Array.from({length:total},(_,k)=>'<i class="'+(k<c?'got':'')+'"></i>').join('')+'</div><p>'+(c===total?'Forever single! Every disaster collected.':'Tap a locked photo to try that date.')+'</p>';
 dates.forEach((d,i)=>{s+='<h2>'+portrait(i)+d.name+'<span>'+foundFor(i)+' / 2</span></h2><div class="pair">';
 d.routes.forEach((r,j)=>{let key=i*2+j,got=key in state.found;
 s+=btn('collect'+key,(got?portrait(i,'',j+1):'<span class="lock">'+ico('lock')+'</span>')+'<span class="caption">'+(got?r.title:'Try this date')+'</span>','collect',got?r.title:'Play '+d.name+'’s date')});
 s+='</div>'});
 show('album',s+btn('go','Keep swiping','primary'));$('.album').scrollTop=archiveY
}
function collect(key){
 archiveY=$('.album').scrollTop;id=key>>1;ending=key%2;
 if(key in state.found){viewing=true;opening=state.found[key];fresh=false;result()}
 else{prepareReplay();chat()}
}
function prepareReplay(){
 if(deck.length===0)deck=(state.pref===0?[0,1,2]:state.pref===1?[3,4,5]:[0,3,1,4,2,5]);
 if(deck.includes(id))deck=[id,...deck.filter(k=>k!==id)]
}
root.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el||!root.contains(el))return;let a=el.dataset.action;
 if(locked&&a!=='deck'&&a!=='volume')return;
 if(a==='volume'){state.sound=!state.sound;if(!state.sound)stopVoice();save();el.outerHTML=volume();tone();return}
 if(a==='like'||a==='pass')return swipe(a==='like');
 if(a.startsWith('reply'))return reply(Number(a.slice(-1)));
 if(a==='voice')return playVoice(el);
 if(a==='reveal')return reveal();
 tone();
 if(a.startsWith('player')||a.startsWith('pref')){let key=a.slice(0,-1);state[key]=Number(a.slice(-1));deck=[];selection();save();return}
 if(a.startsWith('collect'))return collect(Number(a.slice(7)));
 switch(a){
 case 'start':start();break;
 case 'go':begin();break;
 case 'deck':renderDeck();break;
 case 'next':deck.length?advance():begin();break;
 case 'retry':prepareReplay();chat();break;
 case 'album':album();break;
 case 'returnAlbum':album(true);break;
 case 'leaveAlbum':
 if(from==='result'&&lastScene){({id,opening,ending,fresh,viewing}=lastScene);result()}
 else if(from==='start')start();else if(deck.length)renderDeck();else begin();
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
