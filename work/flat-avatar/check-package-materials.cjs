// Compare the package's namespaced SSR artwork/material CSS with canonical SVGs.
const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const sharp=require('/Users/ajay.alfred/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const markup=fs.readFileSync(path.join(__dirname,'avatar.html'),'utf8');
const sources=[...markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(([svg])=>svg);
const canonicalCss=fs.readFileSync(path.join(__dirname,'avatar.css'),'utf8').replaceAll('#flat-avatar-demo',':root');
const packageCss=fs.readFileSync(path.join(__dirname,'../../packages/react/dist/styles.css'),'utf8').replaceAll('.omnitar',':root');
function prepare(svg,css,material,theme){
 const body=svg.match(/<path\b[^>]*data-part="body"[^>]*>/)[0],d=body.match(/\bd="([^"]+)"/)[1];
 const color=body.match(/\bfill="([^"]+)"/)[1],filter=body.match(/--felt-filter:\s*(url\([^\)]+\))/)[1];
 svg=svg.replace(/(<path\b[^>]*data-part="vortex-clip-shape"[^>]*\bd=")[^"]*"/,(_,start)=>start+d+'"');
 css=css.replaceAll('var(--felt-filter)',filter).replaceAll('var(--felt-detail, 1)','1').replaceAll('var(--avatar-color)',color).replaceAll('var(--page-bg)',theme==='dark'?'#1c1c1c':'#f7f7f7').replaceAll('var(--text-color)',theme==='dark'?'#eeeeee':'#252525');
 return svg.replace('<svg ',`<svg data-texture="${material}" data-theme="${theme}" `).replace('</defs>',`</defs><style>${css}</style>`);
}
(async()=>{
 const {Omnitar}=await import('@omnitar/react');const composites=[];
 for(const [row,key] of ['otto','orbit','squircle'].entries()){
  const definition=(await import(`@omnitar/react/avatars/${key}`))[key];
  const canonical=sources.find(svg=>svg.includes(`data-flat-avatar="${definition.id}"`));
  const wrapped=renderToStaticMarkup(React.createElement(Omnitar,{avatar:definition}));
  const packaged=wrapped.match(/<svg\b[\s\S]*?<\/svg>/)[0];
  for(const [column,material] of ['flat','felt','satin','ghostly'].entries())for(const theme of ['light','dark']){
   const images=[];for(const [svg,css] of [[canonical,canonicalCss],[packaged,packageCss]]) images.push(await sharp(Buffer.from(prepare(svg,css,material,theme))).resize(160,160).raw().toBuffer());
   assert(images[0].equals(images[1]),`${key}/${material}/${theme} matches the pre-extraction material pixels`);
   if(theme==='light')composites.push({input:await sharp(images[1],{raw:{width:160,height:160,channels:4}}).png().toBuffer(),left:column*160,top:row*160});
  }
 }
 await sharp({create:{width:640,height:480,channels:4,background:'#f7f7f7'}}).composite(composites).png().toFile(path.join(__dirname,'material-previews/package-materials.png'));
 console.log('Passed: all four package materials in both themes match canonical pixels for Otto, Orbit and Squircle.');
})();
