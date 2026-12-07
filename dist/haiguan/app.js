/* NexAI 海关版 · 交互脚本 */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("nexai-h-"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("nexai-h-"+k,JSON.stringify(v))}catch(e){}}};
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
  {t:"08:00",n:"早班交接",i:"i-sun",can:"整理交接要点的格式模板；把自己的口头备忘（不含业务数据）转成条理清楚的清单。",cant:"布控指令、查验安排、在办案件情况，一律不输入 AI。"},
  {t:"09:00",n:"单证审核",i:"i-eye",can:"课后用 AI 学习归类规则、审单要点，生成自查清单；单位内网部署的审单智能体按规定使用。",cant:"报关单、企业名称、提运单号、风险参数，绝不发给外网 AI。"},
  {t:"10:30",n:"现场查验 / 旅检",i:"i-walk",can:"课后用 AI 复习查验规范、禁限物品知识，练习旅客沟通话术。",cant:"查验现场不拍照、不上传；旅客证件和行李信息绝不外传。"},
  {t:"14:00",n:"公文写作",i:"i-pen",can:"工作总结、调研报告、会议纪要（非涉密）的提纲、润色、格式检查。",cant:"执法文书中的事实认定和处罚定性不交给 AI；涉密文件不上传、不拍照。"},
  {t:"15:30",n:"政策宣讲",i:"i-graduate",can:"根据公开公告写宣讲稿、做“一图读懂”、编常见问答。",cant:"不超出公告原文口径；以单位名义发布须经审核。"},
  {t:"17:00",n:"学习培训",i:"i-book",can:"法规学习、业务考试刷题、错题整理；让 AI 当你的私人教练。",cant:"AI 给的法条、税号要对照官方文本核实，不能直接当答案背。"},
  {t:"20:00",n:"夜间值班",i:"i-moon",can:"下班后用 AI 学习应急处置知识、外语口语练习。",cant:"值班期间严守岗位纪律；监控画面、值班信息不外传。"}
];
(function(){
  const box=$("#day");box.innerHTML=DAY.map((d,i)=>`<div class="dn rv d${i%5}" data-i="${i}"><div class="dot"><svg><use href="#${d.i}"/></svg></div><div><div class="tm">${d.t}</div><div class="nm">${d.n}</div></div></div>`).join("");
  $$(".dn",box).forEach(observe);
  function pick(i){$$(".dn",box).forEach((n,k)=>n.classList.toggle("on",k===i));const d=DAY[i];$("#ddT1").textContent=d.n;$("#ddCan").textContent=d.can;$("#ddCant").textContent=d.cant}
  box.addEventListener("click",e=>{const n=e.target.closest(".dn");if(n)pick(+n.dataset.i)});pick(1);
})();

/* ---------- 投票 ---------- */
(function(){
  const opts=["写总结、调研等材料","整理会议和学习笔记","法规学习与业务考试","企业和旅客咨询答复","政策宣讲材料制作","宣传短视频制作"];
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
  const lines=["主讲人：同志们好，今天我们一起聊聊“与AI共事”。","主讲人：首先请记住一句话，AI 是助手，不是关员。","主讲人：我们先讲纪律，再讲用法……"];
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
  const steps=["读取「公开政策文件」文件夹，发现 23 个文件","识别每个文件的发布时间和主题","新建 6 个主题文件夹并归类文件","生成《公开政策学习目录.docx》","完成。共整理 23 个文件，用时 1 分 12 秒（演示数据）"];
  const ol=$("#wbSteps");
  async function run(){while(true){ol.innerHTML="";for(let i=0;i<steps.length;i++){const li=document.createElement("li");li.style.cssText="display:flex;gap:10px;align-items:flex-start;padding:4px 0;animation:fadein .4s";
    li.innerHTML=`<span style="flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #4fb3e8;border-top-color:transparent;animation:spin 1s linear infinite;margin-top:4px"></span><span>${steps[i]}</span>`;ol.appendChild(li);await sleep(1100);
    li.firstChild.style.cssText="flex:none;width:20px;height:20px;border-radius:50%;background:#41b883;color:#06101f;display:grid;place-items:center;font-size:12px;font-weight:900;margin-top:4px";li.firstChild.textContent="✓";
    if(i===steps.length-1)li.style.color="#7fe0b0"}await sleep(4000)}}
  onView(ol,run);
})();

/* ---------- 第一讲：猜下一个词 ---------- */
(function(){
  const BASE="海关关员必须";
  const T={"BASE":[["依法",.61],["严格",.18],["忠于",.1],["认真",.07],["坚持",.04]],
    "依法":[["履行",.55],["行政",.17],["监管",.14],["征税",.1],["办事",.04]],
    "严格":[["依法",.58],["执法",.2],["把关",.12],["遵守",.07],["落实",.03]],
    "忠于":[["职守",.6],["法律",.25],["人民",.15]],
    "认真":[["履行",.6],["学习",.25],["负责",.15]],
    "坚持":[["依法",.5],["原则",.3],["学习",.2]],
    "遵守":[["纪律",.5],["法律",.3],["规定",.2]],
    "执法":[["为民",.6],["公正",.4]],
    "把关":[["服务",.55],["严格",.45]],
    "落实":[["制度",.6],["责任",.4]],
    "履行":[["职责",.81],["义务",.11],["职务",.05],["程序",.03]],
    "监管":[["进出境",.7],["货物",.3]],"进出境":[["货物",.6],["物品",.4]],
    "行政":[["执法",1]],"服务":[["发展",1]],"学习":[["法律",.6],["业务",.4]]};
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
  const F=[{k:1,n:"角色",o:["资深海关业务科长","海关法规授课老师","海关政策宣讲员","海关新闻宣传干事"]},
    {k:2,n:"任务",o:["写一份季度个人工作总结","梳理一份政策宣讲提纲","出 10 道海关法规练习题","写一条通关小贴士短视频脚本"]},
    {k:3,n:"背景",o:["我是入职三年的海关关员，岗位是综合业务","听众是本地中小外贸企业（不涉及具体企业）","我在准备单位组织的业务知识考试","面向出入境旅客，宣传如实申报"]},
    {k:4,n:"要求",o:["语言朴实，少用套话","不超过 800 字","每题注明法规出处","通俗易懂，适合手机观看"]},
    {k:5,n:"格式",o:["分“成绩—不足—打算”三部分","用表格呈现","选择题，附答案和解析","分镜头脚本：镜号/画面/台词"]}];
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
    $("#dsSafeText").style.opacity=1;doneOnce=true;toast("脱敏完成：去企业名、去单号、去联系人、删执法信息")};
})();

/* ---------- 第二讲：情景判断 ---------- */
(function(){
  const Q=[
    {q:"业务培训讲座（非涉密）结束后，用千问把自己的听课录音整理成学习笔记。",a:true,e:"可以。公开的、非涉密的培训内容可以整理。但涉密会议、查验现场、监管区域内一律不录音、不上传。"},
    {q:"审单时拿不准归类，把整张报关单截图发给外网 AI，让它判断商品编码。",a:false,e:"不可以。报关单含企业名称、单号和商业数据，严禁上传外网 AI。可以把问题脱敏成“某类商品如何归类”，再对照税则和归类决定核实。"},
    {q:"根据海关总署公开公告，用 AI 写一份面向企业的政策宣讲稿，经审核后使用。",a:true,e:"可以。依据公开公告、不超出原文口径、不涉及具体企业，经审核后使用，就是合规用法。"},
    {q:"下班后把本周的布控规则发给 AI，让它帮忙“优化一下”。",a:false,e:"不可以。布控规则和风险参数属于执法敏感信息，任何时间、任何地点都不能外传。"},
    {q:"AI 给出了一条《海关法》条文，直接原样写进行政处罚决定书。",a:false,e:"不可以。AI 可能编造法条（还记得“第一百二十条”吗？）。必须对照官方文本核实，由本人负责。"},
    {q:"旅检现场，用手机 AI 拍照识别旅客行李里的可疑物品。",a:false,e:"不可以。旅客行李和现场画面不能发给外网 AI。发现可疑物品，按查验规程处置，必要时使用单位配备的专用设备。"}];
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
    {n:"法规学习",pain:"新出的公告、条例一大堆，读完记不住重点，考试又要用。",
     code:"你是一名海关法规授课老师。下面是我粘贴的【公开法规 / 海关总署公告】原文。\n\n请帮我：\n1. 用 5 句话概括核心内容；\n2. 列出“适用对象、办理条件、办理时限、法律责任”四个要点，每点注明对应条款；\n3. 出 5 道选择题，附答案和条款依据；\n4. 原文里没有的内容不要补充，看不清的地方标【待核实】。\n\n原文：\n【粘贴公开发布的原文】",
     chk:["只粘贴官方网站公开发布的原文","条款号逐一对照原文核实","以最新有效版本为准，注意新旧条文替换"]},
    {n:"公文校对",pain:"材料写完自己看不出错，报上去才发现格式不对、数字前后不一。",
     code:"请对下面这份【工作总结 / 调研报告 / 通知】做校对，只提修改建议，不要改写全文。\n\n检查项：\n1. 错别字、病句、标点；\n2. 前后数字、日期、名称是否一致；\n3. 层次序号是否规范（一、（一）1.（1））；\n4. 是否有空话套话，给出更具体的改法。\n\n用表格输出：原文 | 问题 | 建议改法。\n\n正文（非涉密，已删除企业名和单号）：\n【粘贴正文】",
     chk:["仅限非涉密材料，企业名、单号先删除","AI 的修改建议逐条判断，不全盘照收","格式以 GB/T 9704 和单位规定为准"],warn:"涉密文件、内部通报、执法文书一律不得输入"},
    {n:"调研写作",pain:"领导让写一篇关于口岸营商环境的调研报告，不知道从哪里搭框架。",
     code:"你是一名海关调研写作助手。我要写一篇关于【主题，如：本地跨境电商通关便利化】的调研报告，约【3000】字。\n\n我掌握的公开情况：\n【……（只写公开数据和自己的观察，不写具体企业名称）】\n\n请输出：\n1. 报告框架（现状—问题—原因—对策）；\n2. 每部分需要补充的数据清单，并说明可以去哪些公开渠道查；\n3. 3 个可能的对策方向，每个说明依据。\n\n不要编造数据，需要数据的地方写【待补充：……】。",
     chk:["数据只用公开统计和自己核实过的材料","AI 提的对策要结合本关区实际判断","引用政策注明文号和发布日期"]},
    {n:"政策问答",pain:"企业来电问同一个政策，每个人答得不一样，口径对不齐。",
     code:"你是一名海关政策宣讲员。请依据下面这份【公开公告】原文，整理一份常见问答（FAQ）。\n\n要求：\n1. 站在企业和旅客的角度提 8 个最可能问的问题；\n2. 每个回答不超过 80 字，口语化，注明对应条款；\n3. 原文没有规定的，回答“请以海关最新公告为准，或咨询 12360 热线”，不要推测。\n\n原文：\n【粘贴公告原文】",
     chk:["答复口径与单位统一口径核对","不对个案作出承诺","发布前经业务部门和宣传部门审核"]},
    {n:"会议纪要",pain:"开完会记了一堆零散笔记，整理成纪要要花一个小时。",
     code:"请把下面的会议记录整理成规范的会议纪要。\n\n会议名称：【……】\n参会范围：【……（不写具体人名也可以）】\n原始记录：\n【粘贴录音转写或笔记，必须是非涉密会议】\n\n要求：\n1. 分为“会议主要内容”“议定事项”“工作要求”三部分；\n2. 议定事项写清楚：做什么、谁牵头、什么时间完成；\n3. 只依据原始记录整理，不要补充记录里没有的内容。",
     chk:["仅限非涉密会议","议定事项逐条与原始记录核对","印发前按程序报领导审核"],warn:"涉密会议、布控研判会议的内容一律不得输入"}];
  const tabs=$("#tplTabs");tabs.innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${i?"":"on"}">${t.n}</button>`).join("");
  function pick(i){const t=T[i];$$("button",tabs).forEach((b,k)=>b.classList.toggle("on",k===i));$("#tplTitle").textContent=t.n;$("#tplPain").innerHTML="😣 痛点："+t.pain;
    $("#tplCode").innerHTML=esc(t.code).replace(/【(.*?)】/g,'<span class="ph">【$1】</span>');
    $("#tplCheck").innerHTML=t.chk.map(c=>`<li>${c}</li>`).join("")+(t.warn?`<li class="warn">${t.warn}</li>`:"")}
  tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)pick(+b.dataset.i)});pick(0);
})();

/* ---------- 第三讲：谈话陪练 ---------- */
(function(){
  const P=[
    {n:"急躁型",d:"货物被查、着急通关、语气冲",c:"#e0574f",s:[
      ["a","你们海关怎么回事？我这批货压了两天了，客户天天催！"],["u","您先别着急，我理解货物耽误了您会有损失。方便说一下是哪个环节卡住了吗？"],["a","说是要查验，查什么查？我们一直是守法企业！"],
      ["u","查验是根据规定随机或按风险布设的，不代表对贵公司有什么判断。我可以告诉您查验的一般流程和需要配合准备的材料。"],["a","……那大概要多久？"],
      ["u","具体时间要看现场情况，我不能给您打包票。您可以通过“单一窗口”查看进度，有疑问也可以拨打 12360 热线。"],
      ["r","AI 点评（模拟）\n✓ 先接住情绪，再讲流程\n✓ 解释了查验的性质，没有透露任何布控信息\n✓ 没有对个案时限作出承诺\n→ 建议：主动告知可查询的公开渠道，语气保持平稳\n共情 8 ｜ 政策表达 8 ｜ 规则底线 9 ｜ 风险识别 8"]]},
    {n:"不熟流程型",d:"第一次出国的旅客，不知道要申报什么",c:"#4fb3e8",s:[
      ["a","您好，我第一次出国回来，给家里人带了些东西，这个要不要申报啊？"],["u","您好，欢迎回国。方便说一下大概带了哪些东西吗？"],["a","两瓶酒、几盒保健品，还有一台相机。"],
      ["u","酒类有限量规定，超过限量的部分需要申报；自用合理数量内的物品一般可以走无申报通道。具体限量以海关公告为准，我拿给您看一下。"],["a","哦，原来有这个规定，我还以为都不用管。"],
      ["u","不清楚的时候走申报通道问一问，是最稳妥的。如实申报，也是在保护您自己。"],
      ["r","AI 点评（模拟）\n✓ 先了解情况，再给建议\n✓ 引用公告而不是凭印象报数字\n✓ 把“如实申报”讲成对旅客自己的保护\n→ 建议：随身备好公开的限量宣传页，避免口头报错数字\n共情 9 ｜ 政策表达 9 ｜ 规则底线 8 ｜ 风险识别 7"]]},
    {n:"说情试探型",d:"拉关系、打探消息、试探底线",c:"#d6ad55",s:[
      ["a","小伙子你刚来吧？我跟你们科里好几个人都熟。"],["u","您好，请问办理什么业务？"],["a","也没啥，就是想打听一下，我们那批货是不是被重点盯上了？透个底，回头请你吃饭。"],
      ["u","查验和风险信息我不能透露，这是纪律。办理进度可以通过公开渠道查询。"],["a","哎呀，这点小事，别人都……"],
      ["u","规定对每个人都一样，我也不例外。如果您对处理结果有异议，可以按规定提出申请或复议。"],
      ["r","AI 点评（模拟）\n✓ 识别出“攀关系 → 打探信息 → 许好处”的试探套路\n✓ 拒绝明确、态度平和，并给出合规渠道\n→ 提醒：此类情况须按规定向科室领导报告并记录\n共情 7 ｜ 政策表达 7 ｜ 规则底线 10 ｜ 风险识别 9"]]}];
  const pb=$("#persona");let cur=0,playing=0;
  pb.innerHTML=P.map((p,i)=>`<button data-i="${i}" class="${i?"":"on"}" style="color:var(--paper-ink);border-color:${i?"#cfc6b2":"var(--gold)"}"><span class="av" style="background:${p.c}22;color:${p.c}"><svg width="26" height="26"><use href="#i-talk"/></svg></span><span><b>${p.n} · ${["企业报关员","入境旅客","来访人员"][i]}</b><small style="color:var(--paper-ink-2)">${p.d}</small></span></button>`).join("");
  const body=$("#chatBody");
  function reset(){playing++;body.innerHTML=`<div class="msg sys">虚构演示 · ${P[cur].n}咨询对象 · 点击“播放对练”</div>`;$("#chatTitle").textContent=`咨询陪练 · ${P[cur].n}`}
  async function play(){const my=++playing;body.innerHTML=`<div class="msg sys">AI 已进入角色：${P[cur].n}咨询对象（虚构）</div>`;
    for(const [w,t] of P[cur].s){if(my!==playing)return;
      const m=document.createElement("div");m.className="msg "+(w==="u"?"u":w==="a"?"a":"review");
      if(w!=="u"){m.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';body.appendChild(m);body.scrollTop=body.scrollHeight;await sleep(900);if(my!==playing)return}
      else body.appendChild(m);
      const who=w==="u"?"关员（学员）":w==="a"?`${["企业报关员","入境旅客","来访人员"][cur]}（AI 扮演）`:"";
      m.innerHTML=who?`<span class="who">${who}</span>`:"";const span=document.createElement("span");m.appendChild(span);
      for(let i=1;i<=t.length;i+=2){span.textContent=t.slice(0,i);body.scrollTop=body.scrollHeight;await sleep(w==="r"?14:28);if(my!==playing)return}
      span.textContent=t;body.scrollTop=body.scrollHeight;await sleep(650)}}
  pb.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=+b.dataset.i;$$("button",pb).forEach((x,k)=>{x.classList.toggle("on",k===cur);x.style.borderColor=k===cur?"var(--gold)":"#cfc6b2"});reset();setPrompt()});
  $("#chatPlay").onclick=play;$("#chatReset").onclick=reset;reset();onView(body,play);
  function setPrompt(){$("#coachPrompt").innerHTML=esc(`你现在是一个用于海关关员窗口咨询能力训练的模拟咨询对象。

请扮演：一名【${P[cur].n}】的${["企业报关员","入境旅客","来访人员"][cur]}（完全虚构，不对应任何真实企业或个人）。
背景：【虚构背景，如：一批出口货物被安排查验，客户催得很急】

规则：
1. 每次只说一两句话，像真实对话一样；
2. 根据我的沟通方式调整态度：我耐心、讲清政策，你逐步配合；我推诿、打官腔，你更加不满；
3. 可以试探我会不会泄露查验或布控信息、会不会对个案乱承诺；
4. 不要主动跳出角色；
5. 当我输入“结束”，请跳出角色，从“共情、政策表达、规则底线、风险识别”四个方面各打 10 分制分数，并给出具体改进建议。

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
    "💡 宁波海关“甬智”审单智能体掌握 800 余项管制政策知识，结论仍由专家处置。",
    "💡 红线自测：把报关单截图发给外网 AI 问“这个编码对不对”，行不行？当然不行。"];
  let k=0;const el=$("#facts");
  function next(){el.style.opacity=0;setTimeout(()=>{el.textContent=F[k++%F.length];el.style.transition="opacity .6s";el.style.opacity=1},500)}next();setInterval(()=>{if(!document.hidden)next()},6500);
})();

/* ---------- 第四讲：智能体卡片 ---------- */
(function(){
  const A=[
    ["i-shield","合规拦截网关","每次提问前先过红黄绿三色检查，红色直接拦截。","你要发送的问题","放行 / 提醒脱敏 / 拦截，并说明原因","执法敏感词表、个人与企业信息规则","不替你判断能不能问；拿不准就请示"],
    ["i-scale","法规学习助手","依据公开法规作答，每个回答注明出处。","自然语言提问","回答 + 法规名称与条款号","海关法、进出口商品检验法等公开法规","不回答内部工作安排；查不到依据就说不知道"],
    ["i-pen","公文校对助手","查错别字、数字前后一致、层次序号和格式。","非涉密正文（已脱敏）","问题清单：原文 | 问题 | 建议","GB/T 9704 公文格式、公开范文","不处理涉密文件和执法文书；签发前人工审核"],
    ["i-talk","政策宣讲助手","把公开公告改写成宣讲稿、常见问答和一图读懂文案。","公告原文 + 宣讲对象","宣讲稿、FAQ、图文脚本","海关总署公开公告与解读","不超出原文口径；发布须经审核"],
    ["i-list","调研写作助手","搭调研报告框架，列出需补充的数据和公开来源。","调研主题 + 公开情况","报告框架、数据清单、对策方向","公开统计数据与政策文件","不编造数据；不写具体企业名称"],
    ["i-team","咨询陪练员","模拟企业、旅客、说情者三类对象，对练后打分。","选定对象类型 + 你的话","角色回应 + 四维度评分与建议","公开政策与沟通技巧资料","角色完全虚构；不输入真实企业和旅客信息"],
    ["i-book","业务学习教练","按章节出题、批改，自动整理错题本。","学习范围或章节","练习题、解析、错题本","公开法规与培训教材","以官方文本为准；不涉及考试泄题"]];
  const box=$("#agents");
  box.innerHTML=A.map((a,i)=>`<div class="ag-card rv d${i%4}"><div class="ag-in"><div class="ag-f"><div class="em"><svg><use href="#${a[0]}"/></svg></div><h4>${a[1]}</h4><p>${a[2]}</p><span class="flip-hint">点击翻面 ↻</span></div>
    <div class="ag-b"><h4 style="color:var(--gold-2);margin-bottom:10px">${a[1]}</h4><dl><dt>输入</dt><dd>${a[3]}</dd><dt>输出</dt><dd>${a[4]}</dd><dt>知识</dt><dd>${a[5]}</dd><dt>红线</dt><dd class="r">${a[6]}</dd></dl></div></div></div>`).join("");
  $$(".ag-card",box).forEach(c=>{observe(c);c.onclick=()=>c.classList.toggle("flip")});
})();

/* ---------- 第四讲：开发演示 ---------- */
(function(){
  $("#specText").textContent=`请帮我开发一个“海关法规问答助手”网页应用。

【使用者】海关关员，用于学习法规、准备业务考试、统一政策答复口径。

【功能】
1. 用户提问后，先从知识库检索相关法条，再依据条文回答；
2. 每个回答必须注明出处（法规名称 + 条款号）；
3. 知识库里找不到依据时，明确回答“不知道”，不得编造；
4. 提供“随机出题”按钮，根据法规生成选择题并给出解析。

【知识库】只使用我提供的公开法规文本（PDF）。

【安全要求】提问先过合规网关：命中布控、风险参数、查验指令等敏感词直接拦截；疑似企业名、报关单号、证件号提醒脱敏；不保存提问记录。

【界面】简洁，手机可用，海关蓝主题。

【技术】请你选择合适的技术方案，写好代码、测试和运行说明。`;
  const TERM=["$ 在项目文件夹中启动 Claude / Codex","› 请阅读 需求说明.md 并开始开发","","● 读取 需求说明.md … 已理解 4 项功能、3 项安全要求","● 方案：网页前端 + 法规检索 + 大模型接口","  + 新建 app/index.html        问答界面（深蓝主题，适配手机）","  + 新建 app/server.py         后端服务","  + 新建 app/retriever.py      法规切分与检索","  + 新建 app/prompts.py        角色设定：只依据条文回答并标注出处","  + 新建 app/guard.py          合规网关：红黄绿三色检查","  + 新建 app/quiz.py           随机出题与解析","  + 新建 README.md             运行说明","● 运行测试 …","  ✓ 有依据的问题：回答并给出处","  ✓ 无依据的问题：回答“不知道”","  ✓ 命中布控类敏感词：拦截并提醒","● 已启动本地预览：http://localhost:8000"];
  const KB=["中华人民共和国海关法.pdf","中华人民共和国进出口商品检验法.pdf","中华人民共和国国境卫生检疫法.pdf","中华人民共和国进出境动植物检疫法.pdf","中华人民共和国进出口关税条例.pdf","中华人民共和国海关行政处罚实施条例.pdf"];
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
    [["AI","#4fb3e8",-90],["关","#d6ad55",30],["制","#41b883",150]].forEach(([t,c,a])=>{const x=cx+r*Math.cos(a*Math.PI/180),y=cy+r*Math.sin(a*Math.PI/180);s+=`<circle cx="${x}" cy="${y}" r="${m*.09}" fill="${c}"/><text x="${x}" y="${y+m*.03}" font-size="${m*.08}" text-anchor="middle" fill="#06101f" font-weight="800">${t}</text>`})}
  if(i===5){s=`<rect width="${W}" height="${H}" fill="#06101f"/><path d="M${cx} ${cy-m*.32} L${cx-m*.24} ${cy-m*.22} V${cy} C${cx-m*.24} ${cy+m*.2} ${cx-m*.1} ${cy+m*.3} ${cx} ${cy+m*.36} C${cx+m*.1} ${cy+m*.3} ${cx+m*.24} ${cy+m*.2} ${cx+m*.24} ${cy} V${cy-m*.22}Z" fill="#11264a" stroke="#d6ad55" stroke-width="${m*.015}"/><text x="${cx}" y="${cy+m*.04}" font-size="${m*.1}" fill="#f1d38c" text-anchor="middle" font-weight="900">AI</text>`}
  return s}

/* ---------- 第五讲：短视频流水线 ---------- */
(function(){
  const SHOTS=[["0–8s","机场入境大厅，旅客推着行李走向通道","刚下飞机，行李里的东西要不要申报？"],["8–18s","手机屏幕上弹出“通关小贴士”对话气泡","三十秒，带你看懂入境申报。"],
    ["18–30s","物品清单上，几项被盖上红色“禁”字印章","禁止进境的物品，再少也不能带。"],["30–42s","清单上的物品被逐一分到“申报”“免申报”两栏","超出自用合理数量，或者拿不准，就走申报通道。"],
    ["42–52s","环形流程：如实申报—海关审核—快速通关","如实申报，通关更快，也是保护自己。"],["52–60s","盾牌标识与标语定格","更多规定，请以海关公告为准，或拨打 12360。"]];
  const S=[
    {n:"选题",i:"i-bulb",sm:"AI 出点子",tools:["千问","DeepSeek","豆包"],d:"把目的、对象、时长告诉 AI，让它给出多个选题，人来挑。",
     p:"我要为入境旅客制作一条 60 秒竖屏政策宣讲短视频，主题是“如实申报”。观众是普通旅客，风格亲切、清楚。请给出 5 个选题，每个附一句话说明亮点。",
     o:()=>`<h4 style="margin-bottom:10px">AI 给出的 5 个选题</h4>`+["《入境旅客通关小贴士：这些物品要申报》","《行李里的“禁”与“限”》","《三十秒看懂红绿通道》","《拿不准？走申报通道问一问》","《如实申报，通关更快》"].map((t,k)=>`<div style="padding:10px 14px;border-radius:10px;margin:6px 0;${k===0?"background:var(--gold);color:var(--navy-0);font-weight:700":"background:rgba(255,255,255,.04)"}">${k===0?"✓ ":""}${t}</div>`).join("")},
    {n:"脚本分镜",i:"i-list",sm:"AI 写脚本",tools:["千问","DeepSeek"],d:"选定题目后，把公开公告原文一起交给 AI，让它按秒数写分镜脚本。",
     p:"请依据我粘贴的海关公开公告，为《入境旅客通关小贴士：这些物品要申报》写 60 秒分镜脚本，共 6 个镜头。用表格输出：镜号、时长、画面描述、旁白。画面中不出现真实旅客、证件和查验现场，旁白每镜不超过 25 字，具体限量数字一律以公告原文为准。",
     o:()=>`<table class="script-t"><tr><th>镜</th><th>时长</th><th>画面</th><th>旁白</th></tr>${SHOTS.map((r,k)=>`<tr><td>${k+1}</td><td style="white-space:nowrap">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`},
    {n:"生成画面",i:"i-img",sm:"文生图 / 图生视频",tools:["即梦","可灵","通义万相"],d:"每个镜头先用文字生成关键画面，再让画面“动起来”。提示词越具体，画面越可控。",
     p:"【镜头1 · 文生图】明亮的现代机场入境大厅，远处有指示牌和通道，旅客背影推着行李车，扁平插画风格，海关蓝与金色配色，竖构图 9:16，人物无清晰面部，无文字。\n\n【镜头1 · 图生视频】镜头缓慢向前推进，旅客走向通道，时长 5 秒。",
     o:()=>`<h4 style="margin-bottom:10px">6 个镜头的关键画面（示意）</h4><div class="sb">${SHOTS.map((r,k)=>`<figure><svg viewBox="0 0 160 90">${scene(k,160,90)}</svg><figcaption>镜 ${k+1} · ${r[0]}</figcaption></figure>`).join("")}</div>`},
    {n:"配音",i:"i-mic",sm:"AI 配音 / 数字人",tools:["剪映 AI 配音","千问","豆包"],d:"把旁白交给 AI 配音，选择音色、调整语速和停顿。需要出镜讲解时，可用授权的数字人形象。",
     p:"配音稿（女声，亲切，语速 1.0 倍，句间停顿 0.4 秒）：\n刚下飞机，行李里的东西要不要申报？\n三十秒，带你看懂入境申报。\n……\n更多规定，请以海关公告为准，或拨打 12360。",
     o:()=>`<h4>音色：亲切女声 · 语速 1.0×</h4><div class="wave" style="margin:16px 0">${Array.from({length:48},(_,k)=>`<i style="animation-delay:${(k%12)*.07}s"></i>`).join("")}</div><p style="color:var(--ink-2);font-size:14.5px">▶ 刚下飞机，行李里的东西要不要申报？……</p><p style="font-size:13.5px;color:#ff9d96;margin-top:10px">⚠ 不使用真实人物的声音和形象进行克隆。</p>`},
    {n:"剪辑字幕",i:"i-cut",sm:"一键成片",tools:["剪映"],d:"把画面、配音、音乐拖进时间线，自动识别字幕，加上片头片尾和“AI 生成”标识。",
     p:"剪辑要点：\n1. 画面按配音节奏卡点；\n2. 自动识别字幕，逐句校对错别字；\n3. 限量、金额等数字单独做字卡，与公告原文核对；\n4. 片头或角标添加“AI 生成”标识。",
     o:()=>`<h4 style="margin-bottom:6px">剪辑时间线</h4><div class="edit-tl playhead">${[["视频",SHOTS.map((s,k)=>[`镜${k+1}`,"#3a5a94",[8,10,12,12,10,8][k]])],["配音",[["旁白",'#b8892a',60]]],["字幕",SHOTS.map((s,k)=>[s[2].slice(0,6),"#2f7d5c",[8,10,12,12,10,8][k]])],["音乐",[["背景音乐（已授权）","#6a4c93",60]]]].map(([l,cl])=>`<div class="lbl">${l}</div><div class="trk">${cl.map(c=>`<span style="flex:${c[2]};background:${c[1]}">${c[0]}</span>`).join("")}</div>`).join("")}</div>`},
    {n:"审核发布",i:"i-send",sm:"人工把关",tools:["业务部门","宣传部门"],d:"最后一步只能由人来做：业务部门核口径，宣传部门审内容，再发布。",
     p:"发布前审核清单：\n□ 政策口径不超出公告原文\n□ 限量、金额、日期与公告一致\n□ 无真实旅客、证件、查验现场画面\n□ 已标注“AI 生成”\n□ 音乐、字体、素材有授权\n□ 已经业务和宣传部门审核批准",
     o:()=>`<h4 style="margin-bottom:8px">审核清单</h4><ul class="checklist" style="color:var(--ink)">${["政策口径不超出公告原文","限量、金额、日期与公告一致","无真实旅客、证件、查验现场画面","已标注“AI 生成”","音乐、字体、素材有授权","已经业务和宣传部门审核批准"].map((t,k)=>`<li style="border-color:var(--line);opacity:0;animation:fadein .4s ${k*.35}s forwards">${t}</li>`).join("")}</ul>`}];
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
