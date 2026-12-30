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
const papers=require('./publications.json');
const picks=papers.filter(p=>p.selected).sort((a,b)=>a.selected-b.selected);
assert(picks.length>0 && picks.every((p,i)=>p.type==='journal' && p.selected===i+1 && (p.authors[0]==='Hao Chen'||p.corresponding)));
const news=require('./news.json');
assert.equal(new Set(papers.map(p=>p.doi)).size,papers.length);
assert.equal(new Set(news.map(n=>n.doi)).size,news.length);
news.forEach((n,i)=>{
  assert(/^\d{4}-(0[1-9]|1[0-2])$/.test(n.date) && (!i || n.date<=news[i-1].date));
  assert(n.zh && n.en && /^10\.\d+\//.test(n.doi));
});
for(const file of ['index.html','en.html']){
 const page=fs.readFileSync(dir+'/'+file,'utf8');
 const featuredRows=[...page.matchAll(/<article class="paper" data-featured="true"[^>]*>([\s\S]*?)<\/article>/g)];
 assert.equal(featuredRows.length,picks.length);
 featuredRows.forEach(([_,body],i)=>assert(body.includes('https://doi.org/'+picks[i].doi) && body.includes('>'+picks[i].short+'<')));
 assert.equal((page.match(/class="paper"/g)||[]).length,papers.length);
 assert.equal((page.match(/<time datetime=/g)||[]).length,news.length*2);
 assert.equal((page.match(/<template>@/g)||[]).length,papers.length);
 for (const entry of news) assert(page.includes('https://doi.org/'+entry.doi));
 const ids=[...page.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const [,url] of page.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(url.startsWith('#')) assert(ids.includes(url.slice(1)),url);
   else if(!/^(https:|mailto:)/.test(url)) assert(fs.existsSync(dir+'/'+url),url);
 }
 assert(!/noindex|nofollow|localhost|undefined|\uFFFD/i.test(page));
}
for(const item of fs.readFileSync(dir+'/style.css','utf8').matchAll(/url\("([^"]+)"\)/g))if (!item[1].startsWith('data:')) assert(fs.existsSync(dir+'/'+item[1]));
console.log('Static export OK.');
