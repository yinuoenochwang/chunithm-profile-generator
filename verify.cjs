'use strict';
// node verify.cjs plus-userbox.jpg player-card.png
// Accepts the full original images or pre-cropped reference PNGs. Requires sharp.
const sharp=require('sharp');
const {card,examples,size}=require('./render.js').artFactory(require('./assets.json'));
const sources=process.argv.slice(2);
async function compare(){
 if(sources.length!==2)throw Error('Usage: node verify.cjs <User Box image> <player card image>');
 for(const [i,ex] of examples.entries()){
  const [width,height]=size(ex);
  const expected=sharp(sources[i]);
  const meta=await expected.metadata();
  if(meta.width!==width||meta.height!==height)expected.extract({left:i?1:37,top:i?3:0,width,height});
  const ref=await expected.ensureAlpha().raw().toBuffer();
  const actual=await sharp(Buffer.from(card(ex))).ensureAlpha().raw().toBuffer();
  let opaque=0,different=0;
  for(let p=0;p<actual.length;p+=4){
   if(actual[p+3]!==255)continue;
   opaque++;
   if(!actual.subarray(p,p+3).equals(ref.subarray(p,p+3)))different++;
  }
  console.log(i?'Gameplay':'Mate PLUS',{width,height,opaque,different,excluded:width*height-opaque});
  if(different!==0||opaque!==[23023,76471][i])process.exitCode=1
 }
}
compare().catch(e=>{console.error(e.message);process.exitCode=1})
