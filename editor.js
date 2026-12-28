
// Offline UI. Projects contain only the selected local images and the editable fields.
(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const catalog=JSON.parse($('#graphics').textContent);
$('#graphics').remove();
const songs=JSON.parse($('#songsData').textContent);
$('#songsData').remove();
const {initial,presets,keyed,card,examples,size}=artFactory(catalog);
const icons={
 music:'M9 17V5l12-3v12M9 8l12-3M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M21 14a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 undo:'M4 10h10a6 6 0 1 1 0 12h-3M4 10l6-6M4 10l6 6',redo:'M20 10H10a6 6 0 0 0 0 12h3M20 10l-6-6M20 10l-6 6',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',open:'M3 17V5h7l2 3h8v3M2 20l3-9h17l-3 9Z',
 save:'M4 3h13l4 4v14H3V3ZM8 3v6h8V3M7 21v-8h10v8',sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5M19 19l-1.5-1.5',
 grid:'M3 3h18v18H3ZM3 9h18M3 15h18M9 3v18M15 3v18',moon:'M21 14a9.2 9.2 0 1 1-11-11 8.6 8.6 0 0 0 11 11Z',
 game:'M6 6h12q3 0 4 11q0 5-6-1H8Q2 22 2 17Q3 6 6 6ZM6 11h4M8 9v4M15 12h.2M18 10h.2',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6', down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 file:'M5 3h10l5 5v13H5ZM14 3v6h6M10 12l-2 3 2 3m4-6 2 3-2 3',copy:'M9 9h12v12H9ZM5 15H3V3h12v2',
 chevron:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 user:'M16 7a4 4 0 1 1-8 0a4 4 0 0 1 8 0ZM4 21q0-7 8-7t8 7',photo:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M17 9a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0',
 award:'M18 9a6 6 0 1 1-12 0a6 6 0 1 1 12 0ZM8 14l-1 7 5-3 5 3-1-7',more:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5h4v4H8Zm4 10h4v4h-4Z',
 help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0ZM9 9c0-5 9-3 5 1l-2 2v1m0 4v.2',x:'M6 6l12 12M6 18 18 6',check:'M4 13l5 5L20 6',
 upload:'M12 16V3M6 9l6-6 6 6M4 16v5h16v-5'
};
function icon(n){return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[n]+'"/></svg>'}
for(const i of all('[data-ico]'))i.innerHTML=icon(i.dataset.ico);
const slots={
 plate:['Nameplate & background','stage','plate'],hero:['Left illustration','portrait','icon'],avatar:['Player icon','portrait','icon'],
 medal:['Class emblem','medal'],ribbon:['Class ribbon','ribbon'],battle:['Battle rank','rank'],
 titleImage:['Title strip','titleImage'],crestImage:['Team crest','crestImage'],surface:['Possession texture','surface'],ticketImage:['Ticket strip','ticketImage']
};
const options={ratingColor:['Auto',...RANKS],finish:Object.keys(finishes),rarity:Object.keys(titles),teamTheme:Object.keys(teams),crest:['Shield','Crown','None'],ticketTheme:['Gold','Green','Blue','Pink'],layout:['Illustrated','Standard']};
const ranges={level:[0,999],star:[0,99],rating:[0,99.99],badgeStar:[0,4],scale:[1,4],spacing:[0,15],panelOpacity:[0,100],
 hX:[-250,450],hY:[-250,350],hZoom:[20,350],aX:[-125,125],aY:[-125,125],aZoom:[20,400],pX:[-600,600],pY:[-375,375],pZoom:[15,400]};
const lengths={name:28,title:80,ticket:48,ticketCount:3,team:40,battleText:8};
const pos={plate:'p',hero:'h',avatar:'a'};
const start={...initial,...presets[1].data};
let s={...start},custom={},tab='Profile',bg='dots',uploadSlot='',undo=[],redo=[],last='',persistTimer,noticeTimer,storageWarning=false;
const storageKey='chunithm.badge.local.2',modal=$('#modal');
const asset=id=>custom[id]||keyed.get(id);
function notice(msg){
 const n=$('#notice');n.textContent=msg;n.classList.add('show');
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('show'),3300)
}
function normalize(key,value){
 const def=initial[key];
 if(typeof def==='boolean')return typeof value==='boolean'?value:def;
 if(Object.hasOwn(ranges,key)){
  const [lo,hi]=ranges[key],v=clamp(value,lo,hi);
  return key==='rating'?v.toFixed(2):typeof def==='string'?String(Math.round(v)):Math.round(v);
 }
 if(Object.hasOwn(options,key))return options[key].includes(value)?value:def;
 if(/^#/.test(def))return /^#[a-f0-9]{6}$/i.test(value)?value:def;
 if(Object.hasOwn(lengths,key))return typeof value==='string'?Array.from(value.replace(/[\x00-\x1f]/g,'')).slice(0,lengths[key]).join(''):def;
 return def;
}
function project(){
 const art={};
 for(const k of Object.keys(slots))if(custom[s[k]])art[s[k]]=custom[s[k]];
 return JSON.stringify({format:'chunithm-studio/1',settings:s,images:art})
}
function readProject(str){
 const p=JSON.parse(str);
 if(p?.format!=='chunithm-studio/1'||!p.settings||typeof p.settings!=='object')throw Error('Unrecognized project');
 const state={...initial},local={};
 for(const k of Object.keys(initial)){
  if(!Object.hasOwn(p.settings,k))continue;
  const v=p.settings[k];
  if(!Object.hasOwn(slots,k)){state[k]=normalize(k,v);continue}
  if(v===''){state[k]='';continue}
  if(typeof v!=='string')throw Error('Missing image');
  if(keyed.has(v)&&slots[k].slice(1).includes(keyed.get(v).type)){state[k]=v;continue}
  const im=p.images?.[v];
  if(!/^local-[a-z0-9-]{1,60}$/.test(v)||!im||!slots[k].slice(1).includes(im.type)||typeof im.url!=='string'||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]*={0,2}$/.test(im.url))throw Error('Invalid artwork');
  local[v]={id:v,type:im.type,url:im.url,name:String(im.name||'My artwork').slice(0,80),group:'My images'};state[k]=v;
 }
 if(!Object.hasOwn(p.settings,'originalPixels')&&state.title==='Alea iacta est!')state.title='Alea jacta est!';
 return {state,local}
}
function storeLater(){
 clearTimeout(persistTimer);
 persistTimer=setTimeout(()=>{
  try{localStorage.setItem(storageKey,project());storageWarning=false}
  catch{if(!storageWarning)notice('Autosave unavailable. Use Save project to keep your badge.');storageWarning=true}
 },300)
}
function snapshot(){return {s,custom}}
function push(changes,draw=true,group='',art=custom){
 if(s.originalPixels&&!Object.hasOwn(changes,'originalPixels')&&Object.keys(changes).some(k=>k!=='scale'&&changes[k]!==s[k]))changes.originalPixels=false;
 if(s.capture&&!Object.hasOwn(changes,'capture')){
  if(Object.keys(changes).some(k=>['name','level','star','rating','finish','ratingColor','hideRating','hideLevel','badgeStar','battle','battleText','medal','ribbon','ink','surface','spacing','fixed'].includes(k)))changes.keepInfo=false;
  if(Object.keys(changes).some(k=>['rarity','title','titleImage','titleInk','titleBg'].includes(k)))changes.keepTitle=false;
 }
 if(Object.entries(changes).every(([k,v])=>v===s[k])&&art===custom)return;
 if(!group||group!==last){undo.push(snapshot());if(undo.length>55)undo.shift()}
 last=group;redo=[];s={...s,...changes};custom=art;
 if(draw)fields();paint();storeLater()
}
function step(from,to){
 if(!from.length)return;
 to.push(snapshot());({s,custom}=from.pop());last='';fields();paint();storeLater()
}
function loadProject(str){
 const obj=readProject(str);push(obj.state,true,'',obj.local);closeModal();notice('Project opened')
}
function btn(action,label,cls='textBtn',attr=''){
 return '<button class="'+cls+'" data-go="'+action+'" '+attr+'>'+label+'</button>'
}
function label(caption,html,note=''){
 return '<label><span class="caption">'+caption+(note?'<small>'+note+'</small>':'')+'</span>'+html+'</label>'
}
function input(k,caption,type='text',note=''){
 const n=ranges[k],attrs=n?' min="'+n[0]+'" max="'+n[1]+'" step="'+(k==='rating'?'.01':'1')+'"':lengths[k]?' maxlength="'+lengths[k]+'"':'';
 let html='<input data-key="'+k+'" id="'+k+'" type="'+type+'" value="'+esc(s[k])+'"'+attrs+' autocomplete="off" spellcheck="false">';
 if(k==='rating')html='<div class="inputwrap">'+html+'<span id="tier"></span></div>';
 if(type==='range')note='<output id="v-'+k+'">'+s[k]+'</output>';
 return label(caption,html,note)
}
function select(k,caption,values=options[k]){
 return label(caption,'<select id="'+k+'" data-key="'+k+'">'+values.map(v=>'<option value="'+esc(v)+'"'+(v===s[k]?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>')
}
const toggle=(k,text,switcher=false)=>'<label class="check'+(switcher?' toggle':'')+'"><input type="checkbox" data-key="'+k+'" '+(s[k]?'checked':'')+'>'+text+'</label>';
const row=(content,cls='')=>'<div class="rows '+cls+'">'+content+'</div>';
const line='<div class="divider"></div>';
const hint=t=>'<p class="hint">'+t+'</p>';
const fold=(t,c,id)=>'<details data-detail="'+id+'"><summary>'+t+icon('chevron')+'</summary><div class="inset">'+c+'</div></details>';
function artRow(k){
 const a=asset(s[k]),t=slots[k][0],wide=['plate','surface','titleImage','ticketImage','battle','ribbon'].includes(k);
 const picker=['plate','hero','avatar','battle','medal','ribbon','titleImage'].includes(k);
 return '<div class="artrow">'+btn(picker?'browse':'upload','<span class="thumb'+(wide?' wideThumb':'')+'">'+(a?'<img alt="" src="'+a.url+'">':icon(picker?'photo':'upload'))+'</span><span class="desc">'+t+'<small>'+esc(a?.name||(picker?'Choose artwork':'Use a custom image'))+'</small></span>'+icon('right'),'selector','data-slot="'+k+'"')+
 (a?btn('clear',icon('x'),'square','data-slot="'+k+'" title="Remove '+t+'" aria-label="Remove '+t+'"'):picker?btn('upload',icon('upload'),'square','data-slot="'+k+'" title="Upload '+t+'" aria-label="Upload '+t+'"'):'')+'</div>'
}
function position(k){
 const p=pos[k];
 return s[k]?fold('Adjust position & size',input(p+'Zoom','Size (%)','range')+row(input(p+'X','Horizontal','range')+input(p+'Y','Vertical','range'))+btn('recenter','Reset position','outlined small','data-slot="'+k+'"'),p):''
}
function rankList(k){
 const type=slots[k][1],arr=catalog.filter(a=>a.type===type);
 return '<div><div class="label">'+slots[k][0]+btn('upload',icon('upload')+'Upload','textBtn','data-slot="'+k+'"')+'</div><div class="rankList">'+
 [null,...arr,...(custom[s[k]]?[custom[s[k]]]:[])].map(a=>{
  const id=a?.id||'',active=id===s[k],n=esc(a?.name||'None');
  return btn('pick',a?'<img alt="'+n+'" src="'+a.url+'">':'None',active?'active':'','data-slot="'+k+'" data-id="'+id+'" title="'+n+'" aria-pressed="'+active+'"')
 }).join('')+'</div></div>'
}
function profile(){
 return captureControls()+row(input('name','Player name')+input('level','Level','number')+input('star','★ Star','number'),'nameRow')+
 row(input('rating','Rating','number')+select('ratingColor','Rating color'),'wide')+
 row(toggle('hideLevel','Hide level')+toggle('hideRating','Hide rating'))+line+
 (s.titleImage?artRow('titleImage'):row(input('title','Title')+select('rarity','Title style'),'wide')+
 (s.rarity==='Custom'?row(input('titleBg','Strip color','color')+input('titleInk','Title text','color')):''))+
 '<div class="titleTools">'+btn('songs',icon('music')+'Song titles','outlined small songButton')+(s.titleImage?'':btn('browse',icon('photo')+'Graphics','outlined small','data-slot="titleImage"'))+'</div>'+
 '<div><span class="label">Possession</span><div class="chips">'+Object.entries(finishes).map(([n,colors])=>{
  const active=!s.surface&&s.finish===n;
  return btn('finish','<b style="background:linear-gradient(115deg,'+colors.join(',')+')">'+(active?icon('check'):'')+'</b>'+n,'swatch'+(active?' selected':''),'data-value="'+n+'" aria-pressed="'+active+'"')
 }).join('')+'</div></div>'+line+artRow('avatar')+artRow('plate')+
 fold('Name, color & transparency',toggle('fixed','Use arcade character spacing')+input('spacing','Name spacing','range')+row(input('ink','Name & level','color')+input('panelOpacity','Panel opacity (%)','range')),'type')
}
function captureControls(){
 return s.capture?'<div class="stack capture">'+hint('Editing a field replaces its original row. Turn these back on to restore the screenshot.')+row(toggle('keepInfo','Original stats')+toggle('keepTitle','Original title'))+'</div>':''
}
function artwork(){
 return btn('capture',icon('upload')+'Import gameplay screenshot','outlined')+captureControls()+select('layout','Badge layout')+artRow('plate')+position('plate')+row(input('baseColor','Base color','color')+input('panelOpacity','Panel opacity (%)','range'))+line+
 artRow('hero')+position('hero')+line+artRow('avatar')+position('avatar')+line+
 fold('Custom textures',hint('Use a transparent PNG to replace a layer. The title strip replaces the title text too.')+artRow('surface')+artRow('titleImage'),'textures')
}
function ranks(){
 return rankList('medal')+rankList('ribbon')+line+artRow('battle')+(!s.battle?input('battleText','Custom battle label','text','Optional'):'')+
 select('badgeStar','Stars beside rating',['0','1','2','3','4'])+hint('The emblem, its ribbon and the battle rank can be set independently.')
}
function extras(){
 return toggle('teamOn','Show team banner',true)+(s.teamOn?
 input('team','Team name')+row(select('teamTheme','Banner')+select('crest','Crest'))+(s.teamTheme==='Custom'?input('teamColor','Banner color','color'):'')+artRow('crestImage'):'')+line+
 toggle('ticketOn','Show ticket',true)+(s.ticketOn?(!s.ticketImage?input('ticket','Ticket text')+row(input('ticketCount','Multiplier')+select('ticketTheme','Accent')):'')+artRow('ticketImage'):'')+line+
 '<div class="stack"><h3>Design code</h3>'+hint('Copy your settings and any uploaded images to open the same badge on another device.')+row(btn('copySettings',icon('copy')+'Copy code','outlined small')+btn('paste','Paste code','outlined small'))+'</div>'
}
function fields(){
 const expanded=all('#fields details[open]').map(n=>n.dataset.detail);
 for(const b of all('[data-tab]')){const chosen=b.dataset.tab===tab;b.setAttribute('aria-selected',chosen);b.tabIndex=chosen?0:-1}
 $('#fields').innerHTML=({Profile:profile,Artwork:artwork,Ranks:ranks,Extras:extras})[tab]();
 for(const d of all('#fields details'))d.open=expanded.includes(d.dataset.detail);
 tierLabel()
}
function tierLabel(){
 const n=$('#tier');if(!n)return;
 const color=s.ratingColor==='Auto'?tier(s.rating):s.ratingColor;
 n.textContent=color;n.style.background='linear-gradient(105deg,'+ratingColors[RANKS.indexOf(color)].join(',')+')';
}


const svgURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
function styles(){
 $('#styles').innerHTML=presets.map((p,i)=>btn('style','<img alt="" src="'+svgURL(card({...initial,...p.data},{},'style'+i))+'"><span>'+esc(p.name)+'</span>','preset','data-index="'+i+'"')).join('')
}
function paint(){
 $('#preview').innerHTML=card(s,custom);
 $('#scale').value=s.scale;
 const [w,h]=size(s);
 $('#dimensions').textContent=w*s.scale+' × '+h*s.scale+' px';
 for(const key of ['keepInfo','keepTitle']){const el=$('[data-key="'+key+'"]');if(el)el.checked=s[key]}
 $('[data-go="undo"]').disabled=!undo.length;$('[data-go="redo"]').disabled=!redo.length;
 all('.preset').forEach((b,i)=>{
  const p={...initial,...presets[i].data},active=['plate','hero','avatar','finish','rarity','layout','teamTheme','teamOn','surface'].every(k=>s[k]===p[k]);
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
 });tierLabel()
}
function setBg(value){
 bg=value;$('#stage').dataset.background=bg;
 for(const b of all('[data-bg]'))b.setAttribute('aria-pressed',b.dataset.bg===bg)
}
function show(title,desc,html){
 $('#modalTitle').textContent=title;$('#modalDescription').textContent=desc;
 $('#modalBody').innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0
}
function closeModal(){if(modal.open)modal.close();$('#modalBody').replaceChildren()}
function songKey(t){
 return t.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,m=>String.fromCharCode(m.charCodeAt(0)-96)).replace(/[\s・'’“”?!.,-]/g,'')
}
function songDialog(){
 const genres=[...new Set(songs.map(v=>v.genre))];
 const preferred=['Alea jacta est!','ハルシナイト','Invitation','folern','ムリムリ進化論','Garakuta Doll Play','Xevel','祈 -我ら神祖と共に歩む者なり-'];
 const choices=songs.map(({title,artist},i)=>{
  const pos=preferred.indexOf(title);
  return {i,q:songKey(title+' '+artist),rank:title===s.title?-1:pos>=0?pos:99}
 }).sort((a,b)=>a.rank-b.rank);
 const kind=AJ_STYLES.includes(s.rarity)?s.rarity:'MASTER';
 show('Song titles','Choose an ALL JUSTICE title. You can still edit the text and style in Profile.',
  '<div class="songFilters">'+
  '<input id="songSearch" type="search" placeholder="Search by song or artist" aria-label="Search by song or artist" autocomplete="off" autofocus>'+
  '<select id="songGenre" aria-label="Filter by genre"><option value="">All genres</option>'+genres.map(g=>'<option value="'+esc(g)+'">'+esc(g)+'</option>').join('')+'</select>'+
  '<select id="songKind" aria-label="Chart difficulty">'+AJ_STYLES.map(t=>'<option value="'+t+'"'+(t===kind?' selected':'')+'>'+t+'</option>').join('')+'</select></div>'+
  '<div class="songResults" id="songResults" role="status"></div><div id="songGrid" class="grid songGrid"></div>');
 const search=$('#songSearch'),genre=$('#songGenre'),diff=$('#songKind'),grid=$('#songGrid');
 let matches=[],count=0;
 function add(){
  const start=count;
  count=Math.min(count+36,matches.length);
  const html=matches.slice(start,count).map(({i})=>{
   const {title,artist,genre,master,ultima}=songs[i],style=diff.value;
   const active=!s.titleImage&&s.title===title&&s.rarity===style;
   const lvl=style==='MASTER'?master:style==='ULTIMA'?ultima:'';
   const subtitle=artist+' · '+genre+(lvl?' · '+style+' '+lvl:'');
   return btn('useSong',titlePreview(title,style,'song-'+i+'-')+'<span>'+esc(subtitle)+'</span>','songChoice',
    'data-song="'+i+'" aria-pressed="'+active+'" aria-label="'+esc(title+' · '+subtitle)+'" title="'+esc(title+' · '+subtitle)+'"')
  }).join('');
  const old=$('#moreSongs');if(old)old.remove();
  grid.insertAdjacentHTML('beforeend',html);
  if(count<matches.length){
   grid.insertAdjacentHTML('beforeend','<button class="outlined small" id="moreSongs">Show more songs ('+(matches.length-count)+' left)</button>');
   $('#moreSongs').addEventListener('click',add)
  }
  if(!matches.length)grid.innerHTML='<div class="songEmpty">No matching titles. Try another difficulty or search term.</div>';
  $('#songResults').textContent=matches.length.toLocaleString('en-US')+' '+(matches.length===1?'title':'titles')+' · '+diff.value+(diff.value==='ULTIMA'?' charts only':'');
  if(start)grid.querySelectorAll('.songChoice')[start]?.focus()
 }
 function filter(){
  const q=songKey(search.value);
  matches=choices.filter(({i,q:key})=>(!genre.value||genre.value===songs[i].genre)&&(diff.value!=='ULTIMA'||songs[i].ultima)&&(!q||key.includes(q)));
  grid.replaceChildren();count=0;add();grid.scrollTop=0
 }
 search.addEventListener('input',filter);
 search.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&matches.length===1)grid.querySelector('.songChoice').click()});
 for(const sel of [diff,genre])sel.addEventListener('change',filter);
 filter();search.focus()
}
function gallery(k){
 let choices=[...Object.values(custom),...catalog].filter(a=>slots[k].slice(1).includes(a.type));
 const groups=[...new Set(choices.map(a=>a.group))],wide=k==='plate'||k==='battle'||k==='titleImage';
 const html='<div class="tools"><input type="search" id="search" placeholder="Search artwork" aria-label="Search artwork" autofocus><select id="group" aria-label="Filter collection"><option value="">All collections</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select>'+btn('upload',icon('upload')+'Upload','outlined','data-slot="'+k+'"')+'</div><div class="grid'+(wide?' landscape':'')+'" id="gallery"></div><div class="modalFooter"><span class="hint" id="results"></span>'+btn('clear','Remove layer','textBtn','data-slot="'+k+'"')+'</div>';
 show(slots[k][0],k==='plate'?'Event plates keep SEGA’s SAMPLE mark. Selecting a full plate clears the left illustration.':k==='battle'?'Choose your online battle rank.':k==='titleImage'?'Use an original title graphic or upload a full strip. Clear it to return to text.':'Filter by release or upload an image from this device.',html);
 if(k==='titleImage')$('#gallery').classList.add('titlesList');
 const grid=$('#gallery');
 function filter(){
  const q=$('#search').value.trim().toLowerCase(),g=$('#group').value;
  const found=choices.filter(a=>(!g||g===a.group)&&[a.name,a.group,a.id].join(' ').toLowerCase().includes(q));
  const list=document.createDocumentFragment();
  for(const a of found){
   const b=document.createElement('button'),t=document.createElement('span'),img=document.createElement('img');
   b.dataset.go='pick';b.dataset.id=a.id;b.dataset.slot=k;b.className='choice'+(s[k]===a.id?' active':'');
   b.title=a.name;b.setAttribute('aria-pressed',s[k]===a.id);
   img.alt='';img.loading='lazy';img.decoding='async';img.src=a.url;t.textContent=a.name;
   b.append(img,t);list.append(b)
  }
  grid.replaceChildren(list);grid.scrollTop=0;
  $('#results').textContent=found.length?found.length+' of '+choices.length+' images':'No matches. Try another collection.'
 }
 $('#search').addEventListener('input',filter);$('#group').addEventListener('change',filter);filter()
}
function resetPos(k){
 const p=pos[k];return p?{[p+'X']:0,[p+'Y']:0,[p+'Zoom']:p==='a'?100:initial[p+'Zoom']}:{}
}
function choose(k,id,art=custom){
 const next={[k]:id,...resetPos(k)};
 if(k==='plate'){next.capture=false;next.keepTitle=false;next.keepInfo=false}
 if(k==='plate'&&(art[id]||keyed.get(id))?.type==='plate')next.hero='';
 if(k==='plate'&&id||k==='hero'&&id)next.layout='Illustrated';
 if(id==='ref-mate-plate')next.layout='Standard';
 if(k==='avatar'&&keyed.get(id)?.name==='Chuni Penguin')Object.assign(next,{aX:-3,aY:7,aZoom:133});
 if(k==='avatar'&&keyed.get(id)?.name==='NEW 15')Object.assign(next,{aX:2,aY:10,aZoom:110});
 if(k==='battle')next.battleText='';
 if(k==='hero'&&art[id])next.hZoom=100;
 if(k==='avatar'&&art[id])next.aZoom=100;
 closeModal();push(next,true,'',art)
}
function loadImage(src){
 return new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Cannot decode image'));img.src=src
 })
}
function canvasImage(im,w=im.naturalWidth,h=im.naturalHeight){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);
 return c
}
async function upload(file,k){
 if(!file||(!slots[k]&&k!=='capture'))return;
 if(!['image/webp','image/png','image/jpeg','image/avif'].includes(file.type)||file.size>30000000){notice('Choose a PNG, JPEG, AVIF or WebP up to 30 MB.');return}
 const src=URL.createObjectURL(file);
 try{
  const im=await loadImage(src),r=Math.min(1,(k==='plate'?2048:1200)/Math.max(im.naturalWidth,im.naturalHeight));
  if(k==='capture'){cropDialog(im,file.name);return}
  const c=canvasImage(im,Math.max(1,Math.round(im.naturalWidth*r)),Math.max(1,Math.round(im.naturalHeight*r)));
  const id='local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const entry={id,name:file.name,group:'My images',type:k==='plate'?'plate':slots[k][1],url:c.toDataURL('image/png')};
  choose(k,id,{...custom,[id]:entry})
 }catch{notice('This image could not be opened. Try a PNG file.')}
 finally{URL.revokeObjectURL(src)}
}
function cropDialog(image,name){
 const w=image.naturalWidth,h=image.naturalHeight,ratio=154/480;
 const max=Math.floor(Math.min(w,h/ratio));
 const isFull=w/h<2.45;
 const startW=Math.max(1,Math.min(max,Math.round(isFull?w*.293:w)));
 const field=(id,text,val,limit)=>'<label><span class="caption">'+text+'</span><input id="crop'+id+'" type="number" min="'+(id==='W'?1:0)+'" max="'+limit+'" value="'+val+'"></label>';
 show('Import gameplay screenshot','Frame the plate above the ticket. Drag the preview to move the crop or enter pixel coordinates.',
 '<div class="stack"><canvas id="cropCanvas" width="960" height="308"></canvas><div class="rows">'+field('X','Left',0,w-1)+field('Y','Top',0,h-1)+field('W','Width',startW,max)+'</div>'+
 hint('Only this crop is stored. Project and SVG files include the original pixels under any edits. Use a PNG export to flatten the result.')+
 '<div class="rowEnd">'+btn('close','Cancel')+'<button class="primary" id="cropUse">Use this crop</button></div></div>');
 const c=$('#cropCanvas'),ctx=c.getContext('2d'),left=$('#cropX'),top=$('#cropY'),width=$('#cropW');
 let bounds;
 function update(){
  const cw=Math.round(clamp(width.value,1,max)),ch=Math.max(1,Math.round(cw*ratio));
  const x=Math.round(clamp(left.value,0,w-cw)),y=Math.round(clamp(top.value,0,h-ch));
  bounds=[x,y,cw,ch];
  ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(image,x,y,cw,ch,0,0,c.width,c.height);
  ctx.strokeStyle='#ffc900';ctx.lineWidth=2;ctx.setLineDash([6,5]);
  ctx.strokeRect(249,146,546,144);ctx.strokeRect(249,80,690,60)
 }
 function sync(){[left.value,top.value,width.value]=bounds}
 for(const el of [left,top,width]){el.addEventListener('input',update);el.addEventListener('change',sync)}
 let drag;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...bounds]};
 c.onpointermove=e=>{
  if(!drag)return;
  const [mx,my,x,y,cw]=drag;
  left.value=Math.round(x-(e.clientX-mx)*cw/c.clientWidth);top.value=Math.round(y-(e.clientY-my)*cw/c.clientWidth);
  update();sync()
 };
 c.onlostpointercapture=()=>drag=null;
 $('#cropUse').onclick=()=>{
  const off=document.createElement('canvas');off.width=Math.min(2400,bounds[2]);off.height=Math.round(off.width*ratio)||1;
  off.getContext('2d').drawImage(image,...bounds,0,0,off.width,off.height);
  const id='local-'+Date.now().toString(36);
  const a={id,name,group:'My images',type:'plate',url:off.toDataURL('image/png')};
  closeModal();
  push({capture:true,keepInfo:true,keepTitle:true,teamOn:false,ticketOn:false,plate:id,avatar:'',hero:'',layout:'Illustrated',panelOpacity:100,
    finish:'Normal',surface:'',ribbon:'',medal:'',battle:'',battleText:'',titleImage:'',...resetPos('plate')},true,'',{...custom,[id]:a})
 };
 update()
}
// Inline on-demand artwork so PNG and SVG exports also work away from the site.
async function standalone(){
 const state=s,art={...custom};
 const ids=new Set(Object.keys(slots).map(k=>state[k]).filter(Boolean));
 await Promise.all([...ids].map(async id=>{
  const a=art[id]||keyed.get(id);
  if(a && (a.url.startsWith('art/') || a.url.startsWith('data:image/webp;'))){
   art[id]={...a,url:canvasImage(await loadImage(a.url)).toDataURL('image/png')}
  }
 }));
 return card(state,art,'chuni',state.scale)
}
async function pngCanvas(){
 const source=await standalone();
 const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
 // For an all-bitmap plate, draw each component at its integer location.
 // This avoids resampling or nested SVG image decoding on the 1x export path.
 const layers=[...svg.querySelectorAll('[data-layer]')];
 if(layers.length&&layers.every(l=>Array.from(l.children).every(c=>c.localName==='image'))){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=+svg.getAttribute('width');canvas.height=+svg.getAttribute('height');
  const nativeScale=canvas.width/Number(svg.getAttribute('viewBox').split(' ')[2]);
  const pictures=layers.flatMap(l=>[...l.children]);
  const bitmaps=await Promise.all(pictures.map(p=>loadImage(p.getAttribute('xlink:href'))));
  ctx.imageSmoothingEnabled=false;
  pictures.forEach((p,i)=>ctx.drawImage(bitmaps[i],...['x','y','width','height'].map(k=>Number(p.getAttribute(k))*nativeScale)));
  return canvas
 }
 return canvasImage(await loadImage(svgURL(source)))
}
async function pngBlob(){
 const canvas=await pngCanvas();
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Empty image')),'image/png'))
}
function save(blob,extension){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(blob);link.download='CHUNITHM-'+(s.name.replace(/[^a-z0-9\u3000-\u9fff_-]/gi,'')||'badge')+'.'+extension;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
async function clipboardText(value){
 const text=await value;
 try{await navigator.clipboard.writeText(text);notice('Copied to clipboard')}
 catch{
  show('Copy text','Use ⌘C or Ctrl+C to copy the selected text.','<textarea readonly id="copyText" aria-label="Copy text"></textarea>');
  $('#copyText').value=text;$('#copyText').select()
 }
}
async function copyImage(){
 const png=pngBlob();
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);notice('Image copied')}
 catch{save(await png,'png');notice('Clipboard unavailable. Saved the PNG instead.')}
}
function about(){
 show('Help & credits','CHUNITHM Badge Studio','<div class="about stack">'+
 '<h3>Make a badge</h3><p>Pick a style, then enter your name, title and scores. Presets keep your text and rating. The starting numbers are examples. Use Artwork to choose separate illustrations and adjust their crops. Extras controls the team and ticket. The grid and scene behind the preview stay out of exports.</p>'+
 '<h3>Song titles</h3><p>In Profile, choose Song titles to browse the Japanese catalog by song, artist or genre. Select EXPERT, MASTER or ULTIMA to preview its ALL JUSTICE strip. ULTIMA lists only songs with that chart. Choose Gold or Platinum in Title style for the earlier strips. Graphics opens the illustrated titles.</p>'+
 '<h3>Keep your work</h3><p>Save project downloads an editable JSON file, including your selected uploads. Open restores it. Browser autosave is best effort. Copy image and PNG export use your selected size. SVG keeps editable text, so font appearance can vary by device.</p>'+
 '<h3>Original examples</h3><p>Mate PLUS loads the 253 × 91 player panel from SEGA’s User Box. Gameplay loads the 480 × 166 illustrated panel from the English guide. Both combine screenshot-derived pieces at 1×. Edits and larger exports use scalable lettering. Custom text, title effects, crests and finishes can differ from the cabinet. Event previews keep the SAMPLE mark.</p>'+
 '<h3>Bring your own plate</h3><p>Under Artwork, choose Import gameplay screenshot to crop the top-left badge. Match the yellow outlines to the title and name rows. The crop includes all visible pixels. Editing a row covers those pixels. To hide the underlying image data, share only a flattened PNG.</p>'+
 '<p>Character art, backgrounds and rank graphics from <a href="https://chunithm.sega.jp/profile-maker/card/" target="_blank" rel="noopener noreferrer">SEGA’s profile maker</a>. Event previews from <a href="https://info-chunithm.sega.jp/" target="_blank" rel="noopener noreferrer">CHUNITHM news</a>. Layout references from <a href="https://chunithm.org/basic/" target="_blank" rel="noopener noreferrer">CHUNITHM guide</a> and SEGA. CHUNITHM and its artwork belong to SEGA and the respective rights holders. This tool is unaffiliated with SEGA.</p></div>')
}
function menu(open){$('#copyMenu').hidden=!open;$('[data-go="copyMenu"]').setAttribute('aria-expanded',open)}
function applyPreset(i){
 const next={...initial,...presets[i].data};
 for(const k of ['name','level','rating','ratingColor','hideLevel','hideRating','title','team','ticket','ticketCount','scale'])next[k]=s[k];
 push(next)
}
function changeTab(name){
 tab=name;last='';fields()
}
function shuffle(){
 function pick(t){const list=catalog.filter(a=>a.type===t);return list[Math.floor(Math.random()*list.length)].id}
 push({plate:pick('stage'),hero:pick('portrait'),avatar:pick('portrait'),layout:'Illustrated',capture:false,keepInfo:false,keepTitle:false,...resetPos('plate'),...resetPos('hero'),...resetPos('avatar')})
}
const actions={
 songs:songDialog,
 useSong:b=>{
  const pick=songs[+b.dataset.song],rarity=$('#songKind').value;
  closeModal();push({title:pick.title,rarity,titleImage:'',keepTitle:false,originalPixels:false})
 },
 undo:()=>step(undo,redo),redo:()=>step(redo,undo),reset:()=>{push({...start},true,'',{});notice('Badge reset. Undo restores your previous design.')},
 example:b=>{push({...examples[+b.dataset.index]});notice('Loaded the in-game example at 1×. Undo restores your design.')},
 capture:()=>{uploadSlot='capture';$('#file').click()},
 save:()=>save(new Blob([project()],{type:'application/json'}),'json'),open:()=>$('#project').click(),
 style:b=>applyPreset(+b.dataset.index),shuffle,
 zoom:()=>show('Preview', $('#dimensions').textContent,'<div class="big" data-background="'+bg+'">'+card(s,custom,'zoom')+'</div>'),
 close:closeModal,about,clear:b=>choose(b.dataset.slot,''),browse:b=>gallery(b.dataset.slot),pick:b=>choose(b.dataset.slot,b.dataset.id),
 upload:b=>{uploadSlot=b.dataset.slot;closeModal();$('#file').click()},
 recenter:b=>push(resetPos(b.dataset.slot)),finish:b=>push({finish:b.dataset.value,surface:''}),
 png:async()=>save(await pngBlob(),'png'),svg:async()=>save(new Blob([await standalone()],{type:'image/svg+xml;charset=utf-8'}),'svg'),
 copyMenu:()=>menu($('#copyMenu').hidden),copySettings:()=>clipboardText(project()),copyPNG:copyImage,
 copySVG:()=>clipboardText(standalone()),copyURL:async()=>clipboardText((await pngCanvas()).toDataURL('image/png')),
 copyMD:async()=>clipboardText('![CHUNITHM badge]('+(await pngCanvas()).toDataURL('image/png')+')'),
 paste:()=>show('Open design code','Paste a code copied from another badge.','<textarea id="pasteText" aria-label="Design code" autofocus></textarea><div class="modalFooter"><span id="codeError" role="alert" class="hint"></span>'+btn('apply','Open badge','primary')+'</div>'),
 apply:()=>{try{loadProject($('#pasteText').value)}catch{$('#codeError').textContent='This code is incomplete or invalid.'}}
};
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!b||b.dataset.go!=='copyMenu')menu(false);
 if(!b||b.disabled)return;
 if(b.dataset.tab){changeTab(b.dataset.tab);return}
 if(b.dataset.bg){setBg(b.dataset.bg);return}
 try{await actions[b.dataset.go]?.(b)}
 catch(error){console.error(error);notice('Could not complete that action. Save the project to keep your work.')}
});
$('#fields').addEventListener('input',e=>{
 const el=e.target,k=el.dataset.key;if(!k)return;
 const value=normalize(k,el.type==='checkbox'?el.checked:el.value);
 const redraw=['teamOn','ticketOn','teamTheme','rarity','layout'].includes(k);
 const change={[k]:value};
 if(k==='layout'){
  Object.assign(change,resetPos('plate'),{capture:false,keepInfo:false,keepTitle:false});
  if(value==='Standard')Object.assign(change,{plate:'ref-mate-plate',hero:'',panelOpacity:100});
  else if(s.plate==='ref-mate-plate')Object.assign(change,{plate:'ref-play-plate',hero:''})
 }
 push(change,redraw,el.type==='checkbox'||el.tagName==='SELECT'?'':k);
 if(el.type==='range')$('#v-'+k).value=value
});
$('#fields').addEventListener('focusout',e=>{
 last='';if(e.target.type==='number')e.target.value=s[e.target.dataset.key]
});
$('#scale').addEventListener('change',e=>push({scale:+e.target.value},false));
$('#file').addEventListener('change',e=>{const file=e.target.files[0];e.target.value='';upload(file,uploadSlot)});
$('#project').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{loadProject(await file.text())}catch{notice('Could not read this badge project. Choose a saved JSON file.')}
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
modal.addEventListener('cancel',()=>$('#modalBody').replaceChildren());
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(modal.open)return;
 if(e.target.dataset.tab&&['ArrowLeft','ArrowRight'].includes(e.key)){
  const tabs=all('[data-tab]'),b=tabs[(tabs.indexOf(e.target)+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];b.focus();changeTab(b.dataset.tab);e.preventDefault();return
 }
 if(!(e.metaKey||e.ctrlKey))return;
 if(e.key.toLowerCase()==='s'){e.preventDefault();actions.save();return}
 if(e.target.matches('input,textarea,select'))return;
 if(e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?actions.redo():actions.undo()}
 if(e.key.toLowerCase()==='y'){e.preventDefault();actions.redo()}
});
try{const stored=localStorage.getItem(storageKey);if(stored){const restored=readProject(stored);s=restored.state;custom=restored.local}}catch{}
document.documentElement.style.setProperty('--game','url("'+keyed.get(initial.plate).url+'")');
setBg(bg);styles();fields();paint();
})();
