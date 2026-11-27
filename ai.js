// Board graph, rules helpers, Normal (heuristic) AI and Hard (exact minimax solve) AI.
// Board = array of 9: 0 empty, 1 stones, 2 caps. Nodes: 0 1 2 / 3 4 5 / 6 7 8.
const MtaaAI=(()=>{
const adj=[[1,3,4],[0,2,4],[1,5,4],[0,6,4],[0,1,2,3,5,6,7,8],[2,8,4],[3,7,4],[6,8,4],[5,7,4]];
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
// Each side starts lined up on one edge: stones on the bottom row, caps on the top row.
// A player's own starting edge never counts as a win for them (no sliding out and back in);
// the opposite edge does. Solved as a perfect-play draw from either side, so the start is fair.
const START=[[6,7,8],[0,1,2]];
const HOME={1:'678',2:'012'};
const winLine=b=>lines.find(l=>{const o=b[l[0]];return o&&o===b[l[1]]&&o===b[l[2]]&&l.join('')!==HOME[o];})||null;
function moves(b,p){const m=[];for(let i=0;i<9;i++)if(b[i]===p)for(const j of adj[i])if(!b[j])m.push({from:i,to:j});return m;}
function apply(b,m,p){const n=b.slice();n[m.from]=0;n[m.to]=p;return n;}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const key=(b,t)=>b.join('')+t;

// Normal: take a win, block a win (most of the time), else lean to centre/corners with some randomness.
function normal(b,p){
 const o=3-p,ms=moves(b,p);if(!ms.length)return null;
 const wins=ms.filter(m=>winLine(apply(b,m,p)));if(wins.length)return pick(wins);
 const safe=ms.filter(m=>{const nb=apply(b,m,p);return !moves(nb,o).some(n=>winLine(apply(nb,n,o)));});
 const pool=safe.length&&Math.random()>.12?safe:ms;
 const ranked=pool.map(m=>({m,w:1+(m.to===4?3:[0,2,6,8].includes(m.to)?1.5:0)+Math.random()*2})).sort((x,y)=>y.w-x.w);
 return (Math.random()<.25&&ranked[1]?ranked[1]:ranked[0]).m;}

// Hard: solve every position once (about 3,400) by backward induction. T maps "board+sideToMove" to
// {v:'W'|'L', d:plies}. A side that has no move, or faces a finished line, has lost. Missing key = draw.
// This is full-depth minimax with depth scoring (fastest win, longest resistance), so it never errs.
let T=null;
function solve(){
 if(T)return T;
 T=new Map();const pred=new Map(),cnt=new Map(),q=[];
 for(let m=0;m<512;m++){
  const idx=[];for(let i=0;i<9;i++)if(m>>i&1)idx.push(i);if(idx.length!==6)continue;
  for(let s=0;s<64;s++){
   const st=idx.filter((_,k)=>s>>k&1);if(st.length!==3)continue;
   const b=Array(9).fill(0);idx.forEach(i=>b[i]=st.includes(i)?1:2);
   for(const t of[1,2]){
    const k=key(b,t),ms=winLine(b)?[]:moves(b,t);
    if(!ms.length){T.set(k,{v:'L',d:0});q.push(k);continue;}
    cnt.set(k,ms.length);
    ms.forEach(m=>{const sk=key(apply(b,m,t),3-t);(pred.get(sk)||pred.set(sk,[]).get(sk)).push(k);});
   }}}
 for(let h=0;h<q.length;h++){
  const k=q[h],{v,d}=T.get(k);
  for(const p of pred.get(k)||[]){
   if(T.has(p))continue;
   if(v==='L'){T.set(p,{v:'W',d:d+1});q.push(p);}
   else{const c=cnt.get(p)-1;cnt.set(p,c);if(!c){T.set(p,{v:'L',d:d+1});q.push(p);}}
  }}
 return T;}
function hard(b,p){
 const ms=moves(b,p);if(!ms.length)return null;
 const t=solve();let best=[],bs=-1e9;
 for(const m of ms){
  const n=apply(b,m,p),r=t.get(key(n,3-p));let s=0;
  if(r)s=r.v==='L'?1000-r.d:-1000+r.d;                 // forced win (fast) / forced loss (slow)
  else for(const o of moves(n,3-p)){const x=t.get(key(apply(n,o,3-p),p));if(x&&x.v==='W')s++;} // drawing: set traps
  if(s>bs){bs=s;best=[m];}else if(s===bs)best.push(m);
 }
 return pick(best);}
return{adj,lines,START,winLine,moves,apply,normal,hard};
})();