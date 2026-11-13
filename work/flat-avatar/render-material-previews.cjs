const fs=require('fs'),path=require('path');
const sharp=require('/Users/ajay.alfred/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const directory=path.join(__dirname,'material-previews');fs.mkdirSync(directory,{recursive:true});
const markup=fs.readFileSync(path.join(__dirname,'avatar.html'),'utf8');
const sources=[...markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(([svg])=>svg);
const styles=fs.readFileSync(path.join(__dirname,'avatar.css'),'utf8').replaceAll('#flat-avatar-demo',':root').replaceAll('html[data-theme="dark"] :root',':root[data-theme="dark"]');
const materials=['flat','felt','satin','ghostly'];
async function render(svg,material,size,theme='light',frame=''){
 const name=svg.match(/data-flat-avatar="([^"]+)"/)[1];
 const body=svg.match(/<path\b[^>]*data-part="body"[^>]*>/)[0];
 const d=body.match(/\bd="([^"]+)"/)[1];
 svg=svg.replace(/(<path\b[^>]*data-part="vortex-clip-shape"[^>]*\bd=")[^"]*"/,(_,start)=>start+d+'"');
 const color=body.match(/\bfill="([^"]+)"/)[1];
 const css=styles.replaceAll('var(--felt-filter)',`url(#flat-${name}-felt)`).replaceAll('var(--felt-detail, 1)',size<64?'.55':size<96?'.8':'1').replaceAll('var(--avatar-color)',color).replaceAll('var(--page-bg)',theme==='light'?'#f7f7f7':'#1c1c1c').replaceAll('var(--text-color)',theme==='light'?'#252229':'#e8e6eb');
 svg=svg.replace('<svg ',`<svg data-texture="${material}" data-theme="${theme}" `).replace('</defs>',`</defs><style>${css}</style>`);
 const image=await sharp(Buffer.from(svg)).resize(size,size).png().toBuffer();
  await sharp(image).toFile(path.join(directory,`${frame?frame+'-':''}${name}-${material}-${size}-${theme}.png`));
 return image;
}
(async()=>{
 const samples=[sources[0],sources[1],sources[3],sources[11]];
 for(const [theme,background] of [['light','#f7f7f7'],['dark','#1c1c1c']]){
  const composite=[];
  for(const [row,material] of materials.entries()){
   composite.push({input:Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="192"><text x="8" y="100" font-family="Arial" font-size="14" fill="${theme==='light'?'#555':'#bbb'}">${material}</text></svg>`),left:0,top:row*192});
   for(const [column,svg] of samples.entries())composite.push({input:await render(svg,material,192,theme),left:80+column*192,top:row*192});
  }
  await sharp({create:{width:848,height:materials.length*192,channels:4,background}}).composite(composite).png().toFile(path.join(directory,`all-materials-${theme}.png`));
 }
 const small=[];
 for(const [column,size] of [40,64,128,160].entries())small.push({input:await render(samples[0],'felt',size),left:column*176+(176-size)/2,top:32+(160-size)/2});
 await sharp({create:{width:704,height:224,channels:4,background:'#1c1c1c'}}).composite(small).png().toFile(path.join(directory,'felt-sizes-dark.png'));
 const motions=['body-enter-up-drawing-middle','body-vertical-spin-vortex','body-jump-spin-apex'],animated=[];
 for(const [row,material] of materials.entries())for(const [column,name] of motions.entries())animated.push({input:await render(fs.readFileSync(path.join(__dirname,'expression-previews',`${name}.svg`),'utf8'),material,192,'light',name),left:column*192,top:row*192});
 await sharp({create:{width:576,height:materials.length*192,channels:4,background:'#f7f7f7'}}).composite(animated).png().toFile(path.join(directory,'material-motions.png'));
 console.log('Rendered all four materials in light/dark mode, small Felt sizes and morphing motion previews.');
})();
