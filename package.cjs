// Export a flat folder, suitable for GitHub's web upload and offline viewing.
const fs = require('node:fs');
require('./build.cjs');
const dir = 'out/chenhao_nudt';
fs.mkdirSync(dir,{recursive:true});
for (const item of ['index.html','en.html','style.css','site.js']) {
  fs.writeFileSync(dir+'/'+item,fs.readFileSync(item,'utf8').replaceAll('assets/',''));
}
for(const file of ['hao-chen.jpg','globe.svg','mark.svg','research.webp']){
  fs.copyFileSync('assets/'+file,dir+'/'+file);
}
fs.copyFileSync('.nojekyll',dir+'/.nojekyll');
const assert=require('node:assert/strict');
for(const file of ['index.html','en.html']){
 const page=fs.readFileSync(dir+'/'+file,'utf8');
 assert.equal((page.match(/class="paper"/g)||[]).length,9);
 const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const [,url] of page.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(url.startsWith('#')) assert(ids.includes(url.slice(1)),url);
   else if(!/^(https:|mailto:)/.test(url)) assert(fs.existsSync(dir+'/'+url),url);
 }
 assert(!/noindex|nofollow|localhost|placeholder|undefined|�/i.test(page));
}
for(const item of fs.readFileSync(dir+'/style.css','utf8').matchAll(/url\("([^"]+)"\)/g))assert(fs.existsSync(dir+'/'+item[1]));
console.log('Static export OK.');