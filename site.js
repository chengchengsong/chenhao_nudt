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
  const limit = 4;
  function displayPapers() {
    const all = year.value === 'all';
    let count = 0;
    papers.forEach((paper, i) => {
      paper.hidden = all ? !expanded && i >= limit : year.value !== paper.dataset.year;
      if (!paper.hidden) count++;
    });
    more.hidden = !all || papers.length <= limit;
    more.setAttribute('aria-expanded', String(expanded));
    more.querySelector('span').textContent = expanded ? t('收起论文','Show fewer papers') : t('查看全部 '+papers.length+' 篇代表论文','Show all '+papers.length+' papers');
    $('#count').textContent = t('当前显示 '+count+' 篇论文',count+' papers shown');
    updateLink();
    scheduleHighlight();
  }
  $('.filters').hidden = false;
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
  const modal = $('dialog');
  const text = $('#bibtex');
  const copyLabel = $('#copy span');
  const download = $('#download');
  document.querySelectorAll('.cite').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const bib = button.nextElementSibling.content.textContent;
      text.value = bib;
      download.download = bib.match(/\{([^,]+),/)[1]+'.bib';
      download.href = URL.createObjectURL(new Blob([bib+'\n'],{type:'application/x-bibtex;charset=utf-8'}));
      copyLabel.textContent = t('复制引用','Copy citation');
      modal.showModal();
    });
  });
  $('.close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => URL.revokeObjectURL(download.href));
  modal.addEventListener('click',e => {
    const box = modal.getBoundingClientRect();
    if (e.target === modal && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) modal.close();
  });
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