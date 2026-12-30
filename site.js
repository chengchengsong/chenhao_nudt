(() => {
  const $ = s => document.querySelector(s);
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const menu = $('#menu');
  const toggle = $('#hamburger');
  const links = Array.from(menu.querySelectorAll('a'));
  const sections = links.map(a => $(a.hash));
  const langLink = $('#switch');
  const langPage = langLink.getAttribute('href');
  const papers = Array.from(document.querySelectorAll('.paper'));
  const more = $('#more');
  const year = $('#year');
  const params = new URLSearchParams(location.search);
  const query = $('#query');
  const searchable = papers.map(paper => [paper.dataset.short, paper.querySelector('h3').textContent,
    paper.querySelector('p').textContent, paper.querySelector('.source').textContent,
    paper.querySelector('.pub-tools a').href].join(' ').toLowerCase());
  query.value = params.get('q') || '';
  let expanded = params.get('show') === 'all';
  if (papers.some(p => p.dataset.year === params.get('year'))) year.value = params.get('year');
  const setMenu = isOpen => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    menu.classList.toggle('open', isOpen);
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('header')) setMenu(false);
  });

  let active;
  function updateLink() {
    const state = new URLSearchParams();
    if (year.value !== 'all') state.set('year', year.value);
    if (query.value.trim()) state.set('q', query.value.trim());
    if (expanded) state.set('show','all');
    langLink.href = langPage + (state.size ? '?' + state : '') + (active && active !== '#home' ? active : '');
  }
  function highlight() {
    const margin = $('header').offsetHeight + Math.min(innerHeight / 5, 120);
    const onBottom = document.documentElement.scrollHeight - (scrollY + innerHeight) <= 3;
    let i = sections.findLastIndex(el => el.getBoundingClientRect().top <= margin);
    if (onBottom) i = sections.length - 1;
    if (i < 0) i=0;
    if (links[i].hash === active) return;
    links.forEach((link,n) => {
      if (i === n) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    active = links[i].hash;
    updateLink();
  }
  let pending = false;
  function scheduleHighlight() {
    if (!pending) requestAnimationFrame(() => {highlight(); pending = false});
    pending = true;
  }
  window.addEventListener('scroll',scheduleHighlight,{passive:true});
  window.addEventListener('resize',scheduleHighlight);
  window.addEventListener('pageshow',highlight);
  const otherHeading = $('#other-papers');
  function displayPapers() {
    const all = year.value === 'all';
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = !all || words.length > 0;
    let count = 0;
    papers.forEach((paper, i) => {
      const matches = (all || year.value === paper.dataset.year) && words.every(w => searchable[i].includes(w));
      paper.hidden = !matches || (!filtered && !expanded && !paper.dataset.featured);
      if (!paper.hidden) count++;
    });
    $('#no-results').hidden = count > 0;
    if (otherHeading) otherHeading.hidden = filtered || !expanded;
    more.hidden = filtered || !otherHeading;
    more.setAttribute('aria-expanded', String(expanded));
    more.querySelector('span').textContent = expanded ? t('仅看代表论文','Show selected papers only') : t('查看更多论文','Show more publications');
    $('#count').textContent = t('当前显示 '+count+' 篇论文',count+' papers shown');
    updateLink();
    scheduleHighlight();
  }
  $('.filters').hidden = false;
  query.addEventListener('input', () => {expanded=false; displayPapers()});
  $('#clear').addEventListener('click', () => {
    year.value = 'all';
    query.value = '';
    expanded = false;
    displayPapers();
    query.focus();
  });
  year.addEventListener('change', () => {expanded=false; displayPapers()});
  more.addEventListener('click', () => {
    expanded = !expanded;
    displayPapers();
    if (!expanded) {
      $('#publications').scrollIntoView();
      year.focus({preventScroll:true});
    }
  });
  displayPapers();
  const archive = $('#archive');
  const newsButton = $('#all-news');
  newsButton.hidden = false;
  newsButton.addEventListener('click', () => {
    archive.showModal();
    archive.scrollTop = 0;
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      const box = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close();
    });
  });
  const modal = $('#citation');
  const text = $('#bibtex');
  const copyLabel = $('#copy span');
  const download = $('#download');
  document.querySelectorAll('.cite').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const bib = button.parentElement.querySelector('template').content.textContent;
      text.value = bib;
      download.download = bib.match(/\{([^,]+),/)[1]+'.bib';
      download.href = URL.createObjectURL(new Blob([bib+'\n'],{type:'application/x-bibtex;charset=utf-8'}));
      copyLabel.textContent = t('复制引用','Copy citation');
      modal.showModal();
    });
  });
  modal.addEventListener('close', () => URL.revokeObjectURL(download.href));

  $('#copy').addEventListener('click',async () => {
    let ok = false;
    try {await navigator.clipboard.writeText(text.value);ok = true;}
    catch {
      text.focus();
      text.select();
      try {ok = document.execCommand('copy')} catch {}
    }
    copyLabel.textContent = ok ? t('已复制','Copied') : t('请手动复制','Copy selected text');
  });
})();
