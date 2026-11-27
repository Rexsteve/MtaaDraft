// Zero-asset Web Audio synth: stone thud, bottle-cap clink, hover tick, victory fanfare.
const MtaaAudio=(()=>{
let c,muted=localStorage.getItem('mtaa.mute')==='1';
const ctx=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;c=new A();}if(c.state==='suspended')c.resume();return c;};
const env=(g,t,d,v)=>{g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+0.004+d);};
function tone(f,type,t,d,v,f2){const a=c,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,d,v);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+0.05);}
function noise(t,d,v,freq){const a=c,n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=freq;env(g,t,d,v);s.connect(f).connect(g).connect(a.destination);s.start(t);}
const play=fn=>{if(muted)return;const a=ctx();if(a)fn(a.currentTime);};
return{
 thud:()=>play(t=>{tone(140,'sine',t,.18,.9,45);noise(t,.08,.4,500);}),
 clink:()=>play(t=>{[2480,3730,5210,6890].forEach((f,i)=>tone(f*(1+Math.random()*.01),'sine',t,.32-i*.05,.16/(i+1)));noise(t,.03,.15,9000);}),
 tick:()=>play(t=>tone(1200,'triangle',t,.04,.07)),
 win:()=>play(t=>[523,659,784,1047,1319].forEach((f,i)=>{tone(f,'triangle',t+i*.11,.5,.22);tone(f*2,'sine',t+i*.11,.4,.06);})),
 get muted(){return muted;},
 toggle(){muted=!muted;localStorage.setItem('mtaa.mute',muted?'1':'0');return muted;}
};})();
