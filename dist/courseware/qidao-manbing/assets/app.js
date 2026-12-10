{
  /* ---------- 卡通人物（自绘 SVG） ---------- */
  const SK = '#f7d3b5', SKD = '#e9b893';
  const face = (mood) => {
    const tired = mood === 'tired';
    return `
    <circle cx="40" cy="58" r="6" fill="${SKD}"/><circle cx="100" cy="58" r="6" fill="${SKD}"/>
    <circle cx="70" cy="55" r="30" fill="${SK}"/>
    <g class="eyes"><ellipse cx="59" cy="57" rx="3.2" ry="3.8" fill="#2b2f3a"/><ellipse cx="81" cy="57" rx="3.2" ry="3.8" fill="#2b2f3a"/></g>
    <circle cx="51" cy="67" r="5" fill="#f19a8e" opacity=".45"/><circle cx="89" cy="67" r="5" fill="#f19a8e" opacity=".45"/>
    ${tired ? `<path d="M52 46 L64 49 M88 46 L76 49" stroke="#7d8794" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse class="mouth-o" cx="70" cy="72" rx="4" ry="5" fill="#8a3f36"/>
      <path class="sweat" d="M100 38 q5 8 0 11 q-5 -3 0 -11z" fill="#9bd4f5"/>`
      : `<path d="M61 69 Q70 77 79 69" stroke="#8a4b3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}`;
  };
  const legs = (c, shoe) => `<rect x="52" y="172" width="15" height="74" rx="7" fill="${c}"/><rect x="73" y="172" width="15" height="74" rx="7" fill="${c}"/>
    <ellipse cx="58" cy="248" rx="13" ry="6" fill="${shoe}"/><ellipse cx="83" cy="248" rx="13" ry="6" fill="${shoe}"/>`;
  const arms = (c, hand = SK) => `<g class="al"><path d="M40 100 Q30 132 33 164" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="33" cy="168" r="6.5" fill="${hand}"/></g>
    <g class="ar"><path d="M100 100 Q110 132 107 164" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="107" cy="168" r="6.5" fill="${hand}"/></g>`;
  const CH = {
    doc: (m) => `${legs('#3d4b5f', '#26303d')}${arms('#fbfdff')}
      <path class="torso" d="M40 96 Q70 84 100 96 L105 182 Q70 190 35 182 Z" fill="#fbfdff" stroke="#d3dce6" stroke-width="2"/>
      <path d="M60 90 L70 118 L80 90 Z" fill="#2a8f9a"/><path d="M70 92 L70 182" stroke="#d3dce6" stroke-width="2"/>
      <path d="M57 92 Q55 126 70 129 Q85 126 83 92" stroke="#40546b" stroke-width="3" fill="none"/><circle cx="70" cy="132" r="5" fill="#9fb4c9"/>
      <rect x="80" y="110" width="15" height="9" rx="2" fill="#1f6fb2"/>
      <rect x="63" y="78" width="14" height="14" fill="${SK}"/>${face(m)}
      <path d="M40 53 Q41 21 70 21 Q99 21 100 53 Q93 34 72 35 Q52 35 40 53Z" fill="#26282f"/>
      <g fill="none" stroke="#3a4252" stroke-width="2"><circle cx="59" cy="57" r="8"/><circle cx="81" cy="57" r="8"/><path d="M67 57 H73"/></g>`,
    nurse: (m) => `${legs('#3f9a98', '#e8eef2')}${arms('#7fcfc9')}
      <path class="torso" d="M41 96 Q70 86 99 96 L103 182 Q70 189 37 182 Z" fill="#7fcfc9"/>
      <path d="M58 93 L70 112 L82 93" stroke="#5bb3ad" stroke-width="3" fill="none"/>
      <rect x="78" y="118" width="14" height="10" rx="2" fill="#fff" opacity=".85"/>
      <rect x="63" y="78" width="14" height="14" fill="${SK}"/>
      <circle cx="70" cy="22" r="11" fill="#6b3f2a"/>${face(m)}
      <path d="M40 56 Q39 22 70 22 Q101 22 100 56 Q97 40 84 35 Q66 45 44 42 Q41 48 40 56Z" fill="#6b3f2a"/>
      <path d="M50 26 L90 26 L86 12 L54 12 Z" fill="#fff" stroke="#d7e3e8" stroke-width="1.5"/>
      <path d="M70 22 l-4 -4 a2.6 2.6 0 0 1 4 -3 a2.6 2.6 0 0 1 4 3 z" fill="#f0694a"/>`,
    grandpa: (m) => `${legs('#7b8593', '#3b3330')}${arms('#c98d59')}
      <path class="torso" d="M39 98 Q70 86 101 98 L104 182 Q70 189 36 182 Z" fill="#c98d59"/>
      <path d="M62 92 L70 112 L78 92" fill="#eef1f4"/><g fill="#8a5a33"><circle cx="70" cy="128" r="2.6"/><circle cx="70" cy="146" r="2.6"/><circle cx="70" cy="164" r="2.6"/></g>
      <rect x="63" y="78" width="14" height="14" fill="${SK}"/>${face(m)}
      <path d="M41 58 Q36 36 50 34 Q46 46 48 58Z M99 58 Q104 36 90 34 Q94 46 92 58Z" fill="#dfe3e8"/>
      <path d="M56 30 Q70 24 84 30" stroke="#dfe3e8" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M62 73 Q70 70 78 73" stroke="#dfe3e8" stroke-width="3" fill="none" stroke-linecap="round" opacity="${m === 'tired' ? 0 : 1}"/>
      <line class="cane" x1="108" y1="168" x2="118" y2="250" stroke="#7a5235" stroke-width="5" stroke-linecap="round"/>`,
    grandma: (m) => `${legs('#6f7a8a', '#3b3330')}${arms('#9a7fb8')}
      <path class="torso" d="M39 98 Q70 86 101 98 L108 186 Q70 194 32 186 Z" fill="#9a7fb8"/>
      <rect x="63" y="78" width="14" height="14" fill="${SK}"/><circle cx="70" cy="24" r="12" fill="#d5d9df"/>${face(m)}
      <path d="M40 58 Q38 24 70 24 Q102 24 100 58 Q96 38 70 36 Q46 38 40 58Z" fill="#d5d9df"/>`
  };
  const charSVG = (k, m) => `<svg viewBox="0 0 140 260" class="cs ${k}" role="img" aria-label="${{ doc: '医生', nurse: '护士', grandpa: '老年患者', grandma: '老年患者' }[k]}">${CH[k](m)}</svg>`;
  document.querySelectorAll('[data-char]').forEach(el => { el.innerHTML = charSVG(el.dataset.char, el.dataset.mood); });

  /* ---------- 舞台缩放与翻页 ---------- */
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const total = slides.length;
  const fit = () => { const k = Math.min(innerWidth / 1600, innerHeight / 900); document.documentElement.style.setProperty('--k', k); };
  addEventListener('resize', fit); fit();
  slides.forEach((s, i) => {
    if (s.classList.contains('c')) {
      const f = document.createElement('footer');
      f.innerHTML = `<img src="assets/logo-s.jpg" alt=""><span>宝鸡市中心医院 呼吸与危重症医学科 · 气道慢病管理组</span><b>${String(i + 1).padStart(2, '0')} / ${total}</b>`;
      s.appendChild(f);
    }
  });
  const bar = document.getElementById('bar'), cnt = document.getElementById('cnt');
  let cur = -1;
  const hooks = {};
  function go(i, push = true) {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === cur) return;
    if (cur >= 0) { slides[cur].classList.remove('on'); hooks[slides[cur].id]?.leave?.(); }
    cur = i; const s = slides[i];
    void s.offsetWidth; s.classList.add('on');
    hooks[s.id]?.enter?.();
    s.querySelectorAll('.num[data-to]').forEach(countUp);
    bar.style.width = ((i + 1) / total * 100) + '%';
    cnt.textContent = `${i + 1} / ${total}`;
    if (push) history.replaceState(null, '', '#s' + (i + 1));
    closeMenu();
  }
  function countUp(el) {
    const to = +el.dataset.to; if (document.body.classList.contains('static')) { el.textContent = to; return; } const t0 = performance.now(), d = 1200;
    const step = (t) => { const u = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  document.getElementById('nx').onclick = next;
  document.getElementById('pv').onclick = prev;
  addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(total - 1);
    else if (e.key === 'Escape') { closeBox(); closeMenu(); }
  });
  let tx = null;
  stage.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { if (tx === null || e.target.closest('.lung3d')) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) (d < 0 ? next : prev)(); tx = null; });
  document.getElementById('fs').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } };

  /* 目录 */
  const menu = document.getElementById('menu');
  menu.querySelector('ol').innerHTML = slides.map((s, i) => `<li><button data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b>${s.dataset.title}</button></li>`).join('');
  menu.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); });
  document.getElementById('mn').onclick = () => menu.classList.toggle('open');
  function closeMenu() { menu.classList.remove('open'); }

  /* 图片放大 */
  const box = document.getElementById('box');
  document.querySelectorAll('img.zoom').forEach(im => im.addEventListener('click', () => {
    box.querySelector('img').src = im.src; box.querySelector('p').textContent = im.dataset.cap || im.alt; box.classList.add('open');
  }));
  box.onclick = closeBox;
  function closeBox() { box.classList.remove('open'); }

  /* ---------- 第2页：患者心声轮播 ---------- */
  {
    const lines = ['“上三楼，中间得歇两回……”', '“夜里又憋醒了，坐着才能喘匀。”', '“这个喷雾，到底吸进去没有？”', '“出院回家了，有事该找谁？”'];
    const b = document.getElementById('say'); let k = 0, tm = null;
    hooks.s2 = {
      enter() { k = 0; b.textContent = lines[0]; tm = setInterval(() => { k = (k + 1) % lines.length; b.classList.remove('pop'); void b.offsetWidth; b.textContent = lines[k]; b.classList.add('pop'); }, 3200); },
      leave() { clearInterval(tm); }
    };
  }

  /* ---------- 第3页：3D 肺 ---------- */
  {
    const info = {
      normal: ['正常呼吸', '气道通畅，吸气时气流抵达末端肺泡，呼气时肺弹性回缩把气体顺畅排出，吸呼对称、回到基线。'],
      asthma: ['哮喘发作', '慢性气道炎症基础上，支气管平滑肌痉挛、黏膜水肿、黏液分泌增多，气道变窄，气流难以到达远端。特点是<b>可逆</b>：经治疗或自行缓解后可以恢复。'],
      copd: ['慢阻肺（COPD）', '小气道病变与肺气肿（肺泡壁破坏、融合成大泡）并存，呼气时气道提前塌陷，气体排不尽、<b>陷闭</b>在肺内，肺过度充气。气流受限<b>持续存在</b>，吸烟是主要危险因素。']
    };
    let inited = false;
    const sl = document.getElementById('rate');
    hooks.s3 = {
      enter() {
        if (!inited) { inited = true; if (!window.THREE || !Lung3D.init(document.getElementById('lung'), document.getElementById('vt'))) return; }
        Lung3D.start();
      },
      leave() { Lung3D.stop(); }
    };
    document.querySelectorAll('#modes button').forEach(b => b.onclick = () => {
      document.querySelectorAll('#modes button').forEach(x => x.classList.toggle('sel', x === b));
      const m = b.dataset.m; Lung3D.setMode(m);
      document.getElementById('mt').textContent = info[m][0];
      document.getElementById('md').innerHTML = info[m][1];
      document.getElementById('lungwrap').dataset.m = m;
    });
    sl.oninput = () => Lung3D.setRate(+sl.value);
    document.getElementById('rot').onclick = () => Lung3D.reset();
  }

  /* ---------- 第5页：患者旅程 ---------- */
  {
    const J = [
      ['筛', '高危筛查', '“咳了好些年，以为是老毛病，没想过要查。”', '便携过筛 517 例；11·18 世界慢阻肺日两院区义诊与患教', '完善筛查至随访链条；系列化宣教，扩大覆盖面'],
      ['评', '肺功能评估', '“肺功能是什么？吹一口气就能看出问题吗？”', '全国肺功能质控进入高阶赛段；开展全市肺功能适宜技术推广', '规范检查、质控常态化，建台账；参训人员承接基层培训'],
      ['诊', '规范诊断', '“喘起来的时候，到底是哮喘还是慢阻肺？”', '主办市级培训会，提升基层规范诊疗；参编国家级指南 1 部', '推广指南落地，扩大门诊影响；病种质控从起步走向规范'],
      ['治', '长期治疗', '“喷雾每天用，总觉得没吸进去；烟也戒了好几回。”', '戒烟门诊；参编《数字戒烟技术临床应用指南》；市级、科内戒烟培训各 1 次', '戒烟向院外延伸、单位干预；形成院内诊疗 + 院外干预模式'],
      ['康', '肺康复', '“出院了，走几步就喘，该怎么练？谁带我练？”', '肺康复起步，已完成流程与任务拆分（短板）', '首期床旁 3 个动作，不建室不购设备；6 模块 18 项任务各定 1 人'],
      ['管', '长期随访', '“回家以后有事找谁？我的情况有人记着吗？”', '信息化、专病库待建（短板）', '慢病管理软件落地，全流程智能化；建专病库与随访台账']
    ];
    const nodes = document.getElementById('jn'), pane = document.getElementById('jp'), walker = document.getElementById('walker');
    const X = [110, 370, 630, 890, 1150, 1410];
    nodes.innerHTML = J.map((j, i) => `<button class="jnode" data-i="${i}" style="left:${X[i] - 48}px"><b>${j[0]}</b><span>${j[1]}</span></button>`).join('');
    const show = (i) => {
      nodes.querySelectorAll('.jnode').forEach((b, k) => b.classList.toggle('sel', k === i));
      walker.style.transform = `translateX(${X[i] - 70}px)`;
      const j = J[i];
      pane.innerHTML = `<div class="jc voice"><h4>患者心声</h4><p>${j[2]}</p></div><div class="jc"><h4>我们已有的基础</h4><p>${j[3]}</p></div><div class="jc act"><h4>原稿建设举措</h4><p>${j[4]}</p></div>`;
      pane.classList.remove('flash'); void pane.offsetWidth; pane.classList.add('flash');
    };
    nodes.addEventListener('click', e => { const b = e.target.closest('.jnode'); if (b) show(+b.dataset.i); });
    let tm = null, k = 0;
    hooks.s5 = { enter() { k = 0; show(0); tm = setInterval(() => { k++; if (k < 6) show(k); else clearInterval(tm); }, 2600); nodes.onpointerdown = () => clearInterval(tm); }, leave() { clearInterval(tm); } };
  }

  /* ---------- 第19页：问题手风琴 ---------- */
  document.querySelectorAll('.qa').forEach(q => q.querySelector('button').addEventListener('click', () => {
    const open = q.classList.contains('open');
    document.querySelectorAll('.qa').forEach(x => x.classList.remove('open'));
    if (!open) q.classList.add('open');
  }));

  /* 启动 */
  if (/static/.test(location.search)) document.body.classList.add('static');
  const fromHash = () => { const m = /^#s(\d+)$/.exec(location.hash); return m ? +m[1] - 1 : 0; };
  addEventListener('hashchange', () => go(fromHash(), false));
  go(fromHash(), false);
}
