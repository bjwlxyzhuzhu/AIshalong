/* NexAI 医疗版 · 交互脚本 */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("nexai-m-"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("nexai-m-"+k,JSON.stringify(v))}catch(e){}}};
function toast(t){const el=$("#toast");el.textContent=t;el.classList.add("show");clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove("show"),1800)}

/* ---------- 复制 ---------- */
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-copy]");if(!b)return;
  const src=document.getElementById(b.dataset.copy);if(!src)return;
  const txt=src.innerText.replace(/\n{3,}/g,"\n\n").trim();
  const done=()=>{b.classList.add("done");const o=b.textContent;b.textContent="已复制 ✓";setTimeout(()=>{b.classList.remove("done");b.textContent=o},1500)};
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(txt).then(done,()=>fallback(txt,done))}else fallback(txt,done);
});
function fallback(t,cb){const ta=document.createElement("textarea");ta.value=t;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");cb()}catch(e){toast("请长按手动复制")}ta.remove()}

/* ---------- 入场动效 ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);e.target.dispatchEvent(new CustomEvent("reveal"))}}),{threshold:.15});
function observe(el){io.observe(el)}
$$(".rv,.draw").forEach(observe);
$$(".draw path,.draw line").forEach(p=>{try{p.style.setProperty("--len",Math.ceil(p.getTotalLength?p.getTotalLength():1200))}catch(e){}});
function onView(el,fn){if(!el)return;const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:.3});o.observe(el)}

/* ---------- 荧光笔笔刷 ---------- */
const SWIPE='<svg class="swipe" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M4 9 L12 5 L30 7 L52 3 L80 6 L108 2 L140 6 L168 3 L192 7 L197 14 L193 20 L198 27 L191 34 L170 37 L140 34 L110 38 L82 35 L54 38 L28 35 L10 37 L3 30 L7 23 L2 16 Z"/></svg>';
$$(".kicker").forEach(k=>k.classList.add("hl"));
$$(".hl").forEach(h=>{if(!h.querySelector(".swipe"))h.insertAdjacentHTML("afterbegin",SWIPE)});

/* ---------- 开篇：一天时间线 ---------- */
const DAY=[
  {t:"07:50",n:"交班与会议",i:"i-sun",can:"千问录音转写交班会、病例讨论，一键生成要点和待办。",cant:"患者姓名不说出口，用“X床”代替；医疗纠纷讨论不录音。"},
  {t:"09:00",n:"查房与病历",i:"i-pen",can:"病历书写规范自查、护理文书模板、质控清单。",cant:"未脱敏的病历、检查报告、HIS 截图不发给外部 AI。"},
  {t:"10:30",n:"健康宣教",i:"i-talk",can:"慢阻肺、哮喘、吸入装置、家庭氧疗的宣教单和短视频脚本。",cant:"宣教内容不超出指南和科室资料；对外发布要审核。"},
  {t:"14:00",n:"出院随访",i:"i-phone",can:"按出院情况（脱敏后）生成第 7、30、90 天随访话术。",cant:"随访记录里的患者身份信息只在院内系统里补全。"},
  {t:"15:30",n:"科研文章",i:"i-book",can:"文献整理成对比表、理思路、润色英文摘要。",cant:"AI 给的文献逐篇查原文；未脱敏的研究数据不上传。"},
  {t:"17:00",n:"项目申报",i:"i-graduate",can:"选题论证、申报书提纲、可行性分析的初稿。",cant:"不编造数据和参考文献；申报内容由本人负责。"},
  {t:"20:00",n:"夜班值守",i:"i-moon",can:"下班后用 AI 学习急危重症处置要点、复习指南。",cant:"夜班期间临床决策不问 AI；病情变化按流程报告。"}
];
(function(){
  const box=$("#day");box.innerHTML=DAY.map((d,i)=>`<div class="dn rv d${i%5}" data-i="${i}"><div class="dot"><svg><use href="#${d.i}"/></svg></div><div><div class="tm">${d.t}</div><div class="nm">${d.n}</div></div></div>`).join("");
  $$(".dn",box).forEach(observe);
  function pick(i){$$(".dn",box).forEach((n,k)=>n.classList.toggle("on",k===i));const d=DAY[i];$("#ddT1").textContent=d.n;$("#ddCan").textContent=d.can;$("#ddCant").textContent=d.cant}
  box.addEventListener("click",e=>{const n=e.target.closest(".dn");if(n)pick(+n.dataset.i)});pick(1);
})();

/* ---------- 投票 ---------- */
(function(){
  const opts=["交班与会议纪要","护理与病历文书","健康宣教材料","出院随访话术","文献整理与科研","课题申报书"];
  const box=$("#poll1");let mine=store.get("poll1",null);
  function render(){box.classList.toggle("voted",mine!=null);
    box.innerHTML=opts.map((o,i)=>`<button data-i="${i}" class="${mine===i?"mine":""}"><span class="bar" style="width:${mine===i?100:0}%"></span><span class="lb"><span>${String.fromCharCode(65+i)}. ${o}</span><span class="pc">${mine===i?"✓ 我的选择":""}</span></span></button>`).join("")+
      (mine!=null?`<p class="muted" style="font-size:13.5px">已记录。你可以随时点其他选项修改。</p>`:"")}
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;mine=+b.dataset.i;store.set("poll1",mine);render();toast("投票成功")});render();
})();

/* ---------- 千问录音演示 ---------- */
(function(){
  const g=$("#qwWave");let bars="";for(let i=0;i<22;i++)bars+=`<rect x="${14+i*5.6}" y="120" width="3.4" height="10" rx="1.7"/>`;g.innerHTML=bars;
  const rects=$$("rect",g);let t=0,timer=null;
  const lines=["主讲人：同志们好，今天我们一起聊聊“与AI共事”。","主讲人：首先请记住一句话，AI 是助手，不是医生。","主讲人：我们先讲纪律，再讲用法……"];
  async function run(){
    if(timer)return;timer=setInterval(()=>{t++;$("#qwTime").textContent=`00:${String(t%60).padStart(2,"0")}`;rects.forEach(r=>{const h=6+Math.random()*44;r.setAttribute("height",h);r.setAttribute("y",125-h/2)})},120);
    const out=$("#qwText");
    while(true){out.textContent="";$("#qwSum").style.opacity=.25;
      for(const l of lines){for(let i=1;i<=l.length;i++){out.textContent=out.textContent.replace(/[^\n]*$/,"")+l.slice(0,i);await sleep(45)}out.textContent+="\n";await sleep(400)}
      $("#qwSum").style.opacity=1;await sleep(4500)}
  }
  $("#qwText").style.whiteSpace="pre-wrap";onView($("#qwText"),run);
})();

/* ---------- WorkBuddy 演示 ---------- */
(function(){
  const steps=["读取「科室学习文献」文件夹，发现 10 篇 PDF","提取每篇的作者、样本、方法、结论","按研究类型排序","生成《文献对比表.xlsx》","完成。共整理 10 篇文献，用时 1 分 36 秒（演示数据）"];
  const ol=$("#wbSteps");
  async function run(){while(true){ol.innerHTML="";for(let i=0;i<steps.length;i++){const li=document.createElement("li");li.style.cssText="display:flex;gap:10px;align-items:flex-start;padding:4px 0;animation:fadein .4s";
    li.innerHTML=`<span style="flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #4fb3e8;border-top-color:transparent;animation:spin 1s linear infinite;margin-top:4px"></span><span>${steps[i]}</span>`;ol.appendChild(li);await sleep(1100);
    li.firstChild.style.cssText="flex:none;width:20px;height:20px;border-radius:50%;background:#41b883;color:#06101f;display:grid;place-items:center;font-size:12px;font-weight:900;margin-top:4px";li.firstChild.textContent="✓";
    if(i===steps.length-1)li.style.color="#7fe0b0"}await sleep(4000)}}
  onView(ol,run);
})();

/* ---------- 第一讲：猜下一个词 ---------- */
(function(){
  const BASE="慢阻肺患者出院后应当";
  const T={"BASE":[["坚持",.58],["规律",.2],["按时",.12],["定期",.07],["戒烟",.03]],
    "坚持":[["规律",.52],["吸入",.22],["呼吸",.16],["家庭",.1]],
    "规律":[["使用",.6],["吸入",.25],["复查",.15]],
    "按时":[["用药",.7],["复查",.3]],
    "定期":[["复查",.8],["随访",.2]],
    "吸入":[["治疗",.85],["药物",.15]],
    "呼吸":[["康复",.9],["训练",.1]],
    "家庭":[["氧疗",1]],
    "使用":[["吸入剂",.8],["药物",.2]]};
  const END=[["。",.62],["，",.25],["；",.13]];
  let words=[],done=false;
  const sent=$("#ntSent"),probs=$("#ntProbs");
  function cur(){const last=words.length?words[words.length-1]:"BASE";return T[last]||END}
  function draw(hl){sent.innerHTML=esc(BASE)+words.map((w,i)=>i===words.length-1&&hl?`<span class="new">${esc(w)}</span>`:esc(w)).join("")+(done?"":'<span class="caret"></span>');
    const c=done?[]:cur();probs.innerHTML=c.map((p,i)=>`<div class="nt-row ${i===0?"top":""}"><span class="tk">${esc(p[0])}</span><span class="bg"><span class="fg" data-w="${p[1]*100}"></span></span><span class="pv">${Math.round(p[1]*100)}%</span></div>`).join("")||`<p style="color:var(--gold-2);font-size:17px">句子生成完毕。点"重来"，试试"随机采样"会得到什么。</p>`;
    requestAnimationFrame(()=>$$(".fg",probs).forEach(f=>f.style.width=f.dataset.w+"%"))}
  function step(rand){if(done)return;const c=cur();let w=c[0][0];
    if(rand){let r=Math.random()*c.reduce((s,p)=>s+Math.pow(p[1],.5),0);for(const p of c){r-=Math.pow(p[1],.5);if(r<=0){w=p[0];break}}}
    words.push(w);if(/[。，；]/.test(w)||words.length>=6){if(w==="，")words.push("……");done=true}draw(true)}
  $("#ntNext").onclick=()=>step(false);$("#ntRand").onclick=()=>step(true);$("#ntReset").onclick=()=>{words=[];done=false;draw()};draw();
})();

/* ---------- 能力成熟度 ---------- */
$$(".cap").forEach(c=>c.addEventListener("reveal",()=>{const lv=$(".lv",c),n=+lv.dataset.lv;$$("i",lv).forEach((i,k)=>setTimeout(()=>i.classList.toggle("on",k<n),300+k*180))}));

/* ---------- 工具地图 ---------- */
(function(){
  const tools=[["千问","问","#615ced","对话写作、手机录音纪要、电脑端语音输入"],["DeepSeek","D","#4d6bfe","深度思考、推理分析、长文理解"],["豆包","豆","#2f6bf6","日常对话、语音通话、图片生成"],
    ["Kimi","K","#1d1d1f","长文档阅读、资料检索与归纳"],["文心一言","文","#2932e1","对话写作、知识问答"],["腾讯元宝","元","#0bab73","对话、检索、文章总结"],
    ["WorkBuddy","W","#b8892a","桌面办公智能体、技能扩展、微信远程"],["即梦","即","#6a5cff","文生图、图生视频，做“一图读懂”"],["可灵","可","#f0532e","AI 视频生成"],
    ["剪映","剪","#222831","剪辑、自动字幕、AI 配音"],["Claude","C","#c96a4a","写代码、做应用、长文档分析"],["Codex","X","#108a6c","编程智能体、网站与文件型任务"]];
  const box=$("#tools");box.innerHTML=tools.map((t,i)=>`<div class="tool rv d${i%4}" style="background:#fff;border-color:#e3dccb"><span class="lg" style="background:${t[2]}">${t[1]}</span><div><b>${t[0]}</b><p style="color:var(--paper-ink-2)">${t[3]}</p></div></div>`).join("");
  $$(".tool",box).forEach(observe);
})();

/* ---------- 提示词公式构建器 ---------- */
(function(){
  const F=[{k:1,n:"角色",o:["呼吸科资深护士","呼吸科主治医师","健康科普作者","科研写作助手"]},
    {k:2,n:"任务",o:["写一份慢阻肺患者宣教单","设计出院第 7 天随访话术","把 10 篇文献整理成对比表","写一条呼吸康复短视频脚本"]},
    {k:3,n:"背景",o:["患者 60 多岁，初次使用吸入剂（已脱敏）","患者近期急性加重后好转出院（已脱敏）","用于科室学习，主题是 AI 辅助随访","面向社区老年人，手机观看"]},
    {k:4,n:"要求",o:["语言口语化，短句","不超过 600 字","每条注明文献出处，不编造","动作要领准确，适合老年人"]},
    {k:5,n:"格式",o:["分“怎么用—要注意—何时来院”三部分","用表格呈现","作者 | 样本 | 方法 | 结论","分镜头脚本：镜号/画面/台词"]}];
  const sel=F.map(()=>0);const box=$("#pbFields");
  box.innerHTML=F.map((f,i)=>`<div class="pb-field"><label>${f.k}. ${f.n}</label><div class="pb-chips" data-f="${i}">${f.o.map((o,j)=>`<button data-j="${j}" class="${j===0?"on":""}" style="${'color:var(--paper-ink);border-color:#cfc6b2'}">${o}</button>`).join("")}</div></div>`).join("");
  function out(){const v=F.map((f,i)=>f.o[sel[i]]);
    $("#pbOut").innerHTML=`你是一名<em class="k1">${esc(v[0])}</em>。\n请帮我<em class="k2">${esc(v[1])}</em>。\n\n背景：<em class="k3">${esc(v[2])}</em>。\n\n要求：<em class="k4">${esc(v[3])}</em>。\n\n输出格式：<em class="k5">${esc(v[4])}</em>。`;
    $$("#pbFields .pb-chips button").forEach(b=>{const on=b.classList.contains("on");b.style.color=on?"var(--navy-0)":"var(--paper-ink)";b.style.borderColor=on?"var(--gold)":"#cfc6b2"})}
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const fi=+b.parentNode.dataset.f;sel[fi]=+b.dataset.j;$$("button",b.parentNode).forEach(x=>x.classList.toggle("on",x===b));
    $$("#formula .f").forEach(x=>x.classList.toggle("on",+x.dataset.k===F[fi].k));out()});out();
  let k=0;setInterval(()=>{if(document.hidden)return;k=k%5+1;$$("#formula .f").forEach(x=>x.classList.toggle("on",+x.dataset.k===k))},1600);
})();

/* ---------- 第二讲：脱敏 ---------- */
(function(){
  let doneOnce=false;
  $("#dsBtn").onclick=async()=>{const ss=$$("#dsRaw .sens");
    if(doneOnce){ss.forEach(s=>{s.textContent=s.dataset.o;s.className="sens"});$("#dsSafeText").style.opacity=.25;doneOnce=false;return}
    for(const s of ss){s.dataset.o=s.dataset.o||s.textContent;s.style.opacity=0;await sleep(220);s.textContent=s.dataset.m;s.className="mask";s.style.opacity=1}
    $("#dsSafeText").style.opacity=1;doneOnce=true;toast("脱敏完成：去姓名、去住院号、去电话住址、模糊年龄日期")};
})();

/* ---------- 第二讲：情景判断 ---------- */
(function(){
  const Q=[
    {q:"科室学习（非涉密）时，用千问录音整理成学习笔记，发言中患者都用“X床”代替。",a:true,e:"可以。可以录音的场合、不含患者身份信息，就是好习惯。医疗纠纷讨论、涉密会议一律不录。"},
    {q:"为了写出院小结更快，把 HIS 里的病历页截图发给外部 AI。",a:false,e:"不可以。未脱敏病历只能用院内部署的模型。外部 AI 只处理已脱敏、可以出院的内容。"},
    {q:"用 AI 依据科室宣教资料写一份吸入装置使用说明，护士长审核后发给患者。",a:true,e:"可以。依据审定资料、不含患者信息，经审核后使用，就是合规用法。"},
    {q:"患者家属拍了 CT 片子，让你发给 AI 看看“是不是肺癌”。",a:false,e:"不可以。原始影像不交给外部 AI，诊断结论由医生签字负责。请引导家属走正规就诊流程。"},
    {q:"AI 推荐了 3 篇参考文献，直接写进课题申报书。",a:false,e:"不可以。AI 可能编造文献（还记得那篇“查不到的随机对照研究”吗？）。必须逐篇查原文核实。"},
    {q:"夜班患者突然喘憋加重，先问 AI 该用什么药。",a:false,e:"不可以。病情变化立即按流程处置并报告上级医师，临床决策不交给 AI。"}];
  const box=$("#quiz1");const ans=store.get("quiz1",{});
  box.innerHTML=Q.map((x,i)=>`<div class="quiz-q rv" data-i="${i}"><div class="qn">情景 ${i+1} / ${Q.length}</div><div class="qt">${x.q}</div><div class="quiz-opts"><button class="ok" data-v="1">✓ 可以</button><button class="no" data-v="0">✗ 不可以</button></div><div class="quiz-fb"><div></div></div></div>`).join("");
  $$(".quiz-q",box).forEach(observe);
  function show(i,v){const el=$(`.quiz-q[data-i="${i}"]`,box),x=Q[i],right=(v===1)===x.a;
    $$("button",el).forEach(b=>b.classList.toggle("picked",+b.dataset.v===v));
    $(".quiz-fb div",el).innerHTML=`<b style="color:${right?"#41b883":"#e0574f"}">${right?"答对了！":"再想想。"}</b> ${x.e}`;$(".quiz-fb",el).classList.add("show");score()}
  function score(){const n=Object.keys(ans).length;if(!n)return;const r=Object.entries(ans).filter(([i,v])=>(v===1)===Q[i].a).length;
    $("#quiz1Score").innerHTML=`已答 ${n}/${Q.length} 题，答对 <span class="gold">${r}</span> 题${n===Q.length?(r===Q.length?"　🏅 满分！红线意识过关":"　回看讲解，把错题弄明白"):""}`}
  box.addEventListener("click",e=>{const b=e.target.closest(".quiz-opts button");if(!b)return;const i=+b.closest(".quiz-q").dataset.i,v=+b.dataset.v;ans[i]=v;store.set("quiz1",ans);show(i,v)});
  Object.entries(ans).forEach(([i,v])=>show(+i,v));
})();

/* ---------- 第三讲：模板库 ---------- */
(function(){
  const T=[
    {n:"交班纪要",pain:"交班、病例讨论记了一堆零散笔记，整理成纪要要花半小时。",
     code:"请把下面的交班 / 病例讨论记录整理成规范纪要。\n\n（注意：患者用“X床”代替，不含姓名、住院号）\n原始记录：\n【粘贴录音转写或笔记】\n\n要求：\n1. 分为“重点患者”“诊疗要点”“待办事项”三部分；\n2. 待办写清楚：做什么、谁负责、什么时间；\n3. 只依据原始记录整理，不要补充记录里没有的内容。",
     chk:["患者身份信息在院内系统里补全","诊疗要点逐条与原始记录核对","不录音、不整理医疗纠纷讨论"]},
    {n:"护理文书",pain:"护理记录、质控表、各类登记，重复填写多，格式还常被退回。",
     code:"你是一名呼吸科资深护士。请按【科室护理文书规范，粘贴要点】检查下面这段护理记录草稿。\n\n检查项：\n1. 必填要素是否齐全（时间、生命体征、措施、效果评价）；\n2. 表述是否客观、准确；\n3. 用表格输出：原文 | 问题 | 建议改法。\n\n草稿（已脱敏）：\n【粘贴草稿】",
     chk:["只检查已脱敏的草稿","正式记录以院内系统为准","由本人核对签名"],warn:"未脱敏的护理记录、病历不得输入外部 AI"},
    {n:"健康宣教单",pain:"慢阻肺、哮喘、吸入装置，同样的话每天讲很多遍，患者还是记不住。",
     code:"你是一名呼吸科护士。请依据我粘贴的【科室宣教资料】，为【60 岁以上、初次使用吸入剂的慢阻肺患者】写一份宣教单。\n\n要求：\n1. 分“怎么用—要注意—何时来院”三部分；\n2. 短句、口语化，每部分不超过 5 条；\n3. 资料里没有的内容不要补充；\n4. 末尾注明“如有不适请及时就医”。\n\n资料：\n【粘贴资料】",
     chk:["医学内容与指南、说明书核对","经护士长或医生审核后发放","对外发布注明 AI 辅助生成"]},
    {n:"文献对比表",pain:"查到 10 篇文献，读完已经忘了前面写的是什么。",
     code:"请把下面几篇文献的摘要整理成一张对比表。\n\n列：作者与年份 | 研究类型 | 样本量 | 干预措施 | 主要结论 | 局限\n\n要求：\n1. 只依据我提供的摘要，不要补充；\n2. 摘要里没有的信息填“未提及”；\n3. 表格下方用 3 句话总结共识与分歧。\n\n摘要：\n【粘贴文献摘要】",
     chk:["每篇文献到 PubMed / 知网核对","引用以原文为准","不让 AI 凭空推荐文献"]},
    {n:"申报书框架",pain:"申报季临床任务还压着，选题和论证一拖再拖。",
     code:"我是市级三甲医院呼吸科，想申报一项【级别】课题，方向是【如：AI 辅助慢阻肺出院随访】。\n\n请给出：\n1. 三个选题，每个的创新点和可行性；\n2. 把第一个展开成申报书提纲（立项依据、研究内容、技术路线、预期成果）；\n3. 需要补充的数据清单。\n\n不要编造数据和参考文献，需要数据处写【待补充】。",
     chk:["数据来自真实、合规的科室资料","参考文献逐篇查原文","伦理审查按医院流程办理"]}];
  const tabs=$("#tplTabs");tabs.innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${i?"":"on"}">${t.n}</button>`).join("");
  function pick(i){const t=T[i];$$("button",tabs).forEach((b,k)=>b.classList.toggle("on",k===i));$("#tplTitle").textContent=t.n;$("#tplPain").innerHTML="😣 痛点："+t.pain;
    $("#tplCode").innerHTML=esc(t.code).replace(/【(.*?)】/g,'<span class="ph">【$1】</span>');
    $("#tplCheck").innerHTML=t.chk.map(c=>`<li>${c}</li>`).join("")+(t.warn?`<li class="warn">${t.warn}</li>`:"")}
  tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)pick(+b.dataset.i)});pick(0);
})();

/* ---------- 第三讲：谈话陪练 ---------- */
(function(){
  const P=[
    {n:"焦虑型",d:"刚确诊慢阻肺，担心治不好",c:"#e0574f",s:[
      ["a","医生，慢阻肺是不是治不好了？我是不是以后都离不开氧气了？"],["u","您先别着急。我理解刚听到这个诊断心里会很慌。今天咱们先把最重要的几件事说清楚，好吗？"],["a","好……我就是怕。"],
      ["u","慢阻肺需要长期管理，但规律用药、呼吸锻炼、按时复查，很多人都能控制得不错。您最担心的是哪方面？"],["a","我怕喘起来没人管。"],
      ["u","出院后第 7 天我们会给您打电话，有专门的随访。如果出现嘴唇发紫、说话接不上气，要马上来医院。"],
      ["r","AI 点评（模拟）\n✓ 先接住情绪，再讲要点\n✓ 没有作出“一定能好”的承诺\n✓ 讲清了随访安排和危险信号\n→ 建议：用宣教单帮患者带回家复习\n共情 9 ｜ 宣教表达 8 ｜ 规范底线 9 ｜ 风险识别 8"]]},
    {n:"不配合型",d:"嫌吸入剂麻烦、自行停药的老人",c:"#4fb3e8",s:[
      ["a","那个吸的药我用了几天就不用了，没啥用，还麻烦。"],["u","大爷，您说说怎么用的？我看看是不是哪一步没做对。"],["a","就是按一下，吸一口嘛。"],
      ["u","吸之前要先把气呼出去，吸的时候要深、要慢，吸完憋气几秒。很多人觉得没用，是因为药没吸进去。咱们现在一起练一遍？"],["a","……那行，你教教我。"],
      ["u","好。这个药是控制病情的，不喘的时候也要按时用。下次复查我再看您吸一遍。"],
      ["r","AI 点评（模拟）\n✓ 先了解原因，没有直接批评\n✓ 现场示范，让患者动手\n✓ 讲清了“不喘也要用”\n→ 建议：复查时再次评估吸入技术\n共情 8 ｜ 宣教表达 9 ｜ 规范底线 8 ｜ 风险识别 7"]]},
    {n:"质疑型家属",d:"网上查了很多，质疑治疗方案",c:"#d6ad55",s:[
      ["a","我在网上查了，说这个药副作用很大，你们为什么给我爸用这个？"],["u","您关心老人用药，这很好。您看到的是哪方面的副作用？我们一起看看。"],["a","说是用久了会骨质疏松。"],
      ["u","这个问题我记下来，请主管医生给您详细解释用药的利弊和监测办法。我这边先给您讲讲吸入用药和口服用药的区别。"],["a","那行，你们医生跟我说清楚。"],
      ["u","好的，我现在就联系医生。有任何疑问随时找我们。"],
      ["r","AI 点评（模拟）\n✓ 肯定家属的关心，没有对抗\n✓ 超出护理范围的问题转给医生\n✓ 没有随口评价治疗方案\n→ 提醒：纠纷苗头要及时报告上级\n共情 8 ｜ 宣教表达 7 ｜ 规范底线 10 ｜ 风险识别 9"]]}];
  const pb=$("#persona");let cur=0,playing=0;
  pb.innerHTML=P.map((p,i)=>`<button data-i="${i}" class="${i?"":"on"}" style="color:var(--paper-ink);border-color:${i?"#cfc6b2":"var(--gold)"}"><span class="av" style="background:${p.c}22;color:${p.c}"><svg width="26" height="26"><use href="#i-talk"/></svg></span><span><b>${p.n} · ${["新确诊患者","老年患者","患者家属"][i]}</b><small style="color:var(--paper-ink-2)">${p.d}</small></span></button>`).join("");
  const body=$("#chatBody");
  function reset(){playing++;body.innerHTML=`<div class="msg sys">虚构演示 · ${P[cur].n}沟通对象 · 点击“播放对练”</div>`;$("#chatTitle").textContent=`沟通陪练 · ${P[cur].n}`}
  async function play(){const my=++playing;body.innerHTML=`<div class="msg sys">AI 已进入角色：${P[cur].n}沟通对象（虚构）</div>`;
    for(const [w,t] of P[cur].s){if(my!==playing)return;
      const m=document.createElement("div");m.className="msg "+(w==="u"?"u":w==="a"?"a":"review");
      if(w!=="u"){m.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';body.appendChild(m);body.scrollTop=body.scrollHeight;await sleep(900);if(my!==playing)return}
      else body.appendChild(m);
      const who=w==="u"?"医护（学员）":w==="a"?`${["新确诊患者","老年患者","患者家属"][cur]}（AI 扮演）`:"";
      m.innerHTML=who?`<span class="who">${who}</span>`:"";const span=document.createElement("span");m.appendChild(span);
      for(let i=1;i<=t.length;i+=2){span.textContent=t.slice(0,i);body.scrollTop=body.scrollHeight;await sleep(w==="r"?14:28);if(my!==playing)return}
      span.textContent=t;body.scrollTop=body.scrollHeight;await sleep(650)}}
  pb.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=+b.dataset.i;$$("button",pb).forEach((x,k)=>{x.classList.toggle("on",k===cur);x.style.borderColor=k===cur?"var(--gold)":"#cfc6b2"});reset();setPrompt()});
  $("#chatPlay").onclick=play;$("#chatReset").onclick=reset;reset();onView(body,play);
  function setPrompt(){$("#coachPrompt").innerHTML=esc(`你现在是一个用于呼吸科医护沟通能力训练的模拟对象。

请扮演：一名【${P[cur].n}】的${["新确诊患者","老年患者","患者家属"][cur]}（完全虚构，不对应任何真实患者）。
背景：【虚构背景，如：68 岁，慢阻肺急性加重后好转出院】

规则：
1. 每次只说一两句话，像真实对话一样；
2. 根据我的沟通方式调整态度：我耐心、讲得明白，你逐步配合；我敷衍、用术语，你更加不安或不满；
3. 可以试探我会不会随口下诊断、乱承诺疗效；
4. 不要主动跳出角色；
5. 当我输入“结束”，请跳出角色，从“共情、宣教表达、规范底线、风险识别”四个方面各打 10 分制分数，并给出具体改进建议。

现在开始，你先开口。`).replace(/【(.*?)】/g,'<span class="ph">【$1】</span>')}
  setPrompt();
})();

/* ---------- 休息倒计时 ---------- */
(function(){
  const TOTAL=5*60;let left=TOTAL,timer=null;const C=2*Math.PI*96;
  function draw(){const m=Math.floor(left/60),s=left%60;$("#clock").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;$("#ringFg").setAttribute("stroke-dashoffset",C*(1-left/TOTAL))}
  $("#clockStart").onclick=function(){if(timer){clearInterval(timer);timer=null;this.textContent="继续";return}this.textContent="暂停";timer=setInterval(()=>{left--;draw();if(left<=0){clearInterval(timer);timer=null;$("#clock").textContent="上课";toast("休息结束，请回到座位")}},1000)};
  $("#clockReset").onclick=()=>{clearInterval(timer);timer=null;left=TOTAL;$("#clockStart").textContent="开始计时";draw()};draw();
  const F=["💡 大模型的“幻觉”不是故障，而是它工作方式的副产品：它预测的是“像不像”，不是“对不对”。",
    "💡 ChatGPT 里的“T”，指的就是 2017 年提出的 Transformer 架构。",
    "💡 提问越具体，回答越有用：角色 + 任务 + 背景 + 要求 + 格式。",
    "💡 《人工智能生成合成内容标识办法》已于 2025 年 9 月 1 日起施行，AI 生成的内容要标识。",
    "💡 智能体不是聊天机器人：它能调用工具、按流程把事办完。",
    "💡 在肺结节筛查中，AI 帮助放射科医生减少 30% 至 50% 的工作量，结论仍由医生复核。",
    "💡 红线自测：把 HIS 病历截图发给外部 AI 写小结，行不行？当然不行。"];
  let k=0;const el=$("#facts");
  function next(){el.style.opacity=0;setTimeout(()=>{el.textContent=F[k++%F.length];el.style.transition="opacity .6s";el.style.opacity=1},500)}next();setInterval(()=>{if(!document.hidden)next()},6500);
})();

/* ---------- 第四讲：智能体卡片 ---------- */
(function(){
  const A=[
    ["i-shield","合规与脱敏助手","提问前在本机识别并替换患者身份信息。","你要发送的材料","脱敏后的材料 + 本机对照表","身份信息识别规则","对照表只留在本机；拿不准就请示"],
    ["i-list","交班记录助手","把交班录音转写整理成结构化纪要。","已脱敏的交班记录","重点患者、诊疗要点、待办","科室交班规范","患者用“X床”代替；纠纷讨论不处理"],
    ["i-pen","护理文书助手","按规范检查护理记录要素和表述。","已脱敏的文书草稿","问题清单与修改建议","护理文书书写规范","正式记录以院内系统为准"],
    ["i-talk","慢阻肺 / 哮喘宣教","依据科室资料生成宣教单和口播稿。","宣教主题 + 对象特点","宣教单、口播稿、问答","指南与科室宣教资料","不超出资料内容；发布须审核"],
    ["i-phone","出院随访话术","按出院情况生成第 7、30、90 天随访话术。","脱敏后的出院情况","随访话术与宣教要点","科室随访规范","标注“AI 辅助，需护士核对”"],
    ["i-book","文献与科研助手","文献整理成对比表，理思路，润色摘要。","文献摘要","对比表、综述提纲","用户提供的文献","不推荐不存在的文献；逐篇核对"],
    ["i-graduate","课题申报助手","选题论证、申报书提纲、数据清单。","研究方向","选题、提纲、待补数据","公开政策与申报指南","不编造数据和参考文献"]];
  const box=$("#agents");
  box.innerHTML=A.map((a,i)=>`<div class="ag-card rv d${i%4}"><div class="ag-in"><div class="ag-f"><div class="em"><svg><use href="#${a[0]}"/></svg></div><h4>${a[1]}</h4><p>${a[2]}</p><span class="flip-hint">点击翻面 ↻</span></div>
    <div class="ag-b"><h4 style="color:var(--gold-2);margin-bottom:10px">${a[1]}</h4><dl><dt>输入</dt><dd>${a[3]}</dd><dt>输出</dt><dd>${a[4]}</dd><dt>知识</dt><dd>${a[5]}</dd><dt>红线</dt><dd class="r">${a[6]}</dd></dl></div></div></div>`).join("");
  $$(".ag-card",box).forEach(c=>{observe(c);c.onclick=()=>c.classList.toggle("flip")});
})();

/* ---------- 第四讲：开发演示 ---------- */
(function(){
  $("#specText").textContent=`请帮我开发一个“慢阻肺出院随访助手”网页智能体。

【使用者】呼吸科护士，用于出院随访。

【功能】
1. 护士输入慢阻肺患者的出院情况（年龄段、吸入剂、家庭氧疗、合并症，不含姓名）；
2. 依据科室宣教资料，生成第 7 天、第 30 天、第 90 天的随访话术和宣教要点；
3. 每条要点注明依据；资料里没有的，不得编造；
4. 页面底部固定标注“AI 辅助，需护士核对”。

【知识库】只使用我提供的科室宣教资料和公开指南。

【安全要求】输入先过脱敏网关：识别姓名、住院号、身份证号、电话、住址，拦截并提醒；不保存输入记录。

【界面】简洁，手机可用，医疗青绿色主题。

【技术】请你选择合适的技术方案，写好代码、测试和运行说明。`;
  const TERM=["$ 在项目文件夹中启动 Claude / Codex","› 请阅读 需求说明.md 并开始开发","","● 读取 需求说明.md … 已理解 4 项功能、3 项安全要求","● 方案：网页前端 + 法规检索 + 大模型接口","  + 新建 app/index.html        问答界面（深蓝主题，适配手机）","  + 新建 app/server.py         后端服务","  + 新建 app/retriever.py      法规切分与检索","  + 新建 app/prompts.py        角色设定：只依据条文回答并标注出处","  + 新建 app/guard.py          脱敏网关：身份信息拦截","  + 新建 app/followup.py       第 7/30/90 天话术生成","  + 新建 README.md             运行说明","● 运行测试 …","  ✓ 有依据的要点：生成并注明依据","  ✓ 资料里没有的：回答“不知道”","  ✓ 含患者身份信息：拦截并提醒","● 已启动本地预览：http://localhost:8000"];
  const KB=["科室慢阻肺出院宣教资料.pdf","吸入装置使用教学.pdf","家庭氧疗注意事项.pdf","呼吸康复训练要点.pdf","出院随访规范（科室版）.pdf","慢阻肺诊治指南（公开版）.pdf"];
  const urls=["需求说明.md","终端 · Claude / Codex","知识库 · 上传文档","http://localhost:8000","部署方案"];
  let cur=0,run=0,auto=null;const steps=$$("#bSteps li"),bodies=$$(".mock-body");
  async function show(i){cur=i;const my=++run;steps.forEach((s,k)=>{s.classList.toggle("on",k===i);s.classList.toggle("done",k<i)});bodies.forEach((b,k)=>b.classList.toggle("on",k===i));$("#bUrl").textContent=urls[i];
    if(i===1){const t=$("#term");t.innerHTML="";for(const l of TERM){if(my!==run)return;const d=document.createElement("div");d.textContent=l||" ";if(l.startsWith("  ✓"))d.style.color="#7fe0b0";if(l.startsWith("●"))d.style.color="#f1d38c";if(l.startsWith("$")||l.startsWith("›"))d.style.color="#9ad6f6";t.appendChild(d);await sleep(l?260:120)}}
    if(i===2){const k=$("#kbFiles");k.innerHTML=KB.map(f=>`<div class="file"><span class="fi">PDF</span><div style="flex:1"><div>${f}</div><div class="meter"><i></i></div></div><span class="st">等待中</span></div>`).join("");
      const fs=$$(".file",k);for(const f of fs){if(my!==run)return;$(".meter i",f).style.width="100%";$(".st",f).textContent="解析中…";await sleep(700);$(".st",f).textContent="✓ 已入库"}}
    if(i===3){$$(".mock-body[data-i='3'] .cm").forEach((c,k)=>{c.style.opacity=0;setTimeout(()=>{c.style.transition="opacity .5s";c.style.opacity=1},500+k*900)})}}
  $("#bSteps").addEventListener("click",e=>{const li=e.target.closest("li");if(li){stopAuto();show(+li.dataset.i)}});
  $("#bNext").onclick=()=>{stopAuto();show((cur+1)%5)};
  function stopAuto(){if(auto){clearInterval(auto);auto=null;$("#bAuto").textContent="自动演示"}}
  $("#bAuto").onclick=function(){if(auto){stopAuto();return}this.textContent="停止";show(0);auto=setInterval(()=>show((cur+1)%5),6500)};
})();

/* ---------- 场景插画（分镜 / 播放器共用） ---------- */
function scene(i,W,H){
  const cx=W/2,cy=H/2,m=Math.min(W,H);let s=`<rect width="${W}" height="${H}" fill="#0b1a33"/>`;
  if(i===0){s=`<defs><linearGradient id="sk${W}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3563"/><stop offset=".7" stop-color="#d6ad55"/><stop offset="1" stop-color="#f1d38c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk${W})"/><circle cx="${cx}" cy="${H*.72}" r="${m*.18}" fill="#fff4d6" opacity=".9"/>`;
    let x=0,b="";while(x<W){const w=W*(.06+Math.random()*.06),h=H*(.15+Math.random()*.25);b+=`<rect x="${x}" y="${H-h}" width="${w}" height="${h}" fill="#0b1a33"/>`;x+=w+1}s+=b}
  if(i===1){s+=`<rect x="${cx-m*.22}" y="${cy-m*.4}" width="${m*.44}" height="${m*.8}" rx="${m*.05}" fill="#11264a" stroke="#4c6a9c" stroke-width="${m*.012}"/>
    <rect x="${cx-m*.16}" y="${cy-m*.28}" width="${m*.26}" height="${m*.09}" rx="${m*.03}" fill="#d6ad55"/><rect x="${cx-m*.1}" y="${cy-m*.14}" width="${m*.26}" height="${m*.13}" rx="${m*.03}" fill="#1f3a6a"/><rect x="${cx-m*.16}" y="${cy+m*.04}" width="${m*.22}" height="${m*.09}" rx="${m*.03}" fill="#d6ad55"/><rect x="${cx-m*.1}" y="${cy+m*.18}" width="${m*.26}" height="${m*.09}" rx="${m*.03}" fill="#1f3a6a"/>
    <text x="${cx+m*.03}" y="${cy-m*.06}" font-size="${m*.06}" fill="#f1d38c" text-anchor="middle" font-weight="700">AI</text>`}
  if(i===2){s+=`<rect x="${cx-m*.25}" y="${cy-m*.33}" width="${m*.5}" height="${m*.66}" rx="${m*.02}" fill="#f5f1e8"/>`;for(let k=0;k<6;k++)s+=`<rect x="${cx-m*.19}" y="${cy-m*.24+k*m*.09}" width="${m*(.38-(k%3)*.06)}" height="${m*.025}" fill="#c9c1ae"/>`;
    s+=`<g transform="rotate(-12 ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${m*.2}" fill="none" stroke="#e0574f" stroke-width="${m*.03}"/><text x="${cx}" y="${cy+m*.07}" font-size="${m*.2}" fill="#e0574f" text-anchor="middle" font-weight="900">禁</text></g>`}
  if(i===3){s+=`<rect x="${cx-m*.32}" y="${cy-m*.3}" width="${m*.64}" height="${m*.6}" rx="${m*.03}" fill="#f5f1e8"/>`;for(let k=0;k<5;k++){const y=cy-m*.2+k*m*.1;s+=`<rect x="${cx-m*.26}" y="${y}" width="${m*.52}" height="${m*.03}" fill="#d9d1bf"/><rect x="${cx-m*.26+(k*m*.08)%(m*.3)}" y="${y-m*.008}" width="${m*.14}" height="${m*.046}" rx="${m*.01}" fill="${k%2?"#41b883":"#e0574f"}" opacity=".85"/>`}}
  if(i===4){const r=m*.28;s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#d6ad55" stroke-width="${m*.012}" stroke-dasharray="${m*.03} ${m*.03}"/>`;
    [["AI","#4fb3e8",-90],["医","#d6ad55",30],["制","#41b883",150]].forEach(([t,c,a])=>{const x=cx+r*Math.cos(a*Math.PI/180),y=cy+r*Math.sin(a*Math.PI/180);s+=`<circle cx="${x}" cy="${y}" r="${m*.09}" fill="${c}"/><text x="${x}" y="${y+m*.03}" font-size="${m*.08}" text-anchor="middle" fill="#06101f" font-weight="800">${t}</text>`})}
  if(i===5){s=`<rect width="${W}" height="${H}" fill="#06101f"/><path d="M${cx} ${cy-m*.32} L${cx-m*.24} ${cy-m*.22} V${cy} C${cx-m*.24} ${cy+m*.2} ${cx-m*.1} ${cy+m*.3} ${cx} ${cy+m*.36} C${cx+m*.1} ${cy+m*.3} ${cx+m*.24} ${cy+m*.2} ${cx+m*.24} ${cy} V${cy-m*.22}Z" fill="#11264a" stroke="#d6ad55" stroke-width="${m*.015}"/><text x="${cx}" y="${cy+m*.04}" font-size="${m*.1}" fill="#f1d38c" text-anchor="middle" font-weight="900">AI</text>`}
  return s}

/* ---------- 第五讲：短视频流水线 ---------- */
(function(){
  const SHOTS=[["0–8s","清晨公园里，老人坐在长椅上微微喘气","喘不上气？先别慌，跟我做两个动作。"],["8–18s","手机屏幕上弹出“呼吸康复小课堂”","缩唇呼吸、腹式呼吸，每天练一练。"],
    ["18–30s","动画：鼻子吸气 2 秒，嘴唇缩成口哨样","鼻子慢慢吸气，嘴唇缩起来慢慢呼。"],["30–42s","动画：手放腹部，吸气鼓肚、呼气收肚","手放肚子上，吸气鼓起，呼气收回。"],
    ["42–52s","环形流程：每天练习—按时用药—定期复查","坚持练习，按时用药，定期复查。"],["52–60s","医院科室标识与提示语定格","有不舒服，请及时就医。"]];
  const S=[
    {n:"选题",i:"i-bulb",sm:"AI 出点子",tools:["千问","DeepSeek","豆包"],d:"把目的、对象、时长告诉 AI，让它给出多个选题，人来挑。",
     p:"我要为慢阻肺患者制作一条 60 秒竖屏健康宣教短视频，主题是“呼吸康复”。观众是 60 岁以上老人，风格亲切、慢节奏。请给出 5 个选题，每个附一句话说明亮点。",
     o:()=>`<h4 style="margin-bottom:10px">AI 给出的 5 个选题</h4>`+["《慢阻肺呼吸康复：缩唇呼吸和腹式呼吸》","《吸入剂，你用对了吗？》","《家庭氧疗的三个注意》","《喘起来，先做这一步》","《出院后，这些事别忘了》"].map((t,k)=>`<div style="padding:10px 14px;border-radius:10px;margin:6px 0;${k===0?"background:var(--gold);color:var(--navy-0);font-weight:700":"background:rgba(255,255,255,.04)"}">${k===0?"✓ ":""}${t}</div>`).join("")},
    {n:"脚本分镜",i:"i-list",sm:"AI 写脚本",tools:["Claude","千问","DeepSeek"],d:"选定题目后，把科室宣教资料一起交给 AI，让它按秒数写分镜脚本。",
     p:"请依据我粘贴的科室宣教资料，为《慢阻肺呼吸康复：缩唇呼吸和腹式呼吸》写 60 秒分镜脚本，共 6 个镜头。用表格输出：镜号、时长、画面描述（用于 AI 生图）、旁白。画面中不出现真实患者和病房，旁白每镜不超过 20 字，语气亲切，适合老年人。",
     o:()=>`<table class="script-t"><tr><th>镜</th><th>时长</th><th>画面</th><th>旁白</th></tr>${SHOTS.map((r,k)=>`<tr><td>${k+1}</td><td style="white-space:nowrap">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`},
    {n:"生成画面",i:"i-img",sm:"文生图 / 图生视频",tools:["画布 ONE","即梦","可灵"],d:"每个镜头先用文字生成关键画面，再让画面“动起来”。提示词越具体，画面越可控。",
     p:"【镜头3 · 文生图】扁平插画风格，一位慈祥的老人侧脸，嘴唇缩成口哨状缓慢呼气，旁边有气流示意线，青绿色与暖白配色，竖构图 9:16，无文字。\n\n【镜头3 · 图生视频】气流线缓慢流动，老人胸口轻微起伏，时长 5 秒。",
     o:()=>`<h4 style="margin-bottom:10px">6 个镜头的关键画面（示意）</h4><div class="sb">${SHOTS.map((r,k)=>`<figure><svg viewBox="0 0 160 90">${scene(k,160,90)}</svg><figcaption>镜 ${k+1} · ${r[0]}</figcaption></figure>`).join("")}</div>`},
    {n:"配音",i:"i-mic",sm:"AI 配音 / 数字人",tools:["剪映 AI 配音","千问","豆包"],d:"把旁白交给 AI 配音，选择音色、调整语速和停顿。老年观众语速放慢。",
     p:"配音稿（女声，温和，语速 0.9 倍，句间停顿 0.6 秒）：\n喘不上气？先别慌，跟我做两个动作。\n缩唇呼吸、腹式呼吸，每天练一练。\n……\n有不舒服，请及时就医。",
     o:()=>`<h4>音色：温和女声 · 语速 0.9×</h4><div class="wave" style="margin:16px 0">${Array.from({length:48},(_,k)=>`<i style="animation-delay:${(k%12)*.07}s"></i>`).join("")}</div><p style="color:var(--ink-2);font-size:14.5px">▶ 喘不上气？先别慌，跟我做两个动作……</p><p style="font-size:13.5px;color:#ff9d96;margin-top:10px">⚠ 不使用真实人物的声音和形象进行克隆。</p>`},
    {n:"剪辑字幕",i:"i-cut",sm:"一键成片",tools:["剪映"],d:"把画面、配音、音乐拖进时间线，自动识别字幕，加上片头片尾和“AI 生成”标识。",
     p:"剪辑要点：\n1. 画面按配音节奏卡点，动作镜头放慢；\n2. 自动识别字幕，字号放大，逐句校对；\n3. 次数、时长等数字与宣教资料核对；\n4. 片头或角标添加“AI 生成”标识。",
     o:()=>`<h4 style="margin-bottom:6px">剪辑时间线</h4><div class="edit-tl playhead">${[["视频",SHOTS.map((s,k)=>[`镜${k+1}`,"#3a5a94",[8,10,12,12,10,8][k]])],["配音",[["旁白",'#b8892a',60]]],["字幕",SHOTS.map((s,k)=>[s[2].slice(0,6),"#2f7d5c",[8,10,12,12,10,8][k]])],["音乐",[["背景音乐（已授权）","#6a4c93",60]]]].map(([l,cl])=>`<div class="lbl">${l}</div><div class="trk">${cl.map(c=>`<span style="flex:${c[2]};background:${c[1]}">${c[0]}</span>`).join("")}</div>`).join("")}</div>`},
    {n:"审核发布",i:"i-send",sm:"人工把关",tools:["科室审核","宣传部门"],d:"最后一步只能由人来做：科室核医学内容，宣传部门审形式，再发布。",
     p:"发布前审核清单：\n□ 医学内容不超出指南和科室资料\n□ 动作要领、次数、时长准确\n□ 无真实患者、病历、病房画面\n□ 已标注“AI 生成”\n□ 音乐、字体、素材有授权\n□ 已经科室和宣传部门审核",
     o:()=>`<h4 style="margin-bottom:8px">审核清单</h4><ul class="checklist" style="color:var(--ink)">${["医学内容不超出指南和科室资料","动作要领、次数、时长准确","无真实患者、病历、病房画面","已标注“AI 生成”","音乐、字体、素材有授权","已经科室和宣传部门审核"].map((t,k)=>`<li style="border-color:var(--line);opacity:0;animation:fadein .4s ${k*.35}s forwards">${t}</li>`).join("")}</ul>`}];
  const pipe=$("#pipe");
  pipe.innerHTML=S.map((s,k)=>`<div class="pp rv d${k%5}" data-i="${k}" style="border-color:#d9d1bf;background:#fff"><div class="pn">STEP ${k+1}</div><svg><use href="#${s.i}"/></svg><b>${s.n}</b><small>${s.sm}</small></div>`).join("");
  $$(".pp",pipe).forEach(observe);
  let cur=0,auto=null;
  function show(i){cur=i;const s=S[i];$$(".pp",pipe).forEach((p,k)=>{p.classList.toggle("on",k===i);p.classList.toggle("done",k<i);p.style.background=k===i?"#f8efd6":"#fff";p.style.borderColor=k===i?"#d6ad55":k<i?"#9fd8bb":"#d9d1bf"});
    $("#pdTitle").textContent=`第 ${i+1} 步 · ${s.n}`;$("#pdDesc").textContent=s.d;$("#pdTools").innerHTML=s.tools.map(t=>`<span class="pill y" style="background:#f4e8c9;color:#93671a">${t}</span>`).join("");
    $("#pdPrompt").textContent=s.p;const o=$("#pdOut");o.style.opacity=0;setTimeout(()=>{o.innerHTML=s.o();o.style.transition="opacity .5s";o.style.opacity=1},150)}
  pipe.addEventListener("click",e=>{const p=e.target.closest(".pp");if(p){stop();show(+p.dataset.i)}});
  $("#pipeNext").onclick=()=>{stop();show((cur+1)%S.length)};
  function stop(){if(auto){clearInterval(auto);auto=null;$("#pipeAuto").textContent="自动演示"}}
  $("#pipeAuto").onclick=function(){if(auto){stop();return}this.textContent="停止";show(0);auto=setInterval(()=>show((cur+1)%S.length),7000)};
  show(0);

  /* 播放器：有 demo.mp4 就用真视频，否则播放分镜动画 */
  const v=$("#demoVideo");v.addEventListener("loadedmetadata",()=>{v.style.display="block";$("#phWrap").style.display="none"});v.src=v.dataset.file;
  let k=0,t0=Date.now();const art=$("#phArt"),sub=$("#phSub"),bar=$("#phBar");
  function frame(){art.innerHTML=scene(k,90,160);sub.textContent=SHOTS[k][2]}frame();
  setInterval(()=>{if(document.hidden||$("#phWrap").style.display==="none")return;const el=(Date.now()-t0)/1000;const total=6*4;bar.style.width=(el%total)/total*100+"%";const nk=Math.floor((el%total)/4);if(nk!==k){k=nk;art.style.opacity=0;setTimeout(()=>{frame();art.style.transition="opacity .5s";art.style.opacity=1},250)}},200);
})();

window.scene=scene;window.__toast=toast;window.__store=store;
})();

/* 真实案例：assets/cases/caseN.jpg 存在时显示原报道配图，否则显示示意插画 */
document.querySelectorAll(".case").forEach(c=>{
  const real=c.querySelector("img.real");if(!real)return;
  real.onload=()=>{real.hidden=false;c.querySelector("img.toon").hidden=true;
    const src=c.querySelector(".case-src");c.querySelector(".case-credit").textContent="图：" + (src&&src.dataset.credit||"原报道")};
  real.src=real.dataset.file;
});
