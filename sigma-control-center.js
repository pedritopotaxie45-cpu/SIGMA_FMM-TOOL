/* SIGMA CONTROL CENTER audio ambience.
   Primary: free Pixabay space ambience. Local Web Audio fallback + UI ticks. */
(function(){
 const root=document.getElementById('tool-settings');
 if(!root||root.dataset.sigmaControlAudioReady==='1')return;
 root.dataset.sigmaControlAudioReady='1';
 const ambientToggle=document.getElementById('sigma-settings-ambience-toggle');
 const sfxToggle=document.getElementById('sigma-settings-sfx-toggle');
 const volumeSlider=document.getElementById('sigma-settings-ambience-volume');
 const volumeOutput=document.getElementById('sigma-settings-ambience-value');
 if(!ambientToggle||!sfxToggle||!volumeSlider||!volumeOutput)return;
 let ctx=null,master=null,noiseSource=null,noiseGain=null,humA=null,humB=null;
 const spaceAudio=new Audio('https://cdn.pixabay.com/download/audio/2022/03/19/audio_9762a354dc.mp3?filename=ambient-space-music-11015.mp3');
 spaceAudio.loop=true;spaceAudio.preload='none';spaceAudio.volume=.09;
 let ambienceOn=false,sfxOn=false,volume=22;
 const storage={
  get(k,f){try{const v=localStorage.getItem(k);return v===null?f:v}catch(e){return f}},
  set(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
 };
 function updateVolume(v){
  volume=Math.max(0,Math.min(100,Number(v)||0));
  volumeSlider.value=String(volume);
  volumeOutput.value=volume+'%';volumeOutput.textContent=volume+'%';
  storage.set('sigma-control-ambience-volume',volume);
  spaceAudio.volume=(volume/100)*.38;
  if(master&&ctx){const target=ambienceOn?(volume/100)*.13:0;master.gain.setTargetAtTime(target,ctx.currentTime,.12);}
 }
 function buildAudio(){
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!Ctx)return false;
  if(ctx)return true;
  try{
   ctx=new Ctx();
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=210;filter.Q.value=.55;
   noiseGain=ctx.createGain();noiseGain.gain.value=.23;
   const length=Math.floor(ctx.sampleRate*2),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
   let last=0;
   for(let i=0;i<length;i++){const white=Math.random()*2-1;last=last*.88+white*.12;data[i]=last;}
   noiseSource=ctx.createBufferSource();noiseSource.buffer=buffer;noiseSource.loop=true;
   noiseSource.connect(filter);filter.connect(noiseGain);noiseGain.connect(master);noiseSource.start();
   humA=ctx.createOscillator();humA.type='sine';humA.frequency.value=52;
   const humGainA=ctx.createGain();humGainA.gain.value=.045;humA.connect(humGainA);humGainA.connect(master);humA.start();
   humB=ctx.createOscillator();humB.type='sine';humB.frequency.value=104;
   const humGainB=ctx.createGain();humGainB.gain.value=.012;humB.connect(humGainB);humGainB.connect(master);humB.start();
   return true;
  }catch(e){return false;}
 }
 async function setAmbience(enabled){
  ambienceOn=!!enabled;storage.set('sigma-control-ambience',ambienceOn?'1':'0');
  ambientToggle.setAttribute('aria-pressed',String(ambienceOn));
  ambientToggle.textContent=ambienceOn?'▣ AMBIENTE ON':'▢ AMBIENTE OFF';
  if(ambienceOn){
   updateVolume(volume);
   try{
    await spaceAudio.play();
    ambientToggle.textContent='▣ AMBIENTE ESPACIAL ON';
    if(ctx&&master)master.gain.setTargetAtTime(0,ctx.currentTime,.08);
    return;
   }catch(error){
    /* Respaldo local si no hay conexión o el servidor externo no responde. */
    if(!buildAudio()){ambientToggle.textContent='AUDIO NO DISPONIBLE';ambientToggle.setAttribute('aria-pressed','false');ambienceOn=false;return;}
    try{await ctx.resume();updateVolume(volume);ambientToggle.textContent='▣ AMBIENTE LOCAL ON';}catch(e){}
   }
  }else{
   spaceAudio.pause();spaceAudio.currentTime=0;
   if(ctx&&master){
    master.gain.setTargetAtTime(0,ctx.currentTime,.09);
    window.setTimeout(()=>{if(!ambienceOn&&ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});},260);
   }
  }
 }
 function playUiTick(){
  if(!sfxOn)return;
  if(!buildAudio())return;
  try{
   ctx.resume().catch(()=>{});
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(740,ctx.currentTime);
   osc.frequency.exponentialRampToValueAtTime(510,ctx.currentTime+.045);
   gain.gain.setValueAtTime(.0001,ctx.currentTime);
   gain.gain.exponentialRampToValueAtTime(.035,ctx.currentTime+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.065);
   osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.07);
  }catch(e){}
 }
 volume=Number(storage.get('sigma-control-ambience-volume','22'));
 if(!Number.isFinite(volume))volume=22;
 volume=Math.max(0,Math.min(100,volume));updateVolume(volume);
 sfxOn=storage.get('sigma-control-sfx','0')==='1';
 sfxToggle.setAttribute('aria-pressed',String(sfxOn));
 sfxToggle.textContent=sfxOn?'▣ SONIDOS UI ON':'▢ SONIDOS UI OFF';
 ambientToggle.addEventListener('click',()=>setAmbience(!ambienceOn));
 sfxToggle.addEventListener('click',()=>{
  sfxOn=!sfxOn;storage.set('sigma-control-sfx',sfxOn?'1':'0');
  sfxToggle.setAttribute('aria-pressed',String(sfxOn));
  sfxToggle.textContent=sfxOn?'▣ SONIDOS UI ON':'▢ SONIDOS UI OFF';
  if(sfxOn)playUiTick();
 });
 volumeSlider.addEventListener('input',()=>updateVolume(volumeSlider.value));
 root.addEventListener('click',e=>{
  const nav=e.target.closest('[data-settings-jump]');
  if(nav){
   const target=document.getElementById(nav.dataset.settingsJump);
   if(target)target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  }
  if(e.target.closest('button,input[type="checkbox"],select')&&!e.target.closest('#sigma-settings-sfx-toggle,#sigma-settings-ambience-toggle'))playUiTick();
 });
 const savedAmbience=storage.get('sigma-control-ambience','0')==='1';
 if(savedAmbience){
  /* El navegador puede exigir un gesto nuevo tras recargar; no se fuerza reproducción. */
  ambientToggle.textContent='▶ REANUDAR AMBIENTE ESPACIAL';
  ambientToggle.setAttribute('aria-pressed','false');
 }
 window.sigmaControlCenterAudio={setAmbience,get ambienceEnabled(){return ambienceOn;}};
})();