(()=>{
const $=s=>document.querySelector(s),AI=MtaaAI,A=MtaaAudio;
const S=Object.assign({mode:'ai',diff:'normal',w:[0,0],streak:0,best:0,seen:0},JSON.parse(localStorage.getItem('mtaa.v2')||'{}'));
const save=()=>localStorage.setItem('mtaa.v2',JSON.stringify(S));
const field=$('#field'),svg=$('#lines'),st=$('#status');
let pos,turn,sel,over,busy,gid=0,starter=0;
const els=[[],[]],nodes=[];

// Build nodes and pieces
for(let i=0;i<9;i++){const n=document.createElement('button');n.className='node';n.dataset.n=i;n.setAttribute('aria-label','Spot '+(i+1));n.style.left=(i%3)*50+'%';n.style.top=Math.floor(i/3)*50+'%';field.appendChild(n);nodes.push(n);}
for(let p=0;p<2;p++)for(let i=0;i<3;i++){const e=document.createElement('div');e.className='pc hid';e.innerHTML='<div class="body '+(p?'cap':'stone')+'" data-i="'+i+'"></div>';field.appendChild(e);els[p].push(e);}

const at=(e,n)=>{e.style.left=(n%3)*50+'%';e.style.top=Math.floor(n/3)*50+'%';};
const board=()=>{const b=Array(9).fill(0);pos.forEach((a,p)=>a.forEach(n=>{b[n]=p+1;}));return b;};
const names=()=>S.mode==='ai'?['You (Stones)','AI (Caps)']:['Player 1 (Stones)','Player 2 (Caps)'];
const sound=p=>p?A.clink():A.thud();

function render(){
 const b=board(),human=!over&&!busy&&!(S.mode==='ai'&&turn===1);
 const tg=human&&sel!==null?AI.adj[sel].filter(i=>!b[i]):[];
 nodes.forEach((n,i)=>n.classList.toggle('t',tg.includes(i)));
 els.forEach((a,p)=>a.forEach((e,i)=>e.classList.toggle('sel',human&&sel!==null&&turn===p&&pos[p][i]===sel)));
 $('#b0').classList.toggle('on',!over&&turn===0);$('#b1').classList.toggle('on',!over&&turn===1);
 $('#s0').textContent=S.w[0];$('#s1').textContent=S.w[1];
 $('#streak').textContent=S.mode==='ai'?'Win streak: '+S.streak+'  |  Best: '+S.best:'';
 if(!over){const nm=names()[turn];
  st.textContent=busy?'AI is thinking…':sel===null?nm+': pick a piece to slide':tg.length?nm+': tap a glowing spot':nm+': that piece is blocked, pick another';}
}

function commit(m){
 const p=turn,i=pos[p].indexOf(m.from);
 pos[p][i]=m.to;at(els[p][i],m.to);setTimeout(()=>sound(p),220);sel=null;
 const w=AI.winLine(board());
 if(w)return finish(p,w);
 if(!AI.moves(board(),2-p).length)return finish(p,null); // opponent is blocked in: no space to move into
 turn=1-p;render();kick();
}

function kick(){
 if(over||S.mode!=='ai'||turn!==1)return;
 busy=true;render();const id=gid;
 setTimeout(()=>{if(id!==gid)return;const b=board(),m=S.diff==='hard'?AI.hard(b,2):AI.normal(b,2);busy=false;if(m)commit(m);},S.diff==='hard'?400:650);
}

function finish(p,w){
 over=true;sel=null;S.w[p]++;
 if(S.mode==='ai'){S.streak=p===0?S.streak+1:0;S.best=Math.max(S.best,S.streak);}
 save();
 if(w){
  const l=document.createElementNS('http://www.w3.org/2000/svg','line'),a=w[0],c=w[2];
  l.setAttribute('x1',a%3*50);l.setAttribute('y1',Math.floor(a/3)*50);l.setAttribute('x2',c%3*50);l.setAttribute('y2',Math.floor(c/3)*50);l.setAttribute('class','win');svg.appendChild(l);
 }
 els[p].forEach((e,i)=>{if(!w||w.includes(pos[p][i]))e.classList.add('glow');});
 setTimeout(()=>{A.win();confetti();},250);
 render();
 st.textContent='🏆 '+names()[p]+(w?' wins!':' wins: the opponent has no space to move!')+' Tap NEW GAME to play again.';
 $('#resetBtn').classList.add('go');
}

function go(n){
 const b=board();
 if(b[n]===turn+1){sel=sel===n?null:n;A.tick();render();return;}
 if(sel!==null&&!b[n]&&AI.adj[sel].includes(n))commit({from:sel,to:n});
 else{sel=null;render();}
}

function reset(){
 if(over)starter=1-starter;
 gid++;pos=AI.START.map(a=>a.slice());turn=starter;sel=null;over=false;busy=false;
 svg.querySelector('.win')?.remove();$('#resetBtn').classList.remove('go');
 els.forEach((a,p)=>a.forEach((e,i)=>{
  e.className='pc hid';e.style.transition='none';at(e,pos[p][i]);void e.offsetWidth;e.style.transition='';
  setTimeout(()=>{e.classList.remove('hid');e.classList.add('drop');setTimeout(()=>e.classList.remove('drop'),300);},(p*3+i)*70);
 }));
 render();kick();
}

function confetti(){
 const c=$('#fx'),x=c.getContext('2d'),cols=['#e8b923','#c0392b','#2e8b57','#fff','#d98b3a'];
 c.width=innerWidth;c.height=innerHeight;
 const ps=Array.from({length:150},()=>({x:innerWidth/2,y:innerHeight*.4,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,r:Math.random()*6+3,c:cols[Math.floor(Math.random()*5)],a:Math.random()*6,l:1}));
 (function f(){
  x.clearRect(0,0,c.width,c.height);let alive=0;
  ps.forEach(q=>{q.vy+=.35;q.x+=q.vx;q.y+=q.vy;q.a+=.2;q.l-=.007;
   if(q.l>0&&q.y<c.height){alive++;x.save();x.globalAlpha=q.l;x.translate(q.x,q.y);x.rotate(q.a);x.fillStyle=q.c;x.fillRect(-q.r,-q.r/2,q.r*2,q.r);x.restore();}});
  if(alive)requestAnimationFrame(f);else x.clearRect(0,0,c.width,c.height);
 })();
}

function seg(id,key){
 const g=$(id),sync=()=>g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S[key]));
 sync();
 g.onclick=e=>{const b=e.target.closest('button');if(!b)return;S[key]=b.dataset.v;save();sync();$('#diffSeg').classList.toggle('hidden',S.mode!=='ai');reset();};
}

// Wire up
field.addEventListener('click',e=>{const n=e.target.closest('.node');if(n&&!over&&!busy)go(+n.dataset.n);});
field.addEventListener('mouseover',e=>{if(e.target.classList.contains('t'))A.tick();});
$('#resetBtn').onclick=reset;
const how=$('#howBtn');if(!S.seen)how.classList.add('hint');
how.onclick=()=>{$('#how').showModal();how.classList.remove('hint');S.seen=1;save();};
const mute=$('#muteBtn');mute.textContent=A.muted?'🔇':'🔊';
mute.onclick=()=>{mute.textContent=A.toggle()?'🔇':'🔊';};
seg('#modeSeg','mode');seg('#diffSeg','diff');
$('#diffSeg').classList.toggle('hidden',S.mode!=='ai');
reset();
})();
