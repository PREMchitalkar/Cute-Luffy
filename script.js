'use strict';
const canvas=document.querySelector('#captain'), ctx=canvas.getContext('2d');
const W=480,H=440, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById(id);
const ink='#52352b',skin='#ffc99c',shade='#eea477',hair='#342d2c';
let pointer={x:240,y:210}, hat={x:0,y:0}, drag=null, state='happy', until=0, bounceAt=-10000;
let friends=25,fullness=20,snacks=0,sound=false,audio,particles=[],nextBlink=performance.now()+2400,blinkEnd=0;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
resize();window.addEventListener('resize',resize);
function path(d,fill,stroke=ink,width=3.3){const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}}
function oval(x,y,rx,ry,fill,stroke=null,line=3.3,rotation=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
function line(d,color=ink,w=3){path(d,null,color,w)}
function hatDraw(){
 ctx.save();ctx.translate(hat.x,hat.y);
 oval(240,105,144,34,'#d4a14c',ink,4);
 path('M127 103 Q125 31 181 17 Q239 -4 297 19 Q348 35 351 103 Q240 131 127 103Z','#ffd075',ink,4);
 path('M133 64 Q138 27 184 16 Q218 7 247 13 Q185 22 172 65Z','#ffe39b',null);
 path('M128 79 Q239 105 351 79 L351 104 Q245 136 127 104Z','#d95a49',ink,3.5);
 path('M131 83 Q239 109 349 83',null,'#f3886d',3);
 oval(240,113,153,23,'#f9c765',ink,4);
 line('M103 111 Q240 137 378 111','#d79b48',2);
 for(let i=0;i<10;i++){let x=165+i*16;line('M'+x+' 26 l-5 12','#e5ae50',1.5)}
 for(let i=0;i<12;i++){let x=115+i*22;line('M'+x+' 115 l9 3','#c9964b',1.2)}
 ctx.restore();
}
function drawEye(x,y,blink,expression){
 const closed=blink||expression==='laugh'||expression==='love';
 if(closed){line('M'+(x-17)+' '+(y+5)+' Q'+x+' '+(y-16)+' '+(x+17)+' '+(y+5),ink,5);return}
 oval(x,y,27,32,'#fffdf4',ink,3.7);
 let dx=pointer.x-x,dy=pointer.y-y,dist=Math.hypot(dx,dy),r=Math.min(8,dist*.045);
 let px=x+(dist?dx/dist*r:0),py=y+(dist?dy/dist*r:0);
 oval(px,py,15,20,'#302b2a');oval(px-5,py-8,6,7,'#fff');oval(px+6,py+8,3,3,'#fff0db');
}
function character(t){
 let idle=reduced?0:Math.sin(t/730)*3.7;
 let elapsed=t-bounceAt;
 let jump=(reduced||elapsed>650)?0:-Math.sin(elapsed/650*Math.PI)*18;
 let bob=idle+jump;
 oval(240,407,104,13,'#87644033');
 ctx.save();ctx.translate(0,bob);
 // boots and cuffed shorts
 oval(194,393,35,17,'#9e6a3e',ink,3.8,-.12);oval(286,393,35,17,'#9e6a3e',ink,3.8,.12);
 path('M174 379 Q193 367 212 381 L210 394 Q191 402 174 390Z',skin,ink,3);
 path('M268 381 Q287 367 306 379 L306 390 Q289 402 270 394Z',skin,ink,3);
 path('M174 330 Q240 340 307 330 L310 375 Q289 384 264 375 L239 349 L216 375 Q191 385 171 375Z','#559cb9',ink,3.7);
 path('M172 361 Q194 367 221 362 L216 376 Q190 382 171 376Z','#d9e7da',ink,2.5);
 path('M261 362 Q287 367 309 361 L309 376 Q286 383 266 376Z','#d9e7da',ink,2.5);
 // arms
 path('M179 271 Q153 266 143 286 L122 315 Q107 325 119 338 Q133 351 148 334 L180 305Z',skin,ink,4);
 path('M301 271 Q327 268 337 286 L358 315 Q373 325 361 338 Q347 351 332 334 L300 305Z',skin,ink,4);
 line('M121 323 Q128 319 134 325 M359 323 Q352 319 346 325','#b56e56',2);
 // vest and torso
 path('M175 266 Q207 254 240 262 Q273 254 305 266 L315 332 Q283 351 242 344 Q199 351 165 332Z','#d95746',ink,4);
 path('M218 263 L240 283 L263 263 L254 330 L226 330Z',skin,ink,2.5);
 path('M233 298 l15 15 M248 298 l-15 15',null,'#c77d65',2.5);
 path('M175 275 Q181 288 181 324 L170 329 M302 275 Q298 299 303 325',null,'#a64035',3);
 oval(273,325,4,4,'#ffdc79',ink,1.6);oval(277,305,4,4,'#ffdc79',ink,1.6);
 // ears and spiky hair silhouette
 oval(119,189,25,34,skin,ink,4,-.13);oval(361,189,25,34,skin,ink,4,.13);
 line('M109 183 Q123 172 128 194 M371 183 Q357 172 352 194','#c67f5a',3);
 path('M116 163 Q100 112 138 79 Q174 47 241 52 Q316 53 349 95 Q367 112 364 165 L345 196 L132 195Z',hair,ink,4);
 // face
 path('M135 126 Q164 100 240 101 Q316 101 345 126 L350 187 Q350 235 321 260 Q287 285 240 285 Q190 285 159 260 Q131 235 130 187Z',skin,ink,4);
 path('M137 218 Q165 269 239 270 Q316 269 344 218 Q333 280 240 285 Q149 280 137 218Z',shade,null);
 // cheeks
 oval(162,218,25,13,'#ef937e',null,0,-.12);oval(318,218,25,13,'#ef937e',null,0,.12);
 for(let i=0;i<3;i++){line('M'+(150+i*9)+' 216 l3 -4','#df806d',1.5);line('M'+(308+i*9)+' 216 l3 -4','#df806d',1.5)}
 // bangs
 path('M132 131 Q124 90 174 76 L306 76 Q354 91 352 139 L335 163 L326 126 L303 148 L292 115 L262 156 L258 116 L222 145 L222 116 L187 157 L184 124 L158 151 L157 124 L134 165Z',hair,ink,3.3);
 line('M167 105 Q212 76 257 89 M279 90 Q317 93 335 113','#62504a',4);
 // brows
 line('M162 167 Q179 157 194 165 M286 165 Q303 157 319 167',ink,4);
 let expression=state;
 drawEye(184,187,t<blinkEnd,expression);drawEye(296,187,t<blinkEnd,expression);
 line('M234 207 Q241 211 246 207', '#b36f50',2.7);
 // original tiny cheek freckle pattern instead of copying official art
 line('M311 224 l17 -5 M316 218 l3 8 M323 216 l3 8','#8e554b',2);
 if(expression==='eating'){
   oval(240,242,24,20,'#8f4539',ink,3);
   oval(240,248,13,7,'#ea8f82');
 }else if(expression==='surprise'){
   oval(240,243,11,17,'#873c36',ink,3);
 }else{
   path('M193 230 Q240 244 287 230 Q282 270 240 271 Q198 270 193 230Z','#773d38',ink,3.5);
   path('M196 233 Q240 243 284 233 L281 244 Q240 252 199 244Z','#fff9e9',null);
   path('M218 264 Q240 248 262 264 Q240 274 218 264Z','#ed8b80',null);
 }
 // moveable hat drawn above the hair
 hatDraw();
 ctx.restore();
}
function render(t){
 if(t>=nextBlink){blinkEnd=t+120;nextBlink=t+2400+Math.random()*2500}
 if(until&&t>until){state='happy';until=0;$('mood').textContent='Happy'}
 ctx.clearRect(0,0,W,H);character(t);
 particles=particles.filter(p=>t-p.start<1300);
 for(const p of particles){let a=(t-p.start)/1300;ctx.globalAlpha=1-a;ctx.font=(24+a*8)+'px Arial';ctx.fillText(p.emoji,p.x+p.dx*a,p.y-a*110);ctx.globalAlpha=1}
 requestAnimationFrame(render)
}
requestAnimationFrame(render);
function point(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
document.addEventListener('pointermove',e=>{pointer=point(e)});
canvas.addEventListener('pointerdown',e=>{
 let p=point(e),hx=p.x-hat.x,hy=p.y-hat.y;
 if(hx>85&&hx<395&&hy>5&&hy<138){drag={id:e.pointerId,x:p.x-hat.x,y:p.y-hat.y};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';react('surprise','Hey, that’s my lucky hat!','Surprised',0,'✦')}
 else if(p.x>95&&p.x<385&&p.y>75&&p.y<411){perform('pat')}
});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;let p=point(e);hat.x=clamp(p.x-drag.x,-105,105);hat.y=clamp(p.y-drag.y,-10,276);$('hatReset').classList.add('visible')});
function release(e){if(!drag||drag.id!==e.pointerId)return;drag=null;canvas.style.cursor='grab';if(Math.abs(hat.x)<14&&Math.abs(hat.y)<14)resetHat()}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
function resetHat(){hat={x:0,y:0};$('hatReset').classList.remove('visible')}
$('hatReset').addEventListener('click',()=>{resetHat();react('happy','Thanks for keeping my hat safe!','Happy',0,'✦')});
function burst(emoji,n=6){if(reduced)return;let now=performance.now();for(let i=0;i<n;i++)particles.push({emoji,x:160+Math.random()*160,y:230+Math.random()*75,dx:(Math.random()-.5)*150,start:now})}
function play(notes){if(!sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});notes.forEach((freq,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.2)})}catch{}}
function update(){friends=clamp(friends,0,100);fullness=clamp(fullness,0,100);$('friendValue').textContent=friends+'%';$('friendBar').style.width=friends+'%';$('foodValue').textContent=fullness+'%';$('foodBar').style.width=fullness+'%';$('snackCount').textContent=snacks}
function react(expression,message,mood,n=5,emoji='♡'){state=expression;until=performance.now()+2400;bounceAt=performance.now();$('speech').textContent=message;$('mood').textContent=mood;burst(emoji,n)}
function perform(action){
 switch(action){
 case 'feed':snacks++;fullness+=15;friends+=5;react('eating',fullness>=100?'A full belly! Time for a nap.':'Mmm! Another snack, please!','Yummy',7,'🍖');play([440,587,659]);break;
 case 'pat':friends+=10;react('love','You’re the best crewmate!','Loved',7,'♥');play([523,659,784]);break;
 case 'tickle':friends+=7;react('laugh','Hehehe! That tickles!','Giggly',8,'✦');play([740,587,880,659]);break;
 case 'adventure':friends+=8;fullness-=8;react('surprise','The ocean is calling! Let’s sail!','Excited',9,'★');play([392,523,659,784]);break;
 }update()
}
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>perform(b.dataset.action)));
$('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').querySelector('span').textContent=sound?'Sound on':'Sound off';if(sound)play([523,659])});
$('reset').addEventListener('click',()=>{friends=25;fullness=20;snacks=0;particles=[];resetHat();state='happy';until=0;$('speech').textContent='Let’s go on an adventure! ✦';$('mood').textContent='Happy';update()});
update();
