'use strict';
const RANKS=['Green','Orange','Red','Purple','Bronze','Silver','Gold','Platinum','Rainbow','Kiwami'];
const THRESHOLDS=[0,4,7,10,12,13.25,14.5,15.25,16,17];
const ratingColors=[
 ['#bfff41','#4ce803','#0bbb11'],['#ffea24','#ff9416','#fa5a00'],['#ffb169','#ff4648','#df001a'],['#ffc4ff','#db45ea','#9224cb'],
 ['#ffe6b3','#d59059','#a45132'],['#ffffff','#d1eaf3','#8faaba'],['#fff6a3','#ffe325','#f79200'],['#fff1ca','#fff','#ffaa64'],
 ['#d234f0','#ffad39','#ebf251','#4ef97e','#28dbff'],['#ffe69b','#ff68d3','#ba5ffb','#366df3','#18ffd6']];
const finishes={
 Normal:['#f9fafc','#d2d3d8','#b9bbc0','#fff','#f7f8fa'], Silver:['#00eaf3','#00bcfd','#00f8f4','#50caff','#06f4ff'],
 Gold:['#fff11b','#ff8a00','#ffd402','#ffff19','#ffdb01'],Platinum:['#fff2b8','#ffd393','#ffc38b','#fff','#ffe19b'],
 Rainbow:['#ffccb8','#ffd2e7','#ebbcfe','#9ce7ff','#a2ffbe','#ffe936'],Kiwami:['#ffb6f3','#e9f5ff','#d0a5ff','#fffef8','#a0edff','#ffd8be','#ffd3fc']};
const titles={
 Normal:['#e6e4e1','#fbfbfb','#d5d2d0','#cbc7c2'],Bronze:['#ffd5ba','#fff1e4','#fa9869','#df754d'],
 Silver:['#fff','#faffff','#c7f3ff','#a8e8ff'],Gold:['#fffbcb','#fffef2','#fff784','#ffb227'],
 Platinum:['#fffbc9','#fffee6','#fff6ad','#ffda8e'], Rainbow:['#b0efff','#ffd7e9','#feff9f','#b4ffdc','#b1e1ff'],
 EXPERT:['#ffed57','#d41719'],MASTER:['#fffce4','#9929d8'],ULTIMA:['#23151d','#4b2741','#1c0716','#110514'],Custom:['#fff','#fff']};
const teams={'Black':['#171719','#393a3e','#131317'],'Silver':['#51555a','#babec7','#59616c'],'Gold':['#7d4a01','#dda91a','#965407'],'Rainbow':['#5f55d9','#be409a','#dc364f','#d9b222','#189966'],'Custom':['#155582','#283385']};
function tier(r){return RANKS[THRESHOLDS.filter(t=>+r>=t).length-1]||'Green'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c])).replace(/[\x00-\x08\x0b-\x1f]/g,'')}
function clamp(n,lo,hi){return Math.min(Math.max(+n||0,lo),hi)}

// Shared by the title chooser, badge preview and both export formats.
// Artwork coordinates are in a 346 x 30 title strip.
const AJ_STYLES=['EXPERT','MASTER','ULTIMA'];
function titleMarkup(label,kind,uid,bg='#eeeeee',fg='#161616'){
 const exp=kind==='EXPERT',mas=kind==='MASTER',ult=kind==='ULTIMA',aj=exp||mas||ult;
 const asian=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(label);
 const legacy=kind==='Platinum'||kind==='Gold';
 const font=asian?'Hiragino Sans, Yu Gothic, Meiryo, Noto Sans CJK JP, sans-serif':
   legacy?'Lucida Grande, Helvetica Neue, Helvetica, Arial, sans-serif':'Helvetica Neue, Helvetica, Arial, Hiragino Sans, Yu Gothic, sans-serif';
 const weight=asian?600:aj?500:400;
 const size=asian?19.1:legacy?20.2:20.9;
 const ink=kind==='Custom'?fg:'#060606';
 const center=mas?['#fffdce','#fffde6','#fff3ac','#ffeea5']:exp?['#fffcb6','#fffcac','#fffc94','#fffb6c','#fff14e','#fbcc3e','#efb647','#e8ab46','#e8ab46']:
  ult?['#fffbdb','#fffef0','#fff7c7','#f9efba']:kind==='Custom'?[bg,bg]:titles[kind]||titles.Normal;
 const grad=(id,list,h=false,stops=null)=>'<linearGradient id="'+uid+id+'" x2="'+(h?1:0)+'" y2="'+(h?0:1)+'">'+
  list.map((v,i)=>'<stop offset="'+(stops?stops[i]:i/(list.length-1))+'" stop-color="'+v+'"/>').join('')+'</linearGradient>';
 const outer=uid+'outside',fill=uid+'center';
 const radius=ult?3.4:4.5;
 const shape='<rect x="2" y="'+(mas||exp?3.5:2.1)+'" width="342" height="'+(mas||exp?23.2:25.8)+'" rx="'+radius+'"/>';
 let defs='<clipPath id="'+outer+'">'+shape+'</clipPath>'+grad('center',center,kind==='Rainbow',
   exp?[0,.21,.36,.46,.49,.56,.64,.78,1]:mas?[0,.49,.55,1]:ult?[0,.515,.545,1]:center.length===4?[0,.485,.515,1]:null);
 let out='<rect x=".4" y=".5" width="345.2" height="29.1" rx="5.3" fill="#fff" stroke="#acabb3" stroke-width=".7"/>';
 out+='<g clip-path="url(#'+outer+')"><path d="M0 0H346V30H0Z" fill="url(#'+fill+')"/>';
 if(mas||exp){
  defs+=grad('tip',mas?['#be4bff','#a832f1','#9026d2']:['#ff3939','#e92725','#b90807'])+
    grad('sash',mas?['#f0cbdc','#eec6d5','#e4a6a3','#e4a19c']:['#ffcf88','#ffbe70','#f6ab3e','#cf651d','#c95e18'])+
    grad('rim',mas?['#dc95ee','#a74bda']:['#ff7975','#d83f3a']);
  for(const x of [0,1]){
   out+='<g transform="'+(x?'matrix(-1 0 -1.867 1 369 0)':'translate(0 0)')+'"><path d="M-14 30L14 0H57L29 30Z" fill="url(#'+uid+'sash)" opacity=".91"/>'+
   '<path d="M29 30L57 0H60L32 30Z" fill="#fffbeb" opacity=".48"/>'+
   '<path d="M32 30L60 0H63L35 30Z" fill="'+(mas?'#d380e6':'#fc7339')+'" opacity=".52"/></g>'
  }
  out+='<path d="M0 0H20L0 20ZM346 30H326L346 10Z" fill="url(#'+uid+'tip)"/>'+
  '<rect x="2.8" y="4.15" width="340.5" height="21.9" rx="3.3" fill="none" stroke="url(#'+uid+'rim)" stroke-width="1.35"/>';
 }else if(ult){
  defs+=grad('flame',['#da495e','#ff6880','#fb7086','#ef5269','#d5384a']);
  for(const x of [0,1]){
   out+='<g transform="'+(x?'translate(346 30) rotate(180)':'translate(0 0)')+'"><path d="M-10 29L17 1H63L36 29Z" fill="url(#'+uid+'flame)"/>'+
   '<path d="M-2 29L25 1H38L11 29ZM14 29L41 1H43L16 29Z" fill="#723338" opacity=".33"/>'+
   '<path d="M22 29L49 1H51L24 29Z" fill="#fff" opacity=".27"/></g>'
  }
  out+='<path d="M0 0H22L0 22ZM346 30H324L346 8Z" fill="#211c23"/>'+
   '<rect x="2.8" y="2.9" width="340.4" height="24" rx="3" fill="none" stroke="#211f20" stroke-width="1.55"/>';
 }else{
  out+='<path d="M3 3H343V6H3Z" fill="white" opacity=".26"/>';
  if(legacy)out+='<path d="M2 3H9L14 27H2ZM344 3H335L330 27H344Z" fill="#ffbf82" opacity=".23"/>';
 }
 if(aj||legacy){
  defs+='<pattern id="'+uid+'grain" patternUnits="userSpaceOnUse" width="2.85" height="2.85"><path d="M0 2.85L2.85 0" stroke="#fff" stroke-width=".49" opacity=".14"/></pattern>';
  out+='<rect x="4" y="15.5" width="338" height="10.5" fill="url(#'+uid+'grain)"/>'
 }
 out+='</g>';
 // The cabinet keeps the same cap height for long song names, narrowing the run.
 const widths=Array.from(label).map(c=>/[^\x00-\x7f]/.test(c)?1:/[lijI!.,' :|]/.test(c)?.255:/[frt()\[\]]/.test(c)?.35:/[mW@%]/.test(c)?.9:/[A-Z]/.test(c)?.686:.55);
 let advance=widths.reduce((x,y)=>x+y,0)*size;
 if(typeof document!=='undefined'&&typeof CanvasRenderingContext2D!=='undefined'){
  const ctx=titleMarkup.measure||(titleMarkup.measure=document.createElement('canvas').getContext('2d'));
  if(ctx?.measureText){ctx.font=weight+' '+size+'px '+font;advance=ctx.measureText(label).width||advance}
 }
 const low=aj&&!asian&&/[gjpqy,;]/.test(label);
 const sx=Math.min(asian?1.006:legacy?1.013:aj?.99:1,(aj?303:330)/Math.max(advance,1)),sy=asian?.923:low?.939:1;
 const base=asian?21.82:legacy?23.4:low?20.93:22.65;
 out+='<g transform="translate('+(aj?174.8:173.6)+' '+base+') scale('+sx.toFixed(4)+' '+sy+')"><text x="0" y="0" fill="'+ink+
  '" font-family="'+font+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="middle" xml:space="preserve" text-rendering="geometricPrecision"'+
  (asian?' stroke="'+ink+'" stroke-width=".18" stroke-linejoin="round"':aj?'':' stroke="'+ink+'" stroke-width=".34"')+'>'+esc(label)+'</text></g>';
 return '<defs>'+defs+'</defs>'+out
}
function titlePreview(str,style,key){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="346" height="30" viewBox="0 0 346 30" aria-hidden="true">'+titleMarkup(str,style,key)+'</svg>'
}


function artFactory(catalog){
 const keyed=new Map(catalog.map(a=>[a.id,a]));
 const byName=(type,name)=>catalog.find(a=>a.type===type&&a.name===name)?.id||'';
 const portrait=n=>byName('portrait',n);
 const sky=i=>byName('stage','Skyline '+String(i).padStart(2,'0'));
 const initial={
 name:'Sp9rk1e',level:'99',star:'1',rating:'16.75',ratingColor:'Auto',hideRating:false,hideLevel:false,
 originalPixels:false,title:'Alea jacta est!',rarity:'Platinum',titleBg:'#eaecff',titleInk:'#171720',titleImage:'',
 team:'CHUNITHM',teamOn:true,teamTheme:'Black',teamColor:'#394895',crest:'Shield',crestImage:'',
 layout:'Illustrated',fixed:true,capture:false,keepInfo:false,keepTitle:false,finish:'Rainbow',surface:'',plate:sky(3),hero:portrait('X-VERSE 18'),avatar:portrait('NEW 15'),baseColor:'#eeeeee',
 hX:0,hY:0,hZoom:110, aX:2,aY:10,aZoom:110,pX:0,pY:0,pZoom:100, panelOpacity:93,
 medal:byName('medal','∞'),ribbon:byName('ribbon','V'),battle:'',badgeStar:'0',battleText:'',
 ticketOn:false,ticket:'マップ進行×6倍チケット',ticketCount:'6',ticketTheme:'Gold',ticketImage:'',
 spacing:6,ink:'#0a0a0b',scale:3
 };
 const presets=[
 {name:'Sky blue',data:{}},
 {name:'Gameplay',data:{baseColor:'#f0edef',plate:'ref-play-plate',hero:'',avatar:'ref-play-face',aZoom:100,aX:0,aY:0,finish:'Normal',teamTheme:'Rainbow',crest:'Crown',hZoom:110,rarity:'MASTER',medal:'',ribbon:'',ticketOn:true,panelOpacity:100}},
 {name:'Amber',data:{plate:sky(1),hero:portrait('Chuni Penguin'),avatar:portrait('Chuni Penguin'),finish:'Gold',teamTheme:'Black',rarity:'Gold',crest:'Shield',hZoom:105,aZoom:133,aX:-3,aY:7}},
 {name:'Daybreak',data:{plate:sky(4),hero:portrait('X-VERSE 35'),avatar:portrait('Original 02'),aX:0,aY:1,finish:'Platinum',teamTheme:'Gold',rarity:'Silver',crest:'Crown'}},
 {name:'Neon',data:{plate:byName('stage','Map 12'),hero:portrait('X-VERSE 12'),avatar:portrait('X-VERSE 40'),aX:0,aY:1,finish:'Kiwami',teamTheme:'Rainbow',rarity:'ULTIMA',titleImage:byName('titleImage','AIR PLUS FOREVER'),crest:'Shield'}},
 {name:'Mate PLUS',data:{layout:'Standard',aX:0,aY:0,aZoom:100,name:'CHUNITHM',level:'2',rating:'3.22',title:'NEW COMER',plate:'ref-mate-plate',hero:'',avatar:'ref-mate-face',finish:'Normal',teamOn:false,rarity:'Normal',medal:'',ribbon:'',battle:'',star:'0',ticketOn:false,baseColor:'#e9e9e9',panelOpacity:100}}
 ];
 const examples=[
  {...initial,...presets[5].data,originalPixels:true,scale:1},
  {...initial,...presets[1].data,rarity:'Platinum',originalPixels:true,scale:1,name:'CODEX',hideLevel:true,hideRating:true,star:'0',team:'CHQ2K13'}
 ];
 function size(s){
  return s.plate==='ref-mate-plate'&&s.layout==='Standard'?[253,s.ticketOn?101:91]:[480,s.ticketOn?166:154]
 }
 function card(s,custom={},k='b',scale=1){
 const id=n=>k+'-'+n,ref=n=>'url(#'+id(n)+')';
 const original=!!s.originalPixels&&scale===1&&s.scale===1;
 const asset=x=>custom[x]||keyed.get(x), h=s.ticketOn?166:154;
 let defs='',out='';
 const layers={};
 const layer=n=>{layers[n]=out;out=''};
 function grad(n,colors,dir='v'){
 let xy=dir==='h'?'x2="1" y2="0"':dir==='d'?'x2="1" y2=".24"':'x2="0" y2="1"';
 defs+='<linearGradient id="'+id(n)+'" '+xy+'>'+colors.map((c,i)=>'<stop offset="'+(typeof c==='string'?i/(colors.length-1):c[0])+'" stop-color="'+(typeof c==='string'?c:c[1])+'"/>').join('')+'</linearGradient>';
 return ref(n)
 }
 const rect=(x,y,w,h,r,f,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+a+'/>';
 const path=(d,f,a='')=>'<path d="'+d+'" fill="'+f+'" '+a+'/>';
 const clip=(n,shape)=>{defs+='<clipPath id="'+id(n)+'">'+shape+'</clipPath>';return '<g clip-path="'+ref(n)+'">'};
 const img=(key,x,y,w,h,fit='xMidYMid meet',attr='')=>{let url=asset(key)?.url;return !url?'':'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="'+fit+'" xlink:href="'+url+'" '+attr+'/>'};
 const txt=(str,x,y,size,fill,weight='normal',anchor='start',extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" text-anchor="'+anchor+'" '+extra+'>'+esc(str)+'</text>';
 const letters=(str,max,sz,sp=0)=>{const cs=Array.from(str),n=cs.reduce((a,c)=>a+(/[^\x00-\x7f]/.test(c)?1:/[iltI1 .!]/.test(c)?.31:/[mwMW]/.test(c)?.91:.61),0);return +Math.min(sz,max/(n+Math.max(0,cs.length-1)*sp/sz||1)).toFixed(2)};
 const star=(x,y,r,fill,stroke='#fff',w=1)=>{let d='';for(let i=0;i<10;i++){let a=i*.2*Math.PI,rad=r*(i%2?.46:1);d+=(i?'L':'M')+(x+Math.sin(a)*rad).toFixed(2)+' '+(y-Math.cos(a)*rad).toFixed(2)}return path(d+'Z',fill,'stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"')};
 const glint=(x,y,r)=>'<g opacity=".80" transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M-12 0 Q-1.7 -.4 0-11 Q.6-1.1 12 0 Q1.1 1 0 11 Q-1.6 .6-12 0','#fff')+'</g>';
 const plated=asset(s.plate)?.type==='plate',standard=s.layout==='Standard';
 const bx=standard?62:0, bw=standard?412:480, corner=standard||plated?0:9;
 out+=clip('outer',rect(bx,0,bw,standard?150:154,corner,'white'));
 if(!s.capture)out+=rect(0,0,480,154,9,s.baseColor);
 if(s.plate){
 const z=s.pZoom/100, w=480*z,ph=(plated?154:240)*z;
 out+=img(s.plate,240-w/2+s.pX,77-ph/2+s.pY,w,ph,plated?'none':'xMidYMid slice')
 }else if(standard){
 out+=rect(bx+.5,.5,bw-1,149,0,grad('wash',[[0,'#e5e4e6'],[.5,'#fff'],[.51,s.baseColor],[1,'#f3f3f4']]),'stroke="#fefeff" stroke-width="1"');
 }else out+=rect(0,0,480,154,9,grad('wash',['#bdbdbd','#f6f6f6','#e7e7e7']),'opacity=".22"');
 if(s.hero){
 const sz=s.hZoom*1.54;
 const edge=65+sz/2+s.hX;
 defs+='<linearGradient id="'+id('fade')+'"><stop offset="0" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="'+id('soft')+'" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1450" height="1200">'+rect(-500,-500,Math.max(0,edge+470),1200,0,'white')+rect(edge-30,-500,30,1200,0,ref('fade'))+'</mask>';
 out+='<g mask="'+ref('soft')+'">'+img(s.hero,65-sz/2+s.hX,154-sz+s.hY,sz,sz,'xMidYMax meet')+'</g>';
 }
 out+='</g>';
 layer('plate');
 if(s.teamOn){
 const rainbow=s.teamTheme==='Rainbow';
 // Rainbow spans the outer foil too. Inside the inset, the same spectrum is darker.
 const fill=grad('team',s.teamTheme==='Custom'?[s.teamColor,s.teamColor]:rainbow?
    [[0,'#776ead'],[.09,'#985da7'],[.19,'#af499f'],[.30,'#af3e86'],[.40,'#af3660'],[.49,'#af3f3b'],[.57,'#af5c2c'],[.64,'#af8423'],[.73,'#afaf1c'],[.8,'#a4ae1a'],[.87,'#70a026'],[.94,'#358535'],[1,'#0b713c']]:teams[s.teamTheme],rainbow?'h':'v');
 const metal=grad('teamlabel',rainbow?[[0,'#9ffeff'],[.1,'#98faff'],[.21,'#b6afff'],[.36,'#ff91ff'],[.47,'#ff85ed'],[.59,'#ff858d'],[.69,'#ffdf6a'],[.76,'#ffff54'],[.84,'#f2ff5a'],[.93,'#9aff79'],[1,'#34c97d']]:['#acbccd','#e6f5f7','#a6bfca','#dfeafa'],'h');
 const shine=grad('teamglow',[[0,'#ffffff'],[.48,'#ffffff'],[.51,'#cbfafa'],[1,'#69677b']]);
 out+=rect(122,5.5,349,32,2,'#1e172c','opacity=".45"')+
      rect(123,6.5,347,29.5,1,rainbow?'#c6c5cb':'#fff','stroke="#595564" stroke-width=".65"')+
      rect(124,8.6,344,25.9,.5,metal,'stroke="#645b6e" stroke-opacity=".55" stroke-width=".75"')+
      rect(198.25,10.7,268,22.3,.3,fill)+path('M198.5 33V11.5H466','none','stroke="#161322" stroke-width="1" opacity=".46"');
 out+=clip('band',rect(124,8.6,344,25.9,.6,'#fff'));
 for(let x=105;x<=475;x+=4)out+=path('M'+x+' 35l28-28','none','stroke="#ffffff" stroke-width=".72" opacity=".055"');
 out+=rect(124,19,345,3,0,shine,'opacity=".075"')+rect(125,21.4,343,.5,0,'#fff','opacity=".13"')+'</g>';
 const face='font-family="Helvetica Neue, Helvetica, Arial, Hiragino Sans, sans-serif"';
 out+=txt('TEAM',166.5,27.7,15.5,'#314453',700,'middle',face+' letter-spacing=".2"');
 const tsz=letters(s.team,255,17.5,.2);
 const ta=face+' letter-spacing=".2"';
 out+=txt(s.team,203.15,29.38,tsz,'#1e1525',500,'start',ta)+txt(s.team,201.5,27.63,tsz,'#fff',500,'start',ta);
 if(s.crestImage)out+=img(s.crestImage,104,0,39,39);
 else if(s.crest==='Crown'){
  // Three figures, a prismatic crown, and paired laurel sprays.
  const trim='stroke="#352a24" stroke-width=".85" stroke-linejoin="round"';
  const crown=grad('crown',['#c2ffdc','#fff8ad','#ffa9c5','#b9a4f0','#48d3ed'],'d');
  const podium=grad('podium',['#6e034d','#061865','#00497c','#060b17'],'d');
  const people=ref('people');
  defs+='<linearGradient id="'+id('people')+'" gradientUnits="userSpaceOnUse" x1="-8" y1="9" x2="7" y2="27">'+
   ['#94feff','#40ebbf','#caff81','#ffff18','#ffe700','#ffad32','#ff9291'].map((color,i)=>'<stop offset="'+i/6+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
  const leaves=['#c4efff','#9cd4ff','#c593e9','#fd9dca','#ff9986','#ffc272','#fff265','#f6fca7','#d7fea7'].map((c,i)=>grad('plume'+i,['#ffffff',c,c,'#998684'],'d'));
  out+='<g transform="translate(123.2 0)">';
  out+=path('M-15 13Q-13 6 0 7Q13 6 15 13L10 31 0 38.6 -10 31Z','#191012',trim)+
    path('M-7 33L0 39 7 33 0 29Z','#708cd2',trim)+path('M-8 30H8L0 36.3Z',podium,trim);
  for(const d of [-1,1]){
   out+='<g transform="scale('+d+' 1)">'+path('M2.6 35.5Q23 32 16 13L9 5','none','stroke="#352a24" stroke-width="1.65"');
   for(const [x,y,a,i] of [[4.2,33.5,23,0],[8.4,31.5,22,1],[11.8,29.4,-8,2],[13.8,26,-28,3],[15.3,22.8,-57,4],[15.8,18,-82,5],[15.2,13.4,-109,6],[12.7,10.6,-121,7],[10.5,8.2,-121,8],[10.9,30.8,-74,2],[12.7,27.2,-93,3],[14.9,22.7,-107,4],[16.1,18.4,-136,5],[13.4,13.9,-144,7],[11.1,11.7,-147,8]]){
    out+='<g transform="translate('+x+' '+y+') rotate('+a+')">'+path('M-.7 0Q1.3-3.3 6.5 0Q1.3 3.4-.7 0Z',leaves[i],trim)+path('M-.4 0Q1.2 2.9 5.9 0Z','#2c1027','opacity=".15"')+'</g>'
   }
   out+='</g>'
  }
  out+=path('M-7.6 3.2L-2.7 6.6 0 2.1 2.7 6.6 7.6 3.2 6.1 10.6H-6.1Z',crown,trim)+
   path('M-6 9.2L-3 9.2 -6.6 5.4Z M-2 7L0 3.4 1.8 7Z','#fff','opacity=".45"');
  for(const x of [-7.6,0,7.6])out+='<circle cx="'+x+'" cy="'+(x?3.2:2.1)+'" r="1.04" fill="#fffbe8" '+trim+'/>';
  out+='<g fill="'+people+'" stroke="#392c1d" stroke-width=".90" stroke-linejoin="round">';
  for(const x of [-6,0,6])out+='<circle cx="'+x+'" cy="'+(x?16.4:13.9)+'" r="1.98"/>';
  out+='<path d="M-8.6 30.7V21L-11.8 15Q-12.3 13-10.5 13.8L-7.7 17.8Q-6.5 19.6-4.4 18.2L-3.1 16 -2 19 -3.1 21V30.7Z"/>'+
   '<path d="M8.6 30.7V21L11.8 15Q12.3 13 10.5 13.8L7.7 17.8Q6.5 19.6 4.4 18.2L3.1 16 2 19 3.1 21V30.7Z"/>'+
   '<path d="M-2.6 30.7V18L-5.5 12.5Q-5.6 11-4 11.6L-1.6 15.3Q0 17 1.6 15.3L4 11.6Q5.6 11 5.5 12.5L2.6 18V30.7Z"/></g>';
  out+=path('M-8.2 24H8.2V30.2H-8.2Z','#2e170b','opacity=".17"')+path('M-6 24V30.5 M0 24V30.5 M6 24V30.5','none','stroke="#653502" opacity=".44" stroke-width=".62"')+'</g>';
 }else if(s.crest==='Shield'){
  const steel=grad('steel',['#999','#fff','#758799','#fff','#555'],'d');
  out+=path('M106 5L123 2 140 5 138 24Q133 33 123 37Q112 33 108 24Z',steel,'stroke="#222334" stroke-width="1.3"')+
   path('M110 8L123 6 136 8 134 23Q129 30 123 32Q116 29 112 23Z','#304150','stroke="#393038"')+
   path('M114 12H132L130 16H125V25L123 28L121 25V16H116Z',steel);
 }
 }
 layer('team');
 if(!s.capture||!s.keepTitle){
  const fixedTitle={'title-special-0':['Invitation','ULTIMA'],'title-special-1':['ハルシナイト','EXPERT'],'title-special-2':['神推し','Platinum']}[s.titleImage];
  if(s.titleImage&&!fixedTitle){
   const tall=s.titleImage.startsWith('title-forever-');
   out+=img(s.titleImage,124,tall?35.5:39.5,346,tall?38:30,'none')
  }else{
   const [words,style]=fixedTitle||[s.title,s.rarity];
   out+='<g transform="translate(124 40.3)">'+titleMarkup(words,style,id('ribbon-'),s.titleBg,s.titleInk)+'</g>';
  }
 }

 layer('title');
 if(!s.capture||!s.keepInfo){
 const isNormal=s.finish==='Normal';
 out+='<g opacity="'+s.panelOpacity/100+'">';
 out+=rect(124.5,72.5,273,72.6,2,'#000','opacity=".15"');
 out+=rect(125,73,272,71.5,1.5,'white','stroke="#757684" stroke-width=".5" opacity=".82"');
 if(s.surface)out+=img(s.surface,125,73,272,72,'none');
 else{
 const face=isNormal?grad('normal',['#f1f1f2','#f7f7f8','#ffffff']):grad('finish',finishes[s.finish],'d');
 out+=rect(126,74,270,69.7,1,face);
 if(!isNormal){out+=path('M297 74H396V143H229Z','white','opacity=".27"')+glint(190,82,6)+glint(140,114,3)+glint(352,120,6.5);
 if(['Rainbow','Kiwami'].includes(s.finish))out+=glint(379,79,6)+glint(286,112,5)}
 }
 out+='</g>';
 out+=rect(127,117.5,268,.7,0,'#1d1c27','opacity=".47"')+rect(127,118.2,268,.8,0,'#fff','opacity=".7"');
 layer('surface');
 {
 out+=txt('Lv.',126.45,111.9,17.45,s.ink,700,'start','font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing=".46"');
 layer('lv');
 const fs=letters(s.level,49,27);
 if(s.hideLevel){
  out+='<g aria-label="Hidden level">';
  for(const x of [161.1,179])for(let a=0;a<360;a+=60)out+=path('M-.94 .1L-1.58 -7.95H1.58L.94 .1Z',s.ink,'transform="translate('+x+' 103.75) rotate('+a+')"')
  out+='</g>';
 }else out+=txt(s.level,+s.level<10?161:152.3,111.8,fs,s.ink,700,'start','font-family="Helvetica Neue, Helvetica, Arial, sans-serif" letter-spacing=".12"');
 layer('level');
 if(!s.hideLevel&&+s.star>0)out+=star(139.5,86.4,13.8,grad('star',['#ffae00','#fffa39','#ffb000']),'#fff',1.2)+txt(s.star,139.5,91.7,s.star>9?9:11,'#4e4371','bold','middle')
 }
 layer('star');
 const nx=199,space=+s.spacing,sz=letters(s.name,391-nx,29,space);
 if(s.fixed){
  const chars=Array.from(s.name),pitch=Math.min((standard?19:20)+space,190/(chars.length||1));
  out+=clip('username',rect(nx-1,74,395-nx,43,0,'white'));
  chars.forEach((c,i)=>{
   const wide=/[^\x00-\x7f]|[MWmw]/.test(c),w=Math.min(1,(pitch-1)/(wide?29:24));
   out+='<g transform="translate('+(nx+pitch*(i+.5)).toFixed(3)+' 110.45) scale('+(w*(standard?.85:.918)).toFixed(3)+' 1)">'+txt(c,0,0,29,s.ink,500,'middle','stroke="'+s.ink+'" stroke-width=".42" xml:space="preserve"')+'</g>'
  });out+='</g>';
 }else{
 out+=clip('username',rect(nx-1,74,395-nx,43,0,'white'))+txt(s.name,nx,109.5,29,s.ink,500,'start',(sz<28.98?'textLength="188" lengthAdjust="spacingAndGlyphs" ':'')+'letter-spacing="'+space+'" stroke="'+s.ink+'" stroke-width=".45" xml:space="preserve"')+'</g>';
 }
 layer('name');
 const rc=s.ratingColor==='Auto'?tier(s.rating):s.ratingColor;
 let colors=s.hideRating?['#fff','#ddd']:ratingColors[RANKS.indexOf(rc)];
 const rf=grad('rating',colors),stroke='stroke="#171523" stroke-linejoin="round" stroke-width="1.25"';
 function rt(v,x,y,sz,sp){
 let a='letter-spacing="'+sp+'"';
 return txt(v,x+.45,y+1,sz,'#17121f',900,'start',a+' opacity=".45" '+stroke)+txt(v,x,y,sz,'#181320',900,'start',a+' '+stroke)+txt(v,x,y,sz,rf,900,'start',a)
 }
 out+=rt('RATING',130,138.5,12.6,.46);
 const rating=s.hideRating?'*****':Number(s.rating||0).toFixed(2);
 let pos=s.hideRating?187.2:rating.length===4?200.55:186;
 for(let c of rating){out+=rt(c,pos,c==='*'?145:139,c==='*'?23:20,0);pos+=c==='*'?13.65:c==='.'?9.4:14.55}
 layer('rating');
 if(+s.badgeStar>0){let n=+s.badgeStar;for(let i=0;i<n;i++)out+=star(254.5+(i%2)*7,128+Math.floor(i/2)*8,4.1,rf,'#5f5360',.4)}
 if(s.ribbon)out+=img(s.ribbon,271,121,70,19.8,'none');
 if(s.medal){
 const width=({'I':22,'II':28,'III':26,'IV':33,'V':39,'∞':43})[asset(s.medal)?.name]||39;
 out+=img(s.medal,306-width/2,114,width,34)
 }
 if(s.battle)out+=img(s.battle,346,119,44,23,'xMidYMid meet');
 else if(s.battleText)out+=rect(347,121,42,20,0,grad('customrank',['#ffb178','#fff','#e6c050'],'d'),'stroke="#77582e"')+txt(s.battleText,368,136,letters(s.battleText,40,15),'#432f13',800,'middle');
 }
 layer('ranks');
 if(s.avatar){
 out+=clip('face',rect(398,73,71,72,1,'#fff'));
 out+=rect(398,73,71,72,0,'#f4f4f4',s.capture?'':'opacity=".75"');
 for(let j=-70;j<72;j+=4)out+=path('M'+(398+j)+' 145l72 -72','none','stroke="#aaaaaa" stroke-width=".55" opacity=".5"');
 const fullFace=!original&&s.avatar==='ref-play-face',penguin=!original&&s.avatar==='ref-mate-face';
 const avatar=fullFace?'detail-play':penguin?'detail-mate':s.avatar;
 const side=.72*s.aZoom*(fullFace?1.145:penguin?1.33:1);
 out+=img(avatar,433.5-side/2+s.aX+(fullFace?1.5:penguin?-3:0),109-side/2+s.aY+(fullFace?5.25:penguin?7:0),side,side,'xMidYMid slice')+'</g>'
 }
 layer('avatar');
 if(s.ticketOn){
 if(s.ticketImage)out+=img(s.ticketImage,124,145,274,21,'none');
 else{
 const col={Gold:'#ffdb34',Green:'#a3f45e',Blue:'#51ddfa',Pink:'#f990c3'}[s.ticketTheme];
 out+=path('M123.5 144H397.5L376 165H144Z',grad('ticket',[[0,'#27272a'],[.42,'#353437'],[.48,'#141419'],[1,'#050508']]),'opacity=".95"');
 out+=path('M137 145H190V161H145Z','#171417','opacity=".67"')+
  path('M146 145L161 161M165 145L180 161M173 145L188 161','none','stroke="#ffd939" stroke-width=".6" opacity=".13"');
 out+='<circle cx="161" cy="154.5" r="6.2" fill="none" stroke="'+col+'" stroke-width=".7"/>'+path('M157.4 155.8l2.3-3.7 3.8 1.2 1.7-1.1M161 153l-.9 3.5-2.3 2M160 156.3l2.5-.2.9 3','none','stroke="'+col+'" stroke-width="1.1" stroke-linecap="round"')+'<circle cx="161.9" cy="150.5" r="1.4" fill="'+col+'"/>';
 out+=txt(s.ticketCount,184.5,159.9,13,col,'bold','middle')+
   '<g transform="translate(284.5 159.6) scale(.91 1)">'+txt(s.ticket,0,0,letters(s.ticket,195,12.6),'#fff',600,'middle','font-family="Hiragino Sans, Yu Gothic, Meiryo, sans-serif" letter-spacing="-.06"')+'</g>'
 }}
 layer('ticket');
 const [width,height]=size(s);
 const frame=keyed.get(s.plate)?.frame;
 if(frame&&!s.capture){
  const mate=frame==='mate',prefix='ref-'+frame+'-';
  const chip=(name,x,y)=>{
   const a=keyed.get(prefix+name);
   return a?img(a.id,x??a.x,y??a.y,a.w,a.h,'none'):''
  };
  // Keep the measured pixel grid. Only the layers drawn in the common layout need scaling.
  if(mate&&width===253){
   for(const p of Object.keys(layers))if(layers[p])layers[p]='<g transform="matrix(.61408 0 0 .606667 -38.073 0)">'+layers[p]+'</g>';
  }
  if(mate===(width===253)){
   if(!s.hero&&s.pZoom===100&&!s.pX&&!s.pY)layers.plate=chip('plate');
   if(!original&&!mate&&!s.hero&&s.pZoom===100&&!s.pX&&!s.pY){
    layers.plate=clip('plateedge',rect(.2,.2,479.6,153.6,9.7,'#fff'))+layers.plate+
      img('detail-plate',0,0,136,154,'none')+img('detail-edge',124,0,346,74,'none')+'</g>';
   }
   if(!original&&s.finish==='Normal'&&!s.surface&&s.panelOpacity===100){
    layers.surface=chip('panel')+(mate?rect(39,72.2,166,.42,0,'#78747a','opacity=".45"'):rect(125,118.9,271,.64,0,'#6b6972','opacity=".48"'));
   }
   if(original){
   if(s.avatar===prefix+'face'&&s.aZoom===100&&!s.aX&&!s.aY)layers.avatar=chip('face');
   if(!mate&&s.teamOn&&s.teamTheme==='Rainbow'&&s.crest==='Crown'&&!s.crestImage){
    const ts=letters(s.team,260,19,1.15);
    layers.team=chip('team')+(s.team==='CHQ2K13'?chip('teamText'):txt(s.team,202,29,ts,'#292032','500','start','letter-spacing="1"')+txt(s.team,201,28,ts,'#fff','500','start','letter-spacing="1"'));
   }
   if(!s.titleImage&&s.title===(mate?'NEW COMER':'Alea jacta est!')&&s.rarity===(mate?'Normal':'Platinum'))layers.title=chip('title');
   if(!s.surface&&s.finish==='Normal'&&s.panelOpacity===100){
    layers.surface=chip('panel');
    if(s.ink==='#0a0a0b'){
     layers.lv=chip('lv');
     if(mate&&!s.hideLevel&&s.level==='2')layers.level=chip('level2');
     if(!mate&&s.hideLevel)layers.level=chip('levelMask');
     const lettersInAtlas=mate?'CHUNITHM':'CODEX',chars=Array.from(s.name);
     if(s.fixed&&s.spacing===6&&chars.length<=lettersInAtlas.length&&chars.every(c=>lettersInAtlas.includes(c))){
      layers.name=chars.map((c,i)=>chip('char'+(lettersInAtlas[i]===c?i:lettersInAtlas.indexOf(c)),mate?84+i*15:200+i*26)).join('');
     }
    }
    if(!mate&&s.hideRating)layers.rating=chip('ratingMask');
    const digits=Number(s.rating).toFixed(2);
    if(mate&&!s.hideRating&&/^[23]\.[23]{2}$/.test(digits)&&['Auto','Green'].includes(s.ratingColor)){
     layers.rating=chip('rating')+Array.from(digits).map((v,i)=>chip('num'+('3.22'[i]===v?i:'3.22'.indexOf(v)),[83,94,100,109][i])).join('');
    }
   }
   if(!mate&&s.ticketOn&&!s.ticketImage&&s.ticketTheme==='Gold'&&s.ticketCount==='6'&&s.ticket===initial.ticket)layers.ticket=chip('ticket');
   }
  }
 }
 out=Object.entries(layers).map(([name,content])=>content?'<g data-layer="'+name+'">'+content+'</g>':'').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" text-rendering="geometricPrecision" role="img" aria-label="'+esc(s.name)+' CHUNITHM badge" width="'+width*scale+'" height="'+height*scale+'" viewBox="0 0 '+width+' '+height+'" font-family="Arial, Hiragino Sans, Noto Sans CJK JP, sans-serif"><defs>'+defs+'</defs>'+out+'</svg>'
 }
 return {initial,presets,keyed,card,examples,size}
}
if(typeof module!=='undefined')module.exports={artFactory,tier,titleMarkup,titlePreview};
