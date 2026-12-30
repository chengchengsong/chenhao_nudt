const fs = require('node:fs');
const news = require('./news.json');
const lab = 'https://www.researchgate.net/lab/Laboratory-of-Spatial-Information-System-and-Spatiotemporal-Big-Data-Ning-Jing';
process.chdir(__dirname);
const publications = require('./publications.json');
const featured = publications.filter(p => p.selected).sort((a,b) => a.selected-b.selected);
const remaining = publications.filter(p => !p.selected).sort((a,b) => b.year-a.year);
const rg = 'https://www.researchgate.net/profile/Hao-Chen-349';
const orcid = 'https://orcid.org/0000-0002-7880-3394';
const email = 'hchen@nudt.edu.cn';
const icons = {
  mail: '<rect x="2.2" y="4.5" width="19.6" height="15" rx="2.2"/><path d="m3 6 9 7 9-7"/>',
  university:'<path d="M2 9h20L12 3 2 9Zm1 12h18M4.5 18h15M6 9v9m4-9v9m4-9v9m4-9v9"/>',
  globe: '<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.1" ry="9.4"/><path d="M2.6 12h18.8"/>',
  menu:'<path d="M3.5 6h17m-17 6h17m-17 6h17"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  link: '<path d="m9.5 14.5 5-5M8.4 10.1l-3 3a4.3 4.3 0 0 0 6.1 6.1l3-3m1.1-2.3 3-3a4.3 4.3 0 0 0-6.1-6.1l-3 3"/>',
  book: '<path d="M5 18V5a2 2 0 0 1 2-2h12v18H7a2 2 0 1 1 0-4h12M9 3v14m3-10h4"/>',
  trophy: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v1q0 6 5 6m9-7h4v1q0 6-5 6m-4 2v4m-4 3h8m-6-2h4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
  pin:'<path d="M19.5 10q0 5-7.5 12Q4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  plus:'<path d="M4 12h16m-8-8v16"/>',
  minus:'<path d="M4 12h16"/>',
  quote:'<path d="M9 6v7c0 3-1.8 5-5 6m5-6H3V6h6Zm12 0v7c0 3-1.8 5-5 6m5-6h-6V6h6Z"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
const external = 'target="_blank" rel="noopener noreferrer"';
const books = [
  ['High Performance Geographic Information System: Architecture and Technologies', 'Wei Xiong, Ye Wu, Xue Ouyang, Qing-ren Jia, Hao Chen, Luo Chen', 'Springer', 2024, 'https://doi.org/10.1007/978-981-97-7170-7'],
  ['Earth Observation Satellites: Task Planning and Scheduling','Hao Chen, Shuang Peng, Chun Du, Jun Li','Springer',2023,'https://doi.org/10.1007/978-981-99-3565-9'],
  ['对地观测卫星任务规划与调度技术','陈浩等','国防工业出版社',2021,'https://opac.ouc.edu.cn/mspace/searchDetailLocal/mfc9684084e2de3e23665de8c56832ff9']
];
function bib(p) {
 const [, ...rest]=p.authors[0].split(' ');
 const key=rest.join('')+p.year+p.title.split(/[ :]/)[0];
 const authors=p.authors.map(x=>{ const parts=x.split(' '); return parts.pop()+', '+parts.join(' '); }).join(' and ');
 const conf=p.type==='conference';
 const [vol,pages=''] = conf ? ['',p.details] : p.details.split(', ');
 const data={ title:'{'+p.title+'}', author:authors, [conf?'booktitle':'journal']:p.venue, year:p.year, volume:vol.split('(')[0], number:vol.match(/\((\d+)\)/)?.[1], [pages.includes('–')?'pages':'eid']:pages.replace('–','--'), doi:p.doi };
 return '@'+(conf?'inproceedings':'article')+'{'+key+',\n'+Object.entries(data).filter(([k,v])=>v).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}';
}
function render(en) {
 const t=(zh,english)=>en?english:zh;
 const lang=t('zh-CN','en');
 const nav=[['home','首页','Home'],['news','学术动态','News'],['research','研究方向','Research'],['publications','代表论文','Publications'],['books','学术著作','Books'],['honors','项目与荣誉','Projects & Honors']];
 const directions=[
   [t('智能地理信息服务','Intelligent Geospatial Services'), t('从遥感影像中提取道路和建筑物，重建城市三维模型，识别地物变化。','Extracting roads and buildings from satellite imagery, reconstructing cities in 3D and detecting changes on the ground.')],
   [t('时空大数据分析','Spatiotemporal Data Analytics'), t('研究时空数据挖掘、地理知识图谱构建，以及大语言模型的空间认知能力。','Mining spatiotemporal data, building geographic knowledge graphs and evaluating spatial reasoning in large language models.')],
   [t('数据驱动的智能决策','Data-Driven Decision Making'),t('面向对地观测卫星，研究观测任务规划、资源分配与多星协同调度。','Planning Earth observation missions, allocating resources and coordinating schedules across satellite constellations.')]
 ];
 const awards=[
   t('军队技术发明奖二等奖','Second Prize, Military Technological Invention Award'),
   t('教育部科技进步奖二等奖','Second Prize, Science and Technology Progress Award, Ministry of Education'),
   t('省部级教学成果奖一等奖','First Prize, Provincial or Ministerial Teaching Achievement Award'),
   t('省部级教学成果奖二等奖','Second Prize, Provincial or Ministerial Teaching Achievement Award')
 ];
 function heading(id,zh,english) {
   return `<h2 id="${id}-title">${t(zh,english)}${en?'':'<span lang="en">'+english+'</span>'}</h2>`;
 }
 const stats = [
   ['100',t('SCI 论文','SCI papers')], ['40',t('EI 论文','EI papers')],
   ['50',t('发明专利','Patents')], ['30',t('主持项目','Projects led')]
 ];
 function newsList(items) {
   return '<ol class="news-list">'+items.map(item => {
     const paper=publications.find(p=>p.doi===item.doi);
     const outlet=item.venue || (paper.venue==='Remote Sensing' ? paper.venue : paper.short);
     const [year,month]=item.date.split('-');
     const date = en ? new Intl.DateTimeFormat('en',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(item.date+'-01')) : year+'.'+month;
     return `<li><a href="https://doi.org/${esc(item.doi)}" ${external}>
       <time datetime="${item.date}">${date}</time>
       <span class="news-summary">${esc(t(item.zh,item.en))}<small lang="en">${esc(outlet)}</small></span>
     </a></li>`;
   }).join('')+'</ol>';
 }
 const title=t('陈浩｜国防科技大学电子科学学院','Hao Chen | National University of Defense Technology');
 const desc=t('陈浩，国防科技大学电子科学学院教授、博士生导师，研究领域包括智能地理信息服务、时空大数据分析与数据驱动的智能决策。','Hao Chen is a professor at the National University of Defense Technology. His research covers geospatial services, spatiotemporal data analytics and data-driven decision making.');
 return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/svg+xml" href="assets/mark.svg">
<link rel="alternate" hreflang="zh-CN" href="index.html">
<link rel="alternate" hreflang="en" href="en.html">
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:t('陈浩','Hao Chen'),alternateName:t('Hao Chen','陈浩'),jobTitle:t('教授','Professor'),email:'mailto:'+email,affiliation:{'@type':'CollegeOrUniversity',name:t('国防科技大学','National University of Defense Technology')},sameAs:[orcid,rg],knowsAbout:directions.map(x=>x[0])})}</script>
<script defer src="site.js"></script>
</head>
<body>
<a class="skip" href="#about">${t('跳至个人简介','Skip to biography')}</a>
<header>
 <div class="wrap bar">
  <a href="#home" class="brand" aria-label="${t('陈浩主页','Hao Chen homepage')}"><img src="assets/mark.svg" width="40" height="40" alt="">Hao Chen</a>
  <nav id="menu" aria-label="${t('主要导航','Main navigation')}">${nav.map(([id,z,e],i)=>`<a href="#${id}"${i===0?' aria-current="location"':''}>${t(z,e)}</a>`).join('')}</nav>
  <div class="tools">
    <a id="switch" href="${t('en.html','index.html')}" hreflang="${t('en','zh-CN')}" lang="${t('en','zh-CN')}">${icon('globe')}${t('English','中文')}</a>
    <button id="hamburger" aria-label="${t('切换导航','Toggle navigation')}" aria-controls="menu" aria-expanded="false">${icon('menu')}${icon('close')}</button>
  </div>
 </div>
</header>
<main>
 <section id="home" aria-labelledby="profile-title">
  <div class="sky" aria-hidden="true"></div>
  <div class="wrap profile">
   <div class="portrait"><img src="assets/hao-chen.jpg" width="336" height="448" alt="${t('陈浩教授','Professor Hao Chen')}"></div>
   <div class="identity">
    <h1 id="profile-title">${t('陈浩<span lang="en">Hao Chen</span>','Hao Chen<span lang="zh-CN">陈浩</span>')}</h1>
    <p class="position">${t('教授<i></i>博士生导师','Professor<i></i>PhD Supervisor')}</p>
    <p class="affiliation">${icon('university')}<span>${t('国防科技大学电子科学学院','College of Electronic Science and Technology<br>National University of Defense Technology')}</span></p>
   </div>
   <div class="contacts">
     <a href="mailto:${email}" class="email">${icon('mail')}${email}</a>
     <a href="${rg}" ${external}><span class="rg" aria-hidden="true">R<sup>G</sup></span>ResearchGate</a>
     <a href="${orcid}" ${external}><span class="orcid" aria-hidden="true">iD</span>ORCID</a>
   </div>
  </div>
 </section>
 <div class="wrap content">
  <div class="overview">
   <section id="about" aria-labelledby="about-title">
    ${heading('about','个人简介','Biography')}
    <div class="bio">${t(
     '<p>陈浩，国防科技大学电子科学学院教授、博士生导师，湖南省芙蓉学者特聘教授。2010 年获国防科技大学信息与通信工程博士学位。</p><p>长期从事<strong>时空信息智能计算</strong>领域的教学与科研工作，研究成果发表于 ISPRS JPRS、IEEE TKDE、IEEE TGRS、JAG、AAAI 等期刊和会议。出版英文专著 2 部、中文专著 1 部、教材 5 部。</p>',
     '<p>Hao Chen is a professor and PhD supervisor at the National University of Defense Technology (NUDT) and a Furong Distinguished Professor of Hunan Province. He received his PhD in Information and Communication Engineering from NUDT in 2010.</p><p>His research focuses on <strong>intelligent computing for spatiotemporal information</strong>. His work has appeared in ISPRS JPRS, IEEE TKDE, IEEE TGRS, JAG and AAAI. He has published two English monographs, one Chinese monograph and five textbooks.</p>')}
    </div>
    <a class="lab" href="${lab}" ${external}>${icon('university')}${t('空间信息系统与时空大数据实验室','Laboratory of Spatial Information System and Spatiotemporal Big Data')}</a>
    <dl class="stats">${stats.map(([v,label])=>`<div><dt>${label}</dt><dd>${v}<sup>+</sup></dd></div>`).join('')}</dl>
   </section>
   <section id="news" aria-labelledby="news-title">
    <div class="section-head">${heading('news','学术动态','News')}
     <button id="all-news" hidden aria-haspopup="dialog" aria-controls="archive">${t('全部动态','All news')}${icon('plus')}</button>
    </div>
    ${newsList(news.slice(0,4))}
    <noscript>${newsList(news.slice(4))}</noscript>
   </section>
  </div>
  <section id="research" class="ruled" aria-labelledby="research-title">
   ${heading('research','研究方向','Research Interests')}
   <div class="areas">${directions.map(([name,descr],i)=>`<article><div class="scene art${i}" aria-hidden="true"></div><h3>${name}</h3><p>${descr}</p></article>`).join('')}</div>
  </section>
  <section id="publications" class="ruled" aria-labelledby="publications-title">
   <div class="section-head">${heading('publications','代表论文','Selected Publications')}
    <div class="filters" hidden>
     <input type="search" id="query" placeholder="${t('标题、作者或期刊','Title, author or venue')}" aria-label="${t('搜索论文','Search publications')}">
     <label><span class="sr">${t('按发表年份筛选','Filter by publication year')}</span>
      <select id="year"><option value="all">${t('全部年份','All years')}</option>${Array.from(new Set(publications.map(p=>p.year))).sort((a,b)=>b-a).map(y=>'<option>'+y+'</option>').join('')}</select>
     </label>
    </div>
   </div>
   <div id="papers">${[...featured, ...remaining].map((p,i)=>`
    ${i===featured.length ? '<h3 id="other-papers">'+t("其他论文","Other Publications")+"</h3>\n    " : ""}<article class="paper"${p.selected ? ' data-featured="true"' : ''} data-year="${p.year}" data-short="${esc(p.short)}">
     <div class="paper-meta"><span class="venue-short" lang="en">${esc(p.short)}</span><span class="year">${p.year}</span></div>
     <div class="citation" lang="en">
      <h3><a ${external} href="https://doi.org/${p.doi}">${esc(p.title)}</a></h3>
      <p>${p.authors.map(a=>a==='Hao Chen'?'<b>Hao Chen</b>':esc(a)).join(', ')}</p>
      <p class="source"><em>${esc(p.venue)}</em>${p.details ? ', '+esc(p.details) : ''} (${p.year}).</p>
      <div class="pub-tools">
       <a ${external} href="https://doi.org/${p.doi}" aria-label="DOI ${p.doi}">${icon('link')}DOI</a>
       <button type="button" hidden class="cite" aria-haspopup="dialog" aria-label="${t('引用','Cite')} ${esc(p.title)}">${icon('quote')}BibTeX</button>
       ${p.authors[0]==='Hao Chen' || p.corresponding ? '<span class="author-role" lang="'+lang+'">'+(p.corresponding ? t('通讯作者','Corresponding author') : t('第一作者','First author'))+'</span>\n       ' : ''}<template>${esc(bib(p))}</template>
      </div>
     </div>
    </article>`).join('')}
   </div>
   <p role="status" id="count" class="sr"></p>
   <p id="no-results" hidden>${t('未找到匹配的论文。','No matching papers.')} <button type="button" id="clear">${t('清除筛选','Clear filters')}</button></p>
   <button id="more" class="outline" hidden aria-expanded="false" aria-controls="papers">${icon('plus')}${icon('minus')}<span></span></button>
  </section>
  <section id="books" class="ruled" aria-labelledby="books-title">
   ${heading('books','学术著作','Books')}
   <div class="book-list">${books.map(([name,authors,publisher,year,url],i)=>`
    <article><div class="book-icon">${icon('book')}</div>
     <div><h3><a href="${url}" ${external} lang="${i===2?'zh-CN':'en'}">${name}</a></h3>
     ${i===2&&en?'<p>Earth Observation Satellites: Task Planning and Scheduling (Chinese edition)</p>':''}
     <p>${(i===2&&en?'Hao Chen et al.':authors).replace('Hao Chen','<b>Hao Chen</b>').replace('陈浩','<b>陈浩</b>')}</p>
     <p class="source">${i===2&&en?'National Defense Industry Press':publisher} · ${year}${i===2?' · ISBN 978-7-118-12394-4':''}</p></div>
    </article>`).join('')}
   </div>
  </section>
  <section id="honors" class="ruled" aria-labelledby="honors-title">
   ${heading('honors','项目与荣誉','Projects & Honors')}
   <div class="achievements">
    <div><h3>${t('科研项目','Research Projects')}</h3>
    <p>${t('获授权国家及国防发明专利 50 余项。主持科研项目 30 余项，包括国家自然科学基金项目、国家 863 计划重点课题、科技部重大计划项目、军科委创新特区项目、军队重点工程型号项目及国防预研项目等。','Professor Chen holds over 50 invention patents in the national and defense patent systems and has led over 30 projects. These include grants from the National Natural Science Foundation of China, key projects under the 863 Program, major programs of the Ministry of Science and Technology, and projects in defense innovation, engineering and preliminary research.')}</p>
    </div>
    <div><h3>${t('荣誉奖励','Awards')}</h3>
     <ul>${awards.map(x=>`<li>${icon('trophy')}${x}</li>`).join('')}</ul>
    </div>
   </div>
  </section>
 </div>
</main>
<footer><div class="wrap bottom"><div><strong>${t('陈浩','Hao Chen')}</strong> <span>${t('国防科技大学电子科学学院','National University of Defense Technology')}</span></div>
 <div><span>${icon('pin')}${t('中国 · 湖南长沙','Changsha, Hunan, China')}</span><a href="mailto:${email}">${icon('mail')}${email}</a></div></div>
</footer>
<dialog id="citation" aria-labelledby="dialog-title">
 <div class="dialog-head"><h3 id="dialog-title">${t('引用论文','Cite this paper')}</h3><button class="close" aria-label="${t('关闭','Close')}">${icon('close')}</button></div>
 <label for="bibtex">BibTeX</label><textarea id="bibtex" rows="11" readonly spellcheck="false"></textarea>
 <div class="dialog-actions"><a download="citation.bib" id="download" class="outline">${t('下载 .bib','Download .bib')}</a>
 <button id="copy" class="outline">${icon('copy')}<span aria-live="polite">${t('复制引用','Copy citation')}</span></button></div>
</dialog>
<dialog id="archive" aria-labelledby="archive-title">
 <div class="dialog-head"><h3 id="archive-title">${t('全部学术动态','News archive')}</h3><button class="close" aria-label="${t('关闭','Close')}">${icon('close')}</button></div>
 ${newsList(news)}
</dialog>
</body>
</html>
`;
}
for(const en of [false,true]) fs.writeFileSync(en?'en.html':'index.html',render(en));
