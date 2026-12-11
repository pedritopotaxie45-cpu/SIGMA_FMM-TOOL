(function(){
 const $=id=>document.getElementById(id);
 const picker=$('sigma-quick-file'),drop=$('sigma-quick-drop'),actions=$('sigma-quick-actions');
 const status=$('sigma-quick-status'),name=$('sigma-quick-name'),size=$('sigma-quick-size'),picked=$('sigma-quick-picked');
 if(!picker||!drop||!actions||!status)return;
 let selectedFile=null;
 const extOf=file=>(String(file.name||'').split('.').pop()||'').toLowerCase();
 const prettyBytes=n=>n<1048576?(n/1024).toFixed(0)+' KB':(n/1048576).toFixed(1)+' MB';
 function optionsFor(file){
  const ext=extOf(file),type=String(file.type||'').toLowerCase();
  if(ext==='fmp')return [
   {label:'🎯 Alinear personajes',detail:'Abre el alineador y carga el nivel automáticamente.',tool:'character-aligner',input:'sigma-align-file',primary:true},
   {label:'🎮 Editar eventos y cámaras',detail:'Abre el editor FMM con el nivel cargado.',tool:'fmp',input:'fmp-file'},
   {label:'🤖 Diagnosticar con SIGMA IA',detail:'Ejecuta un diagnóstico del paquete.',tool:'sigma-ai',input:'sigma-ai-file',run:'sigma-ai-run'},
   {label:'⚡ Optimizar el nivel',detail:'Carga el archivo y deja que elijas el perfil seguro.',tool:'opt',input:'opt-file'}
  ];
  if(ext==='zip')return [
   {label:'🧩 Extraer y ordenar recursos',detail:'Analiza el ZIP y organiza automáticamente charts, personajes, XML, música y más.',tool:'resource-extractor',input:'sigma-resource-file',run:'sigma-resource-scan',primary:true},
   {label:'🤖 Analizar el ZIP',detail:'Ejecuta el diagnóstico de SIGMA IA.',tool:'sigma-ai',input:'sigma-ai-file',run:'sigma-ai-run'},
   {label:'🎯 Abrir como nivel FMM',detail:'Probá el ZIP como paquete de nivel en el alineador.',tool:'character-aligner',input:'sigma-align-file'}
  ];
  if(ext==='json'||ext==='fnfc')return [
   {label:'🤖 Analizar archivo',detail:'SIGMA IA detecta formato, notas, eventos y estructura.',tool:'sigma-ai',input:'sigma-ai-file',run:'sigma-ai-run',primary:true},
   {label:'🎼 Fusionar con otro chart',detail:'Carga este archivo como chart A; después elegí el segundo.',tool:'chart',input:'chart-a'}
  ];
  if(['mp3','ogg','wav','m4a','flac','aac'].includes(ext)||type.startsWith('audio/'))return [
   {label:'🎧 Mezclar como pista principal',detail:'Carga el audio en Inst; podés sumar Voice Player y Voice Enemy.',tool:'audio',input:'audio-inst',primary:true},
   {label:'🎤 Generar chart · Voice Player',detail:'Usa este archivo como voz del jugador.',tool:'generate-chart',input:'voice-chart-player'},
   {label:'🎤 Generar chart · Voice Enemy',detail:'Usa este archivo como voz del oponente.',tool:'generate-chart',input:'voice-chart-enemy'}
  ];
  if(['mp4','webm','mov'].includes(ext)||type.startsWith('video/'))return [
   {label:'🎞️ Convertir video a GIF / WEBP',detail:'Carga el video y prepara la vista previa automáticamente.',tool:'gif',input:'gif-video',primary:true}
  ];
  if(['png','jpg','jpeg','webp','gif','bmp'].includes(ext)||type.startsWith('image/'))return [
   {label:'🧩 Usar como spritesheet / atlas',detail:'Carga la imagen en la herramienta de atlas; después agregá sus datos XML si corresponde.',tool:'gif',input:'atlas-image',primary:true},
   {label:'🎞️ Usar como frame individual',detail:'Abre el convertidor para trabajar con imágenes.',tool:'gif',input:'frames-files'}
  ];
  if(['xml','txt'].includes(ext))return [
   {label:'🧩 Cargar datos de atlas',detail:'Abre la herramienta y prepara el XML/TXT; agregá también la imagen correspondiente.',tool:'gif',input:'atlas-data',primary:true}
  ];
  if(ext==='sigma-theme')return [
   {label:'🎨 Importar tema SIGMA',detail:'Abre Theme Studio con el archivo seleccionado.',tool:'theme-studio',input:'sigma-theme-import-file',primary:true}
  ];
  return [];
 }
 function setInputFile(inputId,file){
  const input=$(inputId);
  if(!input)throw new Error('No se encontró el campo de carga "'+inputId+'".');
  const transfer=new DataTransfer();
  transfer.items.add(file);
  input.files=transfer.files;
  input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 async function runAction(config,button){
  if(!selectedFile)return;
  actions.querySelectorAll('button').forEach(b=>b.disabled=true);
  status.textContent='Preparando "'+selectedFile.name+'"…';
  try{
   setInputFile(config.input,selectedFile);
   if(typeof window.openTool==='function')await window.openTool(config.tool,button);
   else throw new Error('No se pudo abrir la herramienta.');
   if(config.run){
    const runButton=$(config.run);
    if(!runButton)throw new Error('La acción automática no está disponible.');
    runButton.click();
    status.textContent='Archivo cargado. SIGMA inició el análisis o la extracción; revisá el resultado en pantalla.';
   }else{
    status.textContent='Archivo cargado en la herramienta. Revisá las opciones y continuá con el botón principal.';
   }
  }catch(error){
   status.textContent='No se pudo preparar el archivo automáticamente: '+(error&&error.message?error.message:'error desconocido')+'. Abrí la herramienta y seleccioná el archivo manualmente.';
   actions.querySelectorAll('button').forEach(b=>b.disabled=false);
  }
 }
 function showFile(file){
  if(!file)return;
  selectedFile=file;
  name.textContent=file.name;
  size.textContent=prettyBytes(file.size);
  picked.classList.add('visible');
  const choices=optionsFor(file);
  actions.replaceChildren();
  if(!choices.length){
   status.textContent='SIGMA no reconoce este formato todavía. Probá con FMP, ZIP, JSON, FNFC, audio, MP4, PNG, JPG, WEBP o XML.';
   return;
  }
  status.textContent='Formato detectado: '+(extOf(file)||file.type||'archivo')+'. Elegí qué querés hacer:';
  choices.forEach(config=>{
   const button=document.createElement('button');
   button.type='button';button.className='sigma-quick-action'+(config.primary?' primary':'');
   const title=document.createElement('strong');title.textContent=config.label;
   const detail=document.createElement('small');detail.textContent=config.detail;
   button.append(title,detail);
   button.addEventListener('click',()=>runAction(config,button));
   actions.appendChild(button);
  });
 }
 picker.addEventListener('change',()=>showFile(picker.files&&picker.files[0]));
 ['dragenter','dragover'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('is-dragover')}));
 ['dragleave','drop'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.remove('is-dragover')}));
 drop.addEventListener('drop',event=>{
  const file=event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files[0];
  if(file)showFile(file);
 });
})();

(function(){
 const grid=document.getElementById('home-menu-grid');
 const search=document.getElementById('sigma-menu-search');
 const count=document.getElementById('sigma-menu-results');
 if(!grid||!search||!count)return;
 const buttons=Array.from(document.querySelectorAll('[data-sigma-filter]'));
 const cards=Array.from(grid.querySelectorAll(':scope > article[data-sigma-category]'));
 const groups={all:null,levels:['levels'],music:['music'],resources:['resources'],themes:['themes'],extras:['extras']};
 let active='all';
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const empty=document.createElement('p');empty.id='sigma-menu-empty';empty.hidden=true;
 empty.textContent='No hay resultados. Cambiá la búsqueda o elegí otra categoría.';
 grid.insertAdjacentElement('afterend',empty);
 function apply(){
  const query=normalize(search.value);
  let visible=0,total=0;
  cards.forEach(card=>{
   if(card.classList.contains('hidden'))return;
   total++;
   const category=card.dataset.sigmaCategory;
   const show=(!groups[active]||groups[active].includes(category))&&(!query||normalize(card.textContent).includes(query));
   card.classList.toggle('sigma-menu-filtered-out',!show);
   if(show)visible++;
  });
  count.textContent='Mostrando '+visible+' de '+total;
  empty.hidden=visible!==0;
 }
 search.addEventListener('input',apply);
 buttons.forEach(button=>button.addEventListener('click',()=>{
  active=button.dataset.sigmaFilter||'all';
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  apply();
 }));
 apply();
})();
