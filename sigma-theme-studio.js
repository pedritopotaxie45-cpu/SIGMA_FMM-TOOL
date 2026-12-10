/* SIGMA THEME STUDIO · núcleo visual BETA 6.0
 * Editor aislado: la vista previa se construye con copias del DOM existente.
 * Los cambios no llegan a SIGMA hasta pulsar "Aplicar tema".
 */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const tool=$('tool-theme-studio');
 if(!tool)return;
 const frame=$('sigma-theme-preview');
 const status=$('sigma-theme-status');
 const mode=$('sigma-theme-mode');
 const base=$('sigma-theme-base');
 const applyMode=$('sigma-theme-apply-mode');
 const pageSelect=$('sigma-theme-preview-page');
 const layerList=$('sigma-theme-layer-list');
 const colorBg=$('sigma-theme-color-bg');
 const colorText=$('sigma-theme-color-text');
 const opacity=$('sigma-theme-opacity');
 const xInput=$('sigma-theme-x');
 const yInput=$('sigma-theme-y');
 const widthInput=$('sigma-theme-width');
 const widthWrap=$('sigma-theme-width-wrap');
 const selectedLabel=$('sigma-theme-selected-label');
 const draftKey='sigma-theme-studio-draft-v1';
 const activeKey='sigma-theme-studio-active-v1';
 const originalTheme=document.body.dataset.theme||'sigma';
 const themeNames={
  sigma:'SIGMA',cyber:'Cyber',sunset:'Sunset',ice:'Ice',optijuegos:'OptiJuegos',mint:'Mint',
  lavender:'Lavender',graphite:'Graphite',sakura:'Sakura',ocean:'Ocean',sand:'Sand',
  matrix:'Matrix',nebula:'Nebula X',gta:'GTA 6',storm:'Tormenta',sonic:'Sonic 1 & 2',
  aurora:'Aurora',volcanic:'Volcánico',cyberpunk:'Cyberpunk',galaxy:'Galaxy',
  inferno:'Inferno',toxic:'Toxic',dreamwave:'Dreamwave',roblox:'Roblox'
 };
 const sectionScopes=[
  {id:'home',label:'Menú principal',selector:'#home'},
  {id:'fmp',label:'Editor FMP',selector:'#tool-fmp'},
  {id:'ai',label:'SIGMA IA',selector:'#tool-sigma-ai'},
  {id:'extractor',label:'Extractor',selector:'#tool-resource-extractor'},
  {id:'other',label:'Otras herramientas',selector:'.tool:not(#tool-theme-studio)'}
 ];
 const pageMap={
  home:{label:'Inicio / Menú principal',id:'home'},
  fmp:{label:'Editor de niveles FMM',id:'tool-fmp'},
  ai:{label:'SIGMA IA',id:'tool-sigma-ai'},
  extractor:{label:'Resource Extractor',id:'tool-resource-extractor'}
 };
 const layerDefs=[
  {key:'page',label:'Fondo de página',icon:'🌌'},
  {key:'header',label:'Cabecera SIGMA',icon:'🔷'},
  {key:'hero',label:'Portada / título',icon:'✨'},
  {key:'visits',label:'Contador de visitas',icon:'👥'},
  {key:'cards',label:'Tarjetas / herramientas',icon:'🧩'},
  {key:'panels',label:'Paneles de contenido',icon:'▣'},
  {key:'footer',label:'Pie de página',icon:'🔻'}
 ];
 let state={
  version:1,name:'Mi tema SIGMA',mode:'mix',baseTheme:originalTheme,
  applyMode:'global',scopes:{home:true,fmp:true,ai:true,extractor:true,other:true},
  rules:{},assets:[],previewPage:'home'
 };
 let selectedKey='hero',frameDoc=null,frameReady=false,dragState=null,renderToken=0;
 let liveAssetUrls=[];
 const safeThemes=Object.keys(themeNames);

 function setStatus(message,kind){
  if(!status)return;
  status.textContent=message;
  status.className='status sigma-theme-status'+(kind?' '+kind:'');
 }
 function clamp(n,min,max){return Math.max(min,Math.min(max,Number(n)||0))}
 function validColor(value,fallback){
  return /^#[0-9a-f]{6}$/i.test(String(value||''))?value:fallback;
 }
 function rgbToHex(value,fallback){
  if(/^#[0-9a-f]{6}$/i.test(value||''))return value;
  const m=String(value||'').match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if(!m)return fallback;
  return '#'+[m[1],m[2],m[3]].map(v=>clamp(v,0,255).toString(16).padStart(2,'0')).join('');
 }
 function cleanClone(node){
  const clone=node.cloneNode(true);
  clone.querySelectorAll('script,iframe,video,audio').forEach(el=>el.remove());
  const all=[clone,...clone.querySelectorAll('*')];
  all.forEach(el=>{
   Array.from(el.attributes||[]).forEach(attr=>{
    if(/^on/i.test(attr.name))el.removeAttribute(attr.name);
   });
   if(el.matches('button,input,select,textarea,a'))el.setAttribute('tabindex','-1');
  });
  return clone;
 }
 function styleMarkup(){
  const links=Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
   .map(link=>'<link rel="stylesheet" href="'+String(link.href).replace(/"/g,'&quot;')+'">').join('');
  const styles=Array.from(document.querySelectorAll('style'))
   .map(el=>'<style>'+el.textContent.replace(/<\/style/gi,'<\\/style')+'</style>').join('');
  return links+styles;
 }
 function buildPreviewDocument(){
  const header=document.querySelector('header');
  const footer=document.querySelector('footer');
  const source=document.getElementById(pageMap[state.previewPage]?.id||'home');
  if(!header||!footer||!source)throw new Error('No se encontró una sección necesaria para crear la vista previa.');
  const h=cleanClone(header);
  const page=cleanClone(source);
  const f=cleanClone(footer);
  page.classList.remove('hidden','tool','active');
  page.removeAttribute('aria-hidden');
  const styles=styleMarkup();
  const bodyClass=Array.from(document.body.classList).filter(c=>c!=='sigma-tool-open'&&c!=='beta-locked').join(' ');
  const theme=state.baseTheme||originalTheme;
  const atmosphere=['storm-overlay','gta6-atmosphere','sunset-clouds','gta6-sun','aurora-atmosphere','volcanic-atmosphere']
   .map(id=>document.getElementById(id)).filter(Boolean).map(el=>cleanClone(el).outerHTML).join('');
  const editCss=`
   html,body{min-width:0!important;overflow-x:hidden!important}
   .sigma-theme-editable{cursor:crosshair!important;transition:outline-color .12s ease}
   .sigma-theme-editable:hover{outline:1px dashed #50d9ed!important;outline-offset:2px}
   .sigma-theme-selected{outline:2px dashed #a18fff!important;outline-offset:3px;box-shadow:0 0 0 3px #8e7bff26!important}
   .sigma-theme-custom-overlay{cursor:move!important;outline:1px dashed #a18fff!important;outline-offset:2px;user-select:none}
   body.sigma-theme-preview-mode{padding-bottom:18px}
  `;
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+String(document.baseURI).replace(/"/g,'&quot;')+'">'+styles+'<style>'+editCss+'</style></head><body class="'+bodyClass+'" data-theme="'+String(theme).replace(/"/g,'')+'">'+atmosphere+h.outerHTML+page.outerHTML+f.outerHTML+'</body></html>';
 }
 function targetNode(key){
  if(!frameDoc)return null;
  if(key==='page')return frameDoc.body;
  if(key==='header')return frameDoc.querySelector('header');
  if(key==='hero')return frameDoc.querySelector('.hero');
  if(key==='visits')return frameDoc.querySelector('.sigma-visit-counter');
  if(key==='cards')return frameDoc.querySelector('#home-menu-grid .card:not(.starved-poster-card)');
  if(key==='panels')return frameDoc.querySelector('.panel');
  if(key==='footer')return frameDoc.querySelector('footer');
  if(key==='button')return frameDoc.querySelector('button');
  if(key.startsWith('card-')){
   const n=Number(key.slice(5));
   return frameDoc.querySelectorAll('#home-menu-grid > .card')[n-1]||null;
  }
  if(key.startsWith('asset-')){
   return frameDoc.querySelector('[data-sigma-theme-asset="'+key+'"]');
  }
  return null;
 }
 function nodesForKey(key){
  if(!frameDoc)return [];
  if(key==='page')return [frameDoc.body];
  if(key==='header')return Array.from(frameDoc.querySelectorAll('header'));
  if(key==='hero')return Array.from(frameDoc.querySelectorAll('.hero'));
  if(key==='visits')return Array.from(frameDoc.querySelectorAll('.sigma-visit-counter'));
  if(key==='cards')return Array.from(frameDoc.querySelectorAll('#home-menu-grid .card:not(.starved-poster-card)'));
  if(key==='panels')return Array.from(frameDoc.querySelectorAll('.panel'));
  if(key==='footer')return Array.from(frameDoc.querySelectorAll('footer'));
  if(key==='button')return Array.from(frameDoc.querySelectorAll('button'));
  if(key.startsWith('card-')){const node=targetNode(key);return node?[node]:[]}
  if(key.startsWith('asset-')){const node=targetNode(key);return node?[node]:[]}
  return [];
 }
 function baseSelector(key){
  if(key==='page')return 'body';
  if(key==='header')return 'header';
  if(key==='hero')return '.hero';
  if(key==='visits')return '.sigma-visit-counter';
  if(key==='cards')return '.card:not(.starved-poster-card)';
  if(key==='panels')return '.panel';
  if(key==='footer')return 'footer';
  if(key==='button')return 'button';
  if(key.startsWith('card-')){
   const n=Number(key.slice(5));
   return Number.isInteger(n)&&n>0?'#home-menu-grid > .card:nth-of-type('+n+')':'';
  }
  return '';
 }
 function keyLabel(key){
  const def=layerDefs.find(x=>x.key===key);
  if(def)return def.label;
  if(key.startsWith('card-'))return 'Tarjeta del menú '+key.slice(5);
  if(key==='button')return 'Botón seleccionado';
  if(key.startsWith('asset-'))return (state.assets.find(x=>x.id===key)||{}).name||'Capa de imagen';
  return key;
 }
 function ensureRule(key){
  if(!state.rules[key])state.rules[key]={};
  return state.rules[key];
 }
 function readComputed(key){
  const node=targetNode(key);
  const view=frameDoc&&frameDoc.defaultView;
  if(!node||!view)return {background:'#171b30',color:'#f5f6ff',opacity:1,x:0,y:0,width:30};
  const css=view.getComputedStyle(node);
  return {
   background:rgbToHex(css.backgroundColor,'#171b30'),
   color:rgbToHex(css.color,'#f5f6ff'),
   opacity:Number.isFinite(parseFloat(css.opacity))?parseFloat(css.opacity):1,x:0,y:0,width:30
  };
 }
 function applyRuleToPreview(key){
  if(!frameDoc)return;
  const rule=state.rules[key]||{};
  const nodes=nodesForKey(key);
  nodes.forEach(node=>{
   if(key.startsWith('asset-'))return;
   node.classList.add('sigma-theme-editable');
   if(rule.background)node.style.background=validColor(rule.background,'');
   if(rule.color)node.style.color=validColor(rule.color,'');
   if(rule.opacity!==undefined)node.style.opacity=String(clamp(rule.opacity,0,1));
   if(rule.x!==undefined||rule.y!==undefined)node.style.translate=(Number(rule.x)||0)+'px '+(Number(rule.y)||0)+'px';
  });
 }
 function applyAllPreviewRules(){
  if(!frameDoc)return;
  if(frameDoc.body)frameDoc.body.dataset.theme=state.baseTheme||originalTheme;
  Object.keys(state.rules).forEach(applyRuleToPreview);
  state.assets.forEach(addAssetToPreview);
  updateSelectedOutline();
 }
 function updateSelectedOutline(){
  if(!frameDoc)return;
  frameDoc.querySelectorAll('.sigma-theme-selected').forEach(el=>el.classList.remove('sigma-theme-selected'));
  if(selectedKey.startsWith('asset-')){
   const el=targetNode(selectedKey);if(el)el.classList.add('sigma-theme-selected');
   return;
  }
  nodesForKey(selectedKey).forEach(el=>el.classList.add('sigma-theme-selected'));
 }
 function addAssetToPreview(asset){
  if(!frameDoc||!asset||!asset.dataUrl)return;
  let img=frameDoc.querySelector('[data-sigma-theme-asset="'+asset.id+'"]');
  if(!img){img=frameDoc.createElement('img');img.dataset.sigmaThemeAsset=asset.id;img.alt=asset.name||'Capa personalizada';img.className='sigma-theme-custom-overlay';img.draggable=false;frameDoc.body.appendChild(img)}
  img.src=asset.dataUrl;
  img.style.position='fixed';img.style.zIndex='9999';img.style.left=clamp(asset.x,0,95)+'%';img.style.top=clamp(asset.y,0,95)+'%';
  img.style.width=clamp(asset.width,5,90)+'%';img.style.maxHeight='70vh';img.style.height='auto';img.style.objectFit='contain';img.style.opacity=clamp(asset.opacity,0,1);img.style.pointerEvents='auto';
 }
 function showPropertyControls(){
  selectedLabel.textContent=keyLabel(selectedKey);
  const computed=readComputed(selectedKey);
  const asset=state.assets.find(x=>x.id===selectedKey);
  const rule=state.rules[selectedKey]||asset||{};
  colorBg.value=validColor(rule.background,computed.background);
  colorText.value=validColor(rule.color,computed.color);
  opacity.value=String(clamp(rule.opacity===undefined?computed.opacity:rule.opacity,0,1));
  xInput.value=String(Number(rule.x)||0);yInput.value=String(Number(rule.y)||0);
  widthWrap.classList.toggle('hidden',!asset);
  colorBg.disabled=!!asset;colorText.disabled=!!asset;
  const xLabel=tool.querySelector('label[for="sigma-theme-x"]');
  const yLabel=tool.querySelector('label[for="sigma-theme-y"]');
  if(xLabel)xLabel.textContent=asset?'Posición X (%)':'Desplazamiento X (px)';
  if(yLabel)yLabel.textContent=asset?'Posición Y (%)':'Desplazamiento Y (px)';
  if(asset)widthInput.value=String(clamp(asset.width,5,90));
  $('sigma-theme-opacity-label').textContent=Math.round(Number(opacity.value)*100)+'%';
 }
 function selectKey(key){
  if(!key)return;
  selectedKey=key;
  const asset=state.assets.find(x=>x.id===key);
  if(!asset&&!targetNode(key)){setStatus('No se pudo seleccionar ese elemento en la vista previa.','warn');return}
  updateSelectedOutline();showPropertyControls();renderLayers();
  setStatus('Seleccionado: '+keyLabel(key)+'. Los cambios siguen aislados en la vista previa.','');
 }
 function identifyElement(element){
  if(!element)return null;
  if(element.closest('.starved-poster-card,#starved-lab-poster,.starved-poster-art,.starved-poster-face-display')){
   return {protected:true};
  }
  const asset=element.closest('[data-sigma-theme-asset]');
  if(asset)return {key:asset.dataset.sigmaThemeAsset};
  const header=element.closest('header');if(header)return {key:'header'};
  const hero=element.closest('.hero');if(hero)return {key:'hero'};
  const visits=element.closest('.sigma-visit-counter');if(visits)return {key:'visits'};
  const footer=element.closest('footer');if(footer)return {key:'footer'};
  const button=element.closest('button');if(button)return {key:'button'};
  const card=element.closest('#home-menu-grid > .card:not(.starved-poster-card)');
  if(card){
   const all=Array.from(frameDoc.querySelectorAll('#home-menu-grid > .card'));
   return {key:'card-'+(all.indexOf(card)+1)};
  }
  const panel=element.closest('.panel');if(panel)return {key:'panels'};
  return {key:'page'};
 }
 function attachFrameEvents(){
  if(!frame.contentDocument)return;
  frameDoc=frame.contentDocument;frameReady=true;
  frameDoc.addEventListener('click',event=>{
   const hit=identifyElement(event.target);
   if(!hit)return;
   event.preventDefault();event.stopPropagation();
   if(hit.protected){setStatus('Starved está protegido: sus elementos exclusivos no se editan ni se reutilizan aquí.','warn');return}
   selectKey(hit.key);
  },true);
  frameDoc.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   const hit=identifyElement(event.target);
   if(!hit||hit.protected)return;
   if(hit.key!==selectedKey)selectKey(hit.key);
   const asset=state.assets.find(x=>x.id===hit.key);
   const rule=asset||ensureRule(hit.key);
   dragState={key:hit.key,startX:event.clientX,startY:event.clientY,originX:Number(rule.x)||0,originY:Number(rule.y)||0,moved:false};
   try{event.target.setPointerCapture(event.pointerId)}catch(e){}
  },true);
  frameDoc.addEventListener('pointermove',event=>{
   if(!dragState)return;
   const dx=event.clientX-dragState.startX,dy=event.clientY-dragState.startY;
   if(Math.abs(dx)+Math.abs(dy)<3&&!dragState.moved)return;
   dragState.moved=true;
   const asset=state.assets.find(x=>x.id===dragState.key);
   const target=asset||ensureRule(dragState.key);
   if(asset){
    const viewWidth=Math.max(1,frameDoc.documentElement.clientWidth);
    const viewHeight=Math.max(1,frameDoc.documentElement.clientHeight);
    target.x=clamp(dragState.originX+(dx/viewWidth)*100,0,95);
    target.y=clamp(dragState.originY+(dy/viewHeight)*100,0,95);
    addAssetToPreview(target);
   }else{
    target.x=clamp(dragState.originX+dx,-900,900);
    target.y=clamp(dragState.originY+dy,-900,900);
    applyRuleToPreview(dragState.key);
   }
   showPropertyControls();
   updateSelectedOutline();
  },true);
  frameDoc.addEventListener('pointerup',()=>{if(dragState){dragState=null;renderLayers();}},true);
  frameDoc.addEventListener('pointercancel',()=>{dragState=null},true);
  applyAllPreviewRules();
  if(selectedKey&&!targetNode(selectedKey)&&!selectedKey.startsWith('asset-'))selectedKey='page';
  selectKey(selectedKey);
 }
 function refreshPreview(){
  frameReady=false;frameDoc=null;dragState=null;
  try{
   frame.srcdoc=buildPreviewDocument();
   setStatus('Generando vista previa de '+(pageMap[state.previewPage]?.label||'SIGMA')+'…','');
  }catch(error){setStatus('No se pudo crear la vista previa: '+error.message,'warn')}
 }
 function renderLayers(){
  layerList.replaceChildren();
  layerDefs.forEach(def=>{
   const button=document.createElement('button');button.type='button';button.className='sigma-theme-layer';button.dataset.key=def.key;button.setAttribute('aria-pressed',String(selectedKey===def.key));
   const icon=document.createElement('span');icon.className='sigma-theme-layer-icon';icon.textContent=def.icon;
   const label=document.createElement('span');label.textContent=def.label;
   button.append(icon,label);button.addEventListener('click',()=>selectKey(def.key));layerList.appendChild(button);
  });
  state.assets.forEach(asset=>{
   const button=document.createElement('button');button.type='button';button.className='sigma-theme-layer';button.dataset.key=asset.id;button.setAttribute('aria-pressed',String(selectedKey===asset.id));
   const icon=document.createElement('span');icon.className='sigma-theme-layer-icon';icon.textContent='🖼️';
   const label=document.createElement('span');label.textContent=asset.name;
   const remove=document.createElement('span');remove.textContent='×';remove.title='Eliminar capa';remove.style.marginLeft='auto';
   button.append(icon,label,remove);
   remove.addEventListener('click',event=>{event.stopPropagation();removeAsset(asset.id)});
   button.addEventListener('click',()=>selectKey(asset.id));layerList.appendChild(button);
  });
 }
 function removeAsset(id){
  state.assets=state.assets.filter(x=>x.id!==id);
  if(frameDoc){const node=frameDoc.querySelector('[data-sigma-theme-asset="'+id+'"]');if(node)node.remove()}
  delete state.rules[id];
  if(selectedKey===id)selectedKey='hero';
  renderLayers();selectKey(selectedKey);setStatus('Capa eliminada del borrador.','');
 }
 function bindProperties(){
  function update(prop,value){
   if(selectedKey.startsWith('asset-')){
    const asset=state.assets.find(x=>x.id===selectedKey);if(!asset)return;
    asset[prop]=value;addAssetToPreview(asset);
   }else{
    const rule=ensureRule(selectedKey);
    rule[prop]=value;applyRuleToPreview(selectedKey);
   }
   if(prop==='opacity')$('sigma-theme-opacity-label').textContent=Math.round(Number(value)*100)+'%';
   updateSelectedOutline();
  }
  colorBg.addEventListener('input',()=>update('background',colorBg.value));
  colorText.addEventListener('input',()=>update('color',colorText.value));
  opacity.addEventListener('input',()=>update('opacity',clamp(opacity.value,0,1)));
  xInput.addEventListener('change',()=>update('x',clamp(xInput.value,-900,900)));
  yInput.addEventListener('change',()=>update('y',clamp(yInput.value,-900,900)));
  widthInput.addEventListener('change',()=>{
   const asset=state.assets.find(x=>x.id===selectedKey);if(!asset)return;
   asset.width=clamp(widthInput.value,5,90);addAssetToPreview(asset);
  });
 }
 function readScopes(){
  const scopes={};
  sectionScopes.forEach(scope=>{const input=$('sigma-theme-scope-'+scope.id);scopes[scope.id]=!!(input&&input.checked)});
  return scopes;
 }
 function collectState(){
  state.mode=mode.value;state.baseTheme=base.value;state.applyMode=applyMode.value;state.previewPage=pageSelect.value;state.scopes=readScopes();
  return JSON.parse(JSON.stringify(state));
 }
 function cssForRule(rule){
  const css=[];
  if(rule.background)css.push('background:'+validColor(rule.background,'#171b30')+'!important');
  if(rule.color)css.push('color:'+validColor(rule.color,'#f5f6ff')+'!important');
  if(rule.opacity!==undefined)css.push('opacity:'+clamp(rule.opacity,0,1)+'!important');
  if(rule.x!==undefined||rule.y!==undefined)css.push('translate:'+(Number(rule.x)||0)+'px '+(Number(rule.y)||0)+'px!important');
  return css.join(';');
 }
 function selectorsToApply(key,config){
  const selector=baseSelector(key);
  if(!selector)return [];
  if(config.applyMode==='global')return [selector];
  if(key==='page'||key==='header'||key==='footer')return [];
  const roots=sectionScopes.filter(s=>config.scopes[s.id]).map(s=>s.selector);
  if(!roots.length)return [];
  const child=key.startsWith('card-')?'.card:not(.starved-poster-card)':selector;
  return roots.map(root=>root+' '+child);
 }
 function createRuntimeStyle(config){
  let css='';
  Object.keys(config.rules||{}).forEach(key=>{
   const declarations=cssForRule(config.rules[key]||{});
   if(!declarations)return;
   const selectors=selectorsToApply(key,config);
   if(selectors.length)css+=selectors.join(',')+'{'+declarations+'}';
  });
  let style=document.getElementById('sigma-theme-studio-runtime');
  if(!style){style=document.createElement('style');style.id='sigma-theme-studio-runtime';document.head.appendChild(style)}
  style.textContent=css;
 }
 function applyLiveAssets(config){
  const old=document.getElementById('sigma-theme-studio-live-assets');if(old)old.remove();
  liveAssetUrls.forEach(url=>URL.revokeObjectURL(url));liveAssetUrls=[];
  if(config.applyMode!=='global'||!Array.isArray(config.assets)||!config.assets.length)return;
  const wrap=document.createElement('div');wrap.id='sigma-theme-studio-live-assets';
  wrap.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden';
  config.assets.forEach(asset=>{
   if(!asset.dataUrl||!/^data:image\/(png|jpeg|gif|webp);base64,/i.test(asset.dataUrl))return;
   const img=document.createElement('img');img.src=asset.dataUrl;img.alt='Capa personalizada de SIGMA';img.draggable=false;
   img.style.cssText='position:absolute;left:'+clamp(asset.x,0,95)+'%;top:'+clamp(asset.y,0,95)+'%;width:'+clamp(asset.width,5,90)+'%;max-height:70vh;height:auto;object-fit:contain;opacity:'+clamp(asset.opacity,0,1)+';pointer-events:none';
   wrap.appendChild(img);
  });
  document.body.appendChild(wrap);
 }
 function applyTheme(showMessage=true){
  const config=collectState();
  if(config.applyMode==='global'){
   document.body.dataset.theme=config.baseTheme;
  }
  createRuntimeStyle(config);
  applyLiveAssets(config);
  try{localStorage.setItem(activeKey,JSON.stringify(config))}catch(e){}
  if(config.applyMode==='selective'&&config.assets.length){
   setStatus('Ajustes aplicados a las secciones seleccionadas. Las capas de imagen se reservan para la aplicación global.','warn');
  }else if(showMessage){
   setStatus('Ajustes aplicados a las secciones seleccionadas. El fondo global, la cabecera y el pie se mantienen sin cambios en modo selectivo.','good');
  }
 }
 function saveDraft(){
  const config=collectState();
  try{
   const encoded=JSON.stringify(config);
   if(encoded.length>3200000){
    const light=JSON.parse(encoded);light.assets=light.assets.map(asset=>({...asset,dataUrl:null}));
    localStorage.setItem(draftKey,JSON.stringify(light));
    setStatus('Borrador guardado. Algunas imágenes son demasiado grandes para el almacenamiento local; exportá el tema para conservarlas.','warn');
   }else{
    localStorage.setItem(draftKey,encoded);
    setStatus('Borrador guardado en este dispositivo.','good');
   }
  }catch(error){setStatus('No se pudo guardar el borrador local. Exportá el tema para conservar el proyecto.','warn')}
 }
 function downloadTheme(){
  const config=collectState();
  const payload={format:'sigma-theme',schemaVersion:1,createdAt:new Date().toISOString(),theme:config};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=(config.name||'mi-tema-sigma').toLowerCase().replace(/[^a-z0-9-_]+/g,'-')+'.sigma-theme';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);
  setStatus('Proyecto .sigma-theme exportado.','good');
 }
 function importTheme(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onerror=()=>setStatus('No se pudo leer el archivo del tema.','warn');
  reader.onload=()=>{
   try{
    const payload=JSON.parse(reader.result);
    const imported=payload.theme||payload;
    if(payload.format&&payload.format!=='sigma-theme')throw new Error('El archivo no es un proyecto SIGMA THEME.');
    if(!imported||typeof imported!=='object'||!imported.rules||!Array.isArray(imported.assets))throw new Error('El proyecto no tiene la estructura esperada.');
    state={
     version:1,name:String(imported.name||'Tema importado').slice(0,80),
     mode:imported.mode==='blank'?'blank':'mix',
     baseTheme:safeThemes.includes(imported.baseTheme)?imported.baseTheme:'sigma',
     applyMode:imported.applyMode==='selective'?'selective':'global',
     scopes:imported.scopes||state.scopes,rules:imported.rules,
     assets:imported.assets.filter(a=>a&&typeof a.id==='string'&&/^asset-[a-z0-9-]+$/i.test(a.id)&&/^data:image\/(png|jpeg|gif|webp);base64,/i.test(a.dataUrl||'')).slice(0,20),
     previewPage:pageMap[imported.previewPage]?imported.previewPage:'home'
    };
    syncControls();renderLayers();refreshPreview();setStatus('Tema importado. Revisá la vista previa antes de aplicarlo.','good');
   }catch(error){setStatus('No se pudo importar: '+error.message,'warn')}
  };
  reader.readAsText(file);
 }
 function syncControls(){
  mode.value=state.mode;base.value=state.baseTheme;applyMode.value=state.applyMode;pageSelect.value=state.previewPage;
  sectionScopes.forEach(s=>{const input=$('sigma-theme-scope-'+s.id);if(input)input.checked=state.scopes[s.id]!==false});
 }
 function restoreDraft(){
  try{
   const raw=localStorage.getItem(draftKey);if(!raw)return;
   const saved=JSON.parse(raw);
   if(saved&&saved.rules&&Array.isArray(saved.assets)){
    state={...state,...saved,baseTheme:safeThemes.includes(saved.baseTheme)?saved.baseTheme:'sigma'};
   }
  }catch(e){}
 }
 function applySavedActive(){
  try{
   const saved=JSON.parse(localStorage.getItem(activeKey)||'null');
   if(!saved||!saved.rules)return;
   if(saved.applyMode==='global'&&safeThemes.includes(saved.baseTheme))document.body.dataset.theme=saved.baseTheme;
   createRuntimeStyle(saved);applyLiveAssets(saved);
  }catch(e){}
 }
 function renderLayersForSelection(){renderLayers();showPropertyControls()}
 function initialise(){
  restoreDraft();syncControls();renderLayers();
  mode.addEventListener('change',()=>{state.mode=mode.value;setStatus(mode.value==='mix'?'Modo combinar: elegí una base visual existente y personalizala.':'Modo desde cero: partí de una base SIGMA limpia y añadí tus propios ajustes.','')});
  base.addEventListener('change',()=>{state.baseTheme=base.value;if(frameDoc){frameDoc.body.dataset.theme=base.value;applyAllPreviewRules()}});
  applyMode.addEventListener('change',()=>{state.applyMode=applyMode.value});
  pageSelect.addEventListener('change',()=>{state.previewPage=pageSelect.value;refreshPreview()});
  $('sigma-theme-preview-refresh').addEventListener('click',refreshPreview);
  $('sigma-theme-view-pc').addEventListener('click',()=>{frame.classList.remove('is-mobile');$('sigma-theme-view-pc').setAttribute('aria-pressed','true');$('sigma-theme-view-mobile').setAttribute('aria-pressed','false')});
  $('sigma-theme-view-mobile').addEventListener('click',()=>{frame.classList.add('is-mobile');$('sigma-theme-view-pc').setAttribute('aria-pressed','false');$('sigma-theme-view-mobile').setAttribute('aria-pressed','true')});
  $('sigma-theme-add-image').addEventListener('change',event=>{
   const file=event.target.files&&event.target.files[0];event.target.value='';
   if(!file)return;
   if(!/^image\/(png|jpeg|gif|webp)$/i.test(file.type)){setStatus('Formato no compatible. Usá PNG, JPG, GIF o WEBP.','warn');return}
   if(file.size>5*1024*1024){setStatus('La imagen supera el límite de 5 MB para esta primera versión.','warn');return}
   const reader=new FileReader();
   reader.onerror=()=>setStatus('No se pudo leer la imagen.','warn');
   reader.onload=()=>{
    const asset={id:'asset-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:file.name.slice(0,90),dataUrl:String(reader.result),x:8,y:22,width:28,opacity:.9};
    state.assets.push(asset);renderLayers();
    if(frameDoc)addAssetToPreview(asset);
    selectKey(asset.id);setStatus('Capa añadida a la vista previa. El archivo original no se modifica.','good');
   };
   reader.readAsDataURL(file);
  });
  $('sigma-theme-save-draft').addEventListener('click',saveDraft);
  $('sigma-theme-export').addEventListener('click',downloadTheme);
  $('sigma-theme-import-button').addEventListener('click',()=>$('sigma-theme-import-file').click());
  $('sigma-theme-import-file').addEventListener('change',event=>{importTheme(event.target.files&&event.target.files[0]);event.target.value=''});
  $('sigma-theme-apply').addEventListener('click',()=>applyTheme(true));
  $('sigma-theme-reset').addEventListener('click',()=>{
   document.getElementById('sigma-theme-studio-runtime')?.remove();
   document.getElementById('sigma-theme-studio-live-assets')?.remove();
   try{localStorage.removeItem(activeKey)}catch(e){}
   document.body.dataset.theme=originalTheme;
   state.rules={};state.assets=[];selectedKey='hero';renderLayers();refreshPreview();
   setStatus('Se restauró el tema que SIGMA tenía al abrir esta sesión.','good');
  });
  bindProperties();
  frame.addEventListener('load',attachFrameEvents);
  refreshPreview();applySavedActive();
 }
 initialise();
})();