'use strict';
let audioCtx,master,engine,wail,skid,blades,mute=false,radio=1,beat=0,nextBeat=0,noiseBuffer;
function startSound(){
 if(!window.AudioContext)return;
 if(audioCtx){if(audioCtx.state==='suspended')audioCtx.resume();return}
 audioCtx=new AudioContext();
 master=audioCtx.createGain();master.gain.value=.36;master.connect(audioCtx.destination);
 const sustained=(type,filter)=>{
  let osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),f=audioCtx.createBiquadFilter();
  osc.type=type;f.frequency.value=filter;gain.gain.value=0;osc.connect(f).connect(gain).connect(master);osc.start();
  return {osc,gain,f}
 };
 blades=sustained('sawtooth',149);engine=sustained('sawtooth',200);wail=sustained('triangle',1700);skid=sustained('sawtooth',1500);
 noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate*1.5,audioCtx.sampleRate);
 let data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
}
function tone(f,end,len,vol,type='sine',delay=0){
 if(!audioCtx||mute)return;
 let t=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(master);o.start(t);o.stop(t+len+.01)
}
function noise(hz,len,vol,delay=0){
 if(!audioCtx||mute)return;
 let t=audioCtx.currentTime+delay,o=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();
 o.buffer=noiseBuffer;f.type='bandpass';f.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(f).connect(g).connect(master);o.start(t);o.stop(t+len)
}
function chime(win=false){
 let ns=win?[330,415,494,622,659,830,988,1318]:[554,830,1108];
 ns.forEach((n,i)=>tone(n,n,.42,.24,'triangle',i*.092))
}
function soundFrame(){
 if(!audioCtx)return;
 let t=audioCtx.currentTime;
 master.gain.setTargetAtTime(mute||paused?0:.4,t,.045);
 if(mute||paused)return;
 let speed=ride?abs(ride.v):0;
 blades.osc.frequency.value=49+sin(time*7)*4;
 blades.gain.gain.setTargetAtTime(heli.visible?.123*(.62+sin(time*62)*.38):0,t,.014);
 engine.gain.gain.setTargetAtTime(ride?.095+speed*.002:0,t,.06);
 engine.osc.frequency.setTargetAtTime(43+(speed%13)*4.1+speed*1.7+(boosting?45:0),t,.06);
 engine.f.frequency.setTargetAtTime(215+speed*10,t,.1);
 let nearest=Infinity;
 for(let c of cops)if(c.flash)nearest=min(nearest,hypot(c.x-actor.x,c.z-actor.z));
 let siren=ride&&ride.flash?.19:clamp(1-nearest/99)*.23;
 wail.gain.gain.setTargetAtTime(siren,t,.1);
 wail.osc.frequency.setTargetAtTime(757+sin(time*5.5)*244,t,.04);
 skid.gain.gain.setTargetAtTime(ride?clamp((abs(ride.slip)-3)*.012,0,.077):0,t,.05);
 skid.osc.frequency.value=980+sin(time*45)*101;
 if(radio&&ride&&t>nextBeat-.075){
  let at=max(0,nextBeat-t),b=beat%64,k=b%16,fast=radio===2||night>.6;
  let tick=fast?.116:.142,base=(fast?[55,49,65.406,73.416]:[73.416,58.27,65.406,49])[floor(b/16)];
  if(k%4===0)tone(135,39,.27,.46,'sine',at);
  if(k%8===4){noise(1650,.185,.24,at);tone(230,140,.1,.13,'triangle',at)}
  if(b%2===0||fast)noise(8300,.073,k%4===2?.14:.052,at);
  if([0,3,6,8,10,14].includes(k)){
   let n=base*(k===10?1.5:k===14?2:1);tone(n,n,.36,.36,'triangle',at);tone(n,n,.27,.048,'sawtooth',at)
  }
  if(k===0||k===7){
   for(let n of [2,2.997,3.56,4.75])tone(base*n,base*n*1.003,1.4,.069,'triangle',at)
  }
  if((beat>30||fast)&&[2,5,8,11,14].includes(k)){
   let n=base*[4,5.994,7.126,8,9,10.68][(floor(b/3)+floor(beat/64))%6];
   tone(n*1.01,n,.49,.105,'triangle',at);tone(n,n,.29,.018,'square',at+.17)
  }
  nextBeat=max(t,nextBeat)+tick;beat++
 }
}
