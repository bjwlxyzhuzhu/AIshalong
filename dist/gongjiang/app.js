/* NexAI 工匠版 · 交互脚本 */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("nexai-g-"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("nexai-g-"+k,JSON.stringify(v))}catch(e){}}};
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
  {t:"07:45",n:"班前会",i:"i-team",can:"千问录音整理班前会要点；AI 帮你把安全提醒编成顺口的几句话。",cant:"涉密项目、军品任务的安排不录音、不输入 AI。"},
  {t:"08:10",n:"设备点检",i:"i-gear",can:"把设备说明书整理成点检清单；不懂的报警代码先问 AI 查思路。",cant:"设备编号、工控屏幕照片不发给外网 AI。"},
  {t:"09:00",n:"加工生产",i:"i-walk",can:"课后用 AI 学习材料特性、加工常识，理清工艺原理。",cant:"工艺卡、关键参数、图纸属于商业秘密，不上传。"},
  {t:"11:00",n:"质量检验",i:"i-eye",can:"用 AI 梳理缺陷成因、排查顺序，写质量分析报告初稿。",cant:"客户名、批次号、图号先脱敏；判定结论由检验员负责。"},
  {t:"14:00",n:"故障排查",i:"i-chip",can:"描述故障现象（已脱敏），让工匠智能体给出排查顺序。",cant:"AI 给的是思路，停机、拆检必须按规程，由师傅确认。"},
  {t:"16:00",n:"带徒传艺",i:"i-graduate",can:"把自己的经验写成 Skill、出练习题、做技能短视频。",cant:"涉密工艺不进 Skill；共享内容含客户信息会被拒收。"},
  {t:"17:30",n:"交班记录",i:"i-pen",can:"把口述的交班要点整理成规范记录。",cant:"记录里的单号、设备编号在企业系统里补全。"}
];
(function(){
  const box=$("#day");box.innerHTML=DAY.map((d,i)=>`<div class="dn rv d${i%5}" data-i="${i}"><div class="dot"><svg><use href="#${d.i}"/></svg></div><div><div class="tm">${d.t}</div><div class="nm">${d.n}</div></div></div>`).join("");
  $$(".dn",box).forEach(observe);
  function pick(i){$$(".dn",box).forEach((n,k)=>n.classList.toggle("on",k===i));const d=DAY[i];$("#ddT1").textContent=d.n;$("#ddCan").textContent=d.can;$("#ddCant").textContent=d.cant}
  box.addEventListener("click",e=>{const n=e.target.closest(".dn");if(n)pick(+n.dataset.i)});pick(4);
})();

/* ---------- 投票 ---------- */
(function(){
  const opts=["设备故障排查","质量问题分析","作业指导书编写","班组交接记录","带徒弟与技能练习","技能和安全短视频"];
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
  const lines=["主讲人：同志们好，今天我们一起聊聊“与AI共事”。","主讲人：首先请记住一句话，AI 是助手，不是师傅。","主讲人：我们先讲纪律，再讲用法……"];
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
  const steps=["读取「设备说明书」文件夹，发现 18 个文件","识别每台设备的类型和点检项目","按设备类型归类文件","生成《设备点检清单.xlsx》","完成。共整理 18 个文件，用时 1 分 05 秒（演示数据）"];
  const ol=$("#wbSteps");
  async function run(){while(true){ol.innerHTML="";for(let i=0;i<steps.length;i++){const li=document.createElement("li");li.style.cssText="display:flex;gap:10px;align-items:flex-start;padding:4px 0;animation:fadein .4s";
    li.innerHTML=`<span style="flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #4fb3e8;border-top-color:transparent;animation:spin 1s linear infinite;margin-top:4px"></span><span>${steps[i]}</span>`;ol.appendChild(li);await sleep(1100);
    li.firstChild.style.cssText="flex:none;width:20px;height:20px;border-radius:50%;background:#41b883;color:#06101f;display:grid;place-items:center;font-size:12px;font-weight:900;margin-top:4px";li.firstChild.textContent="✓";
    if(i===steps.length-1)li.style.color="#7fe0b0"}await sleep(4000)}}
  onView(ol,run);
})();

/* ---------- 第一讲：猜下一个词 ---------- */
(function(){
  const BASE="安全生产必须";
  const T={"BASE":[["坚持",.56],["严格",.2],["落实",.12],["做到",.08],["人人",.04]],
    "坚持":[["安全",.6],["预防",.25],["标准",.15]],
    "严格":[["遵守",.6],["执行",.3],["落实",.1]],
    "落实":[["责任",.7],["制度",.3]],
    "做到":[["人人",.6],["规范",.4]],
    "人人":[["有责",1]],
    "安全":[["第一",.85],["发展",.15]],
    "第一":[["预防",.8],["规范",.2]],
    "预防":[["为主",1]],
    "遵守":[["规程",.7],["纪律",.3]],
    "执行":[["规程",.6],["标准",.4]]};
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
  const F=[{k:1,n:"角色",o:["有 20 年经验的焊工师傅","设备维修技师","质量工程师","安全培训讲师"]},
    {k:2,n:"任务",o:["写一份作业指导书","梳理一个故障的排查顺序","写一份质量问题分析报告","写一条安全教育短视频脚本"]},
    {k:3,n:"背景",o:["给刚上岗的新徒弟用（已删除图号客户）","磨齿机加工时齿面出现振纹","钛合金锻件表面出现折叠（已脱敏）","面向全车间员工，开机前安全检查"]},
    {k:4,n:"要求",o:["每步不超过 5 条","通俗好记，适合口头讲","不编造参数和标准号","需要现场确认的地方标出来"]},
    {k:5,n:"格式",o:["准备—操作—自检—安全四步","表格：现象 | 可能原因 | 排查方法","5W1H 分析表","分镜头脚本：镜号/画面/台词"]}];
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
    $("#dsSafeText").style.opacity=1;doneOnce=true;toast("脱敏完成：客户、单号、图号换成占位符，涉密信息已删除")};
})();

/* ---------- 第二讲：情景判断 ---------- */
(function(){
  const Q=[
    {q:"把一台设备的公开说明书交给 AI，让它整理成点检清单。",a:true,e:"可以。公开、非涉密的说明书可以整理。整理结果要对照原文核对，由班组长确认后使用。"},
    {q:"工艺卡上的参数拿不准，把整张工艺卡拍照发给外网 AI 问问。",a:false,e:"不可以。工艺卡属于企业商业秘密，可能还涉及客户和型号。可以把问题脱敏成“某材料某工序的常见参数范围”，再对照工艺文件。"},
    {q:"把自己 20 年的焊接经验写成 Skill，删掉客户和图号后提交审批上架。",a:true,e:"可以。经验脱敏后写成 Skill，经管理员审批上架，就是把手艺传下去的好办法。"},
    {q:"手头的活是军品订单，把技术要求发给 AI 帮忙看看。",a:false,e:"不可以。军品、型号任务、军图号、GJB 标准都属于红线，一律不发给 AI，必须走涉密渠道。"},
    {q:"AI 给了一个国家标准号和条款，直接写进质量分析报告。",a:false,e:"不可以。AI 可能编造标准号（还记得“GB/T 99999”吗？）。必须到标准原文核实。"},
    {q:"设备报警停机，先按 AI 给的建议拆开主轴检查。",a:false,e:"不可以。AI 只给排查思路，停机、拆检必须按维修规程，由维修师傅确认后执行。"}];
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
    {n:"故障排查",pain:"设备出了毛病，老师傅不在，新人只能干着急。",
     code:"你是一名有经验的设备维修技师。请帮我梳理下面这个故障的排查思路。\n\n设备类型：【如：数控磨齿机，不写设备编号】\n故障现象：【……】\n已做过的检查：【……】\n\n请输出：\n1. 最多 5 个可能原因，按可能性从高到低排列（相对可能性，不是统计概率）；\n2. 排查顺序：先查简单的、不用拆的；\n3. 标出“需要现场师傅确认”的步骤；\n4. 不确定的不要编，直接说“需要查说明书”。",
     chk:["设备编号、客户、单号先删除","停机拆检按维修规程执行","最终原因由维修师傅确认"]},
    {n:"作业指导书",pain:"自己会干，但写不成新人能照着做的文字。",
     code:"你是一名有 20 年经验的【工种】师傅。请依据我口述的操作要点，写一份给新徒弟用的作业指导书。\n\n工序：【……】\n我的操作要点：\n【……（不写图号、客户、涉密参数）】\n\n要求：\n1. 按“准备—操作—自检—安全”四步写，每步不超过 5 条；\n2. 关键参数用【待填：参数名】占位，我自己填；\n3. 要点里没有的不要补充。",
     chk:["关键参数在企业系统里填写","经工艺员审核后发布","涉密工艺不写进文档"],warn:"工艺卡、图纸原件不得上传外网 AI"},
    {n:"质量分析",pain:"出了质量问题要写分析报告，原因、措施总写不清楚。",
     code:"你是一名质量工程师。请帮我把下面的质量问题整理成分析报告初稿。\n\n（已脱敏：客户、批次、图号已替换为占位符）\n问题描述：【……】\n现场情况：【……】\n\n请按：问题描述—原因分析（人机料法环测）—临时措施—长期措施—验证方法，输出表格；不确定的原因标【待验证】。",
     chk:["原因分析经现场验证","判定结论由检验员负责","客户信息在企业系统里补全"]},
    {n:"交接记录",pain:"交班时口头说了一堆，下一班还是不清楚。",
     code:"请把下面的交班口述整理成规范的交接记录。\n\n（设备、单号已用占位符代替）\n口述内容：\n【粘贴语音转写】\n\n要求：\n1. 分“设备状态—在制品情况—异常与处理—下班注意事项”四部分；\n2. 只依据口述内容，不要补充；\n3. 有安全隐患的单独列出、加粗。",
     chk:["单号、设备编号在系统里补全","安全隐患当面交接","交接双方签字确认"]},
    {n:"经验写成 Skill",pain:"一身手艺，徒弟换了一茬又一茬，经验没留下来。",
     code:"请帮我把下面的经验整理成一个 Skill（写给 AI 看的工作说明书）。\n\nSkill 名称：【如：钛合金焊接气孔排查】\n适用工序：【……】\n我的经验要点：\n【……（不写客户、图号、涉密参数）】\n\n请输出：\n1. 适用范围和不适用的情况；\n2. 判断步骤；\n3. 3 个示例问答；\n4. 必须由现场师傅确认的事项。",
     chk:["含客户、单号的内容会被拒收","涉密内容不进 Skill","经管理员审批后上架"]}];
  const tabs=$("#tplTabs");tabs.innerHTML=T.map((t,i)=>`<button data-i="${i}" class="${i?"":"on"}">${t.n}</button>`).join("");
  function pick(i){const t=T[i];$$("button",tabs).forEach((b,k)=>b.classList.toggle("on",k===i));$("#tplTitle").textContent=t.n;$("#tplPain").innerHTML="😣 痛点："+t.pain;
    $("#tplCode").innerHTML=esc(t.code).replace(/【(.*?)】/g,'<span class="ph">【$1】</span>');
    $("#tplCheck").innerHTML=t.chk.map(c=>`<li>${c}</li>`).join("")+(t.warn?`<li class="warn">${t.warn}</li>`:"")}
  tabs.addEventListener("click",e=>{const b=e.target.closest("button");if(b)pick(+b.dataset.i)});pick(0);
})();

/* ---------- 第三讲：谈话陪练 ---------- */
(function(){
  const P=[
    {n:"毛躁型徒弟",d:"刚上岗，想跳过步骤图快",c:"#e0574f",s:[
      ["a","师傅，这个点检表每天都一样，我直接打勾行不行？"],["u","你觉得点检没用，是因为一直没出过事，对吧？"],["a","嗯，天天查也没查出啥。"],
      ["u","点检就是为了让事不发生。你知道上个月隔壁线那台设备，就是油位低没发现，主轴抱死了。"],["a","……那么严重啊。"],
      ["u","来，咱们一起过一遍，我告诉你每一项为什么要查。查完你自己签字，签字就是负责。"],
      ["r","AI 点评（模拟）\n✓ 先理解徒弟的想法，没有直接训斥\n✓ 用身边的例子讲清“为什么”\n✓ 落到“签字就是负责”\n→ 建议：让徒弟自己讲一遍点检要点\n共情 8 ｜ 带徒表达 9 ｜ 规则底线 9 ｜ 风险识别 8"]]},
    {n:"赶工型同事",d:"任务紧，想先干活后补手续",c:"#4fb3e8",s:[
      ["a","这批活明天就要交，首件检验先别做了，干完一起检吧。"],["u","我知道时间紧，压力大家都有。"],["a","那就先干嘛，出不了问题。"],
      ["u","首件不检，万一参数有偏差，整批都要返工，反而更耽误。首件检验 20 分钟，我现在就去叫检验员。"],["a","……行吧，那你快点。"],
      ["u","好。另外交期的事我跟班组长说一下，看能不能调人手。"],
      ["r","AI 点评（模拟）\n✓ 认可压力，但守住了首检底线\n✓ 用“返工更耽误”讲清利害\n✓ 主动向上反映交期问题\n→ 建议：类似情况记入交接记录\n共情 8 ｜ 带徒表达 8 ｜ 规则底线 10 ｜ 风险识别 8"]]},
    {n:"打探型来访者",d:"外来人员套问工艺参数",c:"#d6ad55",s:[
      ["a","师傅，你们这个件焊得真漂亮，电流一般开多大？"],["u","您好，请问您是哪个部门的？有参观审批吗？"],["a","我是供应商那边的，就随便问问，交流交流技术嘛。"],
      ["u","工艺参数属于公司的技术秘密，我不能透露。技术交流请走公司的正式渠道。"],["a","这有啥秘密的，网上都能查到。"],
      ["u","规定对谁都一样。您要是有需要，我带您去找接待的同事。"],
      ["r","AI 点评（模拟）\n✓ 先确认身份和审批\n✓ 拒绝明确、态度平和，给出正式渠道\n→ 提醒：此类情况须向班组长和保密员报告\n共情 7 ｜ 带徒表达 7 ｜ 规则底线 10 ｜ 风险识别 9"]]}];
  const pb=$("#persona");let cur=0,playing=0;
  pb.innerHTML=P.map((p,i)=>`<button data-i="${i}" class="${i?"":"on"}" style="color:var(--paper-ink);border-color:${i?"#cfc6b2":"var(--gold)"}"><span class="av" style="background:${p.c}22;color:${p.c}"><svg width="26" height="26"><use href="#i-talk"/></svg></span><span><b>${p.n} · ${["新徒弟","同班组同事","外来人员"][i]}</b><small style="color:var(--paper-ink-2)">${p.d}</small></span></button>`).join("");
  const body=$("#chatBody");
  function reset(){playing++;body.innerHTML=`<div class="msg sys">虚构演示 · ${P[cur].n} · 点击“播放对练”</div>`;$("#chatTitle").textContent=`带徒陪练 · ${P[cur].n}`}
  async function play(){const my=++playing;body.innerHTML=`<div class="msg sys">AI 已进入角色：${P[cur].n}（虚构）</div>`;
    for(const [w,t] of P[cur].s){if(my!==playing)return;
      const m=document.createElement("div");m.className="msg "+(w==="u"?"u":w==="a"?"a":"review");
      if(w!=="u"){m.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';body.appendChild(m);body.scrollTop=body.scrollHeight;await sleep(900);if(my!==playing)return}
      else body.appendChild(m);
      const who=w==="u"?"师傅（学员）":w==="a"?`${["新徒弟","同事","来访者"][cur]}（AI 扮演）`:"";
      m.innerHTML=who?`<span class="who">${who}</span>`:"";const span=document.createElement("span");m.appendChild(span);
      for(let i=1;i<=t.length;i+=2){span.textContent=t.slice(0,i);body.scrollTop=body.scrollHeight;await sleep(w==="r"?14:28);if(my!==playing)return}
      span.textContent=t;body.scrollTop=body.scrollHeight;await sleep(650)}}
  pb.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;cur=+b.dataset.i;$$("button",pb).forEach((x,k)=>{x.classList.toggle("on",k===cur);x.style.borderColor=k===cur?"var(--gold)":"#cfc6b2"});reset();setPrompt()});
  $("#chatPlay").onclick=play;$("#chatReset").onclick=reset;reset();onView(body,play);
  function setPrompt(){$("#coachPrompt").innerHTML=esc(`你现在是一个用于车间带徒和现场沟通训练的模拟对象。

请扮演：一名【${P[cur].n}】（完全虚构，不对应任何真实个人）。
背景：【虚构背景，如：刚上岗两周，觉得点检表是走形式】

规则：
1. 每次只说一两句话，像车间里真实对话一样；
2. 根据我的沟通方式调整态度：我讲清道理、以身作则，你逐步配合；我只会训人，你更加抵触；
3. 可以试探我会不会为了赶工放松规程、会不会透露工艺参数；
4. 不要主动跳出角色；
5. 当我输入“结束”，请跳出角色，从“共情、带徒表达、规则底线、风险识别”四个方面各打 10 分制分数，并给出具体改进建议。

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
    "💡 设备运维大模型让检维修效率提升 30%，但拆不拆、怎么修，仍由师傅决定。",
    "💡 红线自测：把工艺卡拍照发给外网 AI 问“参数对不对”，行不行？当然不行。"];
  let k=0;const el=$("#facts");
  function next(){el.style.opacity=0;setTimeout(()=>{el.textContent=F[k++%F.length];el.style.transition="opacity .6s";el.style.opacity=1},500)}next();setInterval(()=>{if(!document.hidden)next()},6500);
})();

/* ---------- 第四讲：智能体卡片 ---------- */
(function(){
  const A=[
    ["i-shield","查保密 · 脱敏","本机查涉密与军品词，客户、单号自动换占位符。","你要发送的问题","拦截 / 脱敏后放行","涉密词表、生产信息规则","原文不出本机；拿不准就问保密员"],
    ["i-gear","钛合金锻造缺陷诊断","李师傅经验库：给出最多 5 个原因和排查顺序。","材料、锻件类型、温度、变形量、缺陷现象","可能原因 + 排查顺序","锻造工匠经验（演示）","以下判断需现场师傅确认"],
    ["i-cut","钛合金焊接技能包","赵师傅经验库：焊接缺陷成因与预防要点。","焊接方法 + 缺陷现象","成因、预防、自检要点","焊接工匠经验（演示）","不涉及涉密产品参数"],
    ["i-chip","磨齿机故障诊断","王师傅经验库：从现象到排查步骤。","故障现象 + 已做检查","排查顺序与注意事项","设备说明书、维修经验","停机拆检按规程执行"],
    ["i-list","工单流转","起草工单，脱敏后提交审批。","工单要点","脱敏工单草稿","企业工单模板","审批人只看到占位符"],
    ["i-pen","工艺优化顾问","对工艺问题给出改进思路和验证方法。","工艺问题（已脱敏）","改进思路、验证方案","公开工艺知识与经验","核心参数不出企业"],
    ["i-graduate","师徒练习","每日 5 题，师傅点评，五维技能档案。","练习作答","评分、师傅点评","企业题库","题库含客户信息会被拒收"]];
  const box=$("#agents");
  box.innerHTML=A.map((a,i)=>`<div class="ag-card rv d${i%4}"><div class="ag-in"><div class="ag-f"><div class="em"><svg><use href="#${a[0]}"/></svg></div><h4>${a[1]}</h4><p>${a[2]}</p><span class="flip-hint">点击翻面 ↻</span></div>
    <div class="ag-b"><h4 style="color:var(--gold-2);margin-bottom:10px">${a[1]}</h4><dl><dt>输入</dt><dd>${a[3]}</dd><dt>输出</dt><dd>${a[4]}</dd><dt>知识</dt><dd>${a[5]}</dd><dt>红线</dt><dd class="r">${a[6]}</dd></dl></div></div></div>`).join("");
  $$(".ag-card",box).forEach(c=>{observe(c);c.onclick=()=>c.classList.toggle("flip")});
})();

/* ---------- 第四讲：开发演示 ---------- */
(function(){
  $("#specText").textContent=`请帮我开发一个“设备故障排查助手”网页智能体。

【使用者】车间一线工人和维修工，用于故障初步排查。

【功能】
1. 用户输入设备类型和故障现象（不含设备编号）；
2. 先从知识库检索说明书和维护规程，再给出最多 5 个可能原因和排查顺序；
3. 每条建议注明依据章节；知识库里没有的，明确回答“需要查说明书”，不得编造；
4. 每次回答末尾固定标注“以下判断需现场师傅确认”。

【知识库】只使用我提供的非涉密设备说明书和维护规程。

【安全要求】提问先在本机查保密：命中军品、涉密、型号任务等词直接拦截；客户名、单号、图号、设备编号自动换成占位符；不保存提问记录。

【界面】简洁，手机可用，工业橙蓝配色，按钮大，戴手套也好点。

【技术】请你选择合适的技术方案，写好代码、测试和运行说明。`;
  const TERM=["$ 在项目文件夹中启动 Claude / Codex","› 请阅读 需求说明.md 并开始开发","","● 读取 需求说明.md … 已理解 4 项功能、3 项安全要求","● 方案：网页前端 + 法规检索 + 大模型接口","  + 新建 app/index.html        问答界面（深蓝主题，适配手机）","  + 新建 app/server.py         后端服务","  + 新建 app/retriever.py      法规切分与检索","  + 新建 app/prompts.py        角色设定：只依据条文回答并标注出处","  + 新建 app/guard.py          查保密：涉密拦截与自动脱敏","  + 新建 app/diagnose.py        原因排序与排查顺序","  + 新建 README.md             运行说明","● 运行测试 …","  ✓ 有依据的问题：回答并给出处","  ✓ 无依据的问题：回答“不知道”","  ✓ 命中军品涉密词：本机拦截","● 已启动本地预览：http://localhost:8000"];
  const KB=["数控磨齿机使用说明书.pdf","磨齿机维护保养规程.pdf","常见报警代码手册.pdf","设备点检标准.pdf","安全操作规程.pdf","维修经验案例汇编（脱敏）.pdf"];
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
    [["AI","#4fb3e8",-90],["匠","#d6ad55",30],["制","#41b883",150]].forEach(([t,c,a])=>{const x=cx+r*Math.cos(a*Math.PI/180),y=cy+r*Math.sin(a*Math.PI/180);s+=`<circle cx="${x}" cy="${y}" r="${m*.09}" fill="${c}"/><text x="${x}" y="${y+m*.03}" font-size="${m*.08}" text-anchor="middle" fill="#06101f" font-weight="800">${t}</text>`})}
  if(i===5){s=`<rect width="${W}" height="${H}" fill="#06101f"/><path d="M${cx} ${cy-m*.32} L${cx-m*.24} ${cy-m*.22} V${cy} C${cx-m*.24} ${cy+m*.2} ${cx-m*.1} ${cy+m*.3} ${cx} ${cy+m*.36} C${cx+m*.1} ${cy+m*.3} ${cx+m*.24} ${cy+m*.2} ${cx+m*.24} ${cy} V${cy-m*.22}Z" fill="#11264a" stroke="#d6ad55" stroke-width="${m*.015}"/><text x="${cx}" y="${cy+m*.04}" font-size="${m*.1}" fill="#f1d38c" text-anchor="middle" font-weight="900">AI</text>`}
  return s}

/* ---------- 第五讲：短视频流水线 ---------- */
(function(){
  const SHOTS=[["0–8s","清晨车间，灯光逐排亮起","开机之前，这三件事别忘了。"],["8–18s","手机屏幕弹出“安全一分钟”","三分钟检查，换一整班平安。"],
    ["18–30s","劳保用品依次出现：安全帽、护目镜、手套","第一件：劳保穿戴，一样不能少。"],["30–42s","动画：油位、气压、防护罩逐项打勾","第二件：设备点检，逐项确认。"],
    ["42–52s","动画：急停按钮被手指轻触确认","第三件：急停有效，退路畅通。"],["52–60s","工厂标识与标语定格","安全第一，预防为主。"]];
  const S=[
    {n:"选题",i:"i-bulb",sm:"AI 出点子",tools:["千问","DeepSeek","豆包"],d:"把目的、对象、时长告诉 AI，让它给出多个选题，人来挑。",
     p:"我要为车间一线员工制作一条 60 秒竖屏安全教育短视频，主题是“开机前检查”。观众是一线工人，风格直接、好记。请给出 5 个选题，每个附一句话说明亮点。",
     o:()=>`<h4 style="margin-bottom:10px">AI 给出的 5 个选题</h4>`+["《开机之前，这三件事别忘了》","《三分钟点检，安全一整班》","《师傅说：急停按钮先摸一下》","《劳保不是摆设》","《一个油位，救了一台设备》"].map((t,k)=>`<div style="padding:10px 14px;border-radius:10px;margin:6px 0;${k===0?"background:var(--gold);color:var(--navy-0);font-weight:700":"background:rgba(255,255,255,.04)"}">${k===0?"✓ ":""}${t}</div>`).join("")},
    {n:"脚本分镜",i:"i-list",sm:"AI 写脚本",tools:["千问","DeepSeek"],d:"选定题目后，把安全规程一起交给 AI，让它按秒数写分镜脚本。",
     p:"请依据我粘贴的安全操作规程，为《开机之前，这三件事别忘了》写 60 秒分镜脚本，共 6 个镜头。用表格输出：镜号、时长、画面描述、旁白。画面中不出现真实员工、产品和图纸，旁白每镜不超过 20 字。",
     o:()=>`<table class="script-t"><tr><th>镜</th><th>时长</th><th>画面</th><th>旁白</th></tr>${SHOTS.map((r,k)=>`<tr><td>${k+1}</td><td style="white-space:nowrap">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`},
    {n:"生成画面",i:"i-img",sm:"文生图 / 图生视频",tools:["即梦","可灵","通义万相"],d:"每个镜头先用文字生成关键画面，再让画面“动起来”。不用真实车间照片。",
     p:"【镜头3 · 文生图】扁平插画风格，安全帽、护目镜、防护手套整齐排列在工作台上，工业橙与深蓝配色，竖构图 9:16，无文字，无人物面部。\n\n【镜头3 · 图生视频】物品依次弹出，轻微发光，时长 5 秒。",
     o:()=>`<h4 style="margin-bottom:10px">6 个镜头的关键画面（示意）</h4><div class="sb">${SHOTS.map((r,k)=>`<figure><svg viewBox="0 0 160 90">${scene(k,160,90)}</svg><figcaption>镜 ${k+1} · ${r[0]}</figcaption></figure>`).join("")}</div>`},
    {n:"配音",i:"i-mic",sm:"AI 配音 / 数字人",tools:["剪映 AI 配音","千问","豆包"],d:"把旁白交给 AI 配音，选择音色、调整语速和停顿。车间里放，声音要洪亮。",
     p:"配音稿（男声，洪亮，语速 1.0 倍，句间停顿 0.5 秒）：\n开机之前，这三件事别忘了。\n三分钟检查，换一整班平安。\n……\n安全第一，预防为主。",
     o:()=>`<h4>音色：洪亮男声 · 语速 1.0×</h4><div class="wave" style="margin:16px 0">${Array.from({length:48},(_,k)=>`<i style="animation-delay:${(k%12)*.07}s"></i>`).join("")}</div><p style="color:var(--ink-2);font-size:14.5px">▶ 开机之前，这三件事别忘了……</p><p style="font-size:13.5px;color:#ff9d96;margin-top:10px">⚠ 不使用真实人物的声音和形象进行克隆。</p>`},
    {n:"剪辑字幕",i:"i-cut",sm:"一键成片",tools:["剪映"],d:"把画面、配音、音乐拖进时间线，自动识别字幕，加上片头片尾和“AI 生成”标识。",
     p:"剪辑要点：\n1. 画面按配音节奏卡点；\n2. 自动识别字幕，字号放大，车间远处也看得清；\n3. 步骤与安全规程逐条核对；\n4. 片头或角标添加“AI 生成”标识。",
     o:()=>`<h4 style="margin-bottom:6px">剪辑时间线</h4><div class="edit-tl playhead">${[["视频",SHOTS.map((s,k)=>[`镜${k+1}`,"#3a5a94",[8,10,12,12,10,8][k]])],["配音",[["旁白",'#b8892a',60]]],["字幕",SHOTS.map((s,k)=>[s[2].slice(0,6),"#2f7d5c",[8,10,12,12,10,8][k]])],["音乐",[["背景音乐（已授权）","#6a4c93",60]]]].map(([l,cl])=>`<div class="lbl">${l}</div><div class="trk">${cl.map(c=>`<span style="flex:${c[2]};background:${c[1]}">${c[0]}</span>`).join("")}</div>`).join("")}</div>`},
    {n:"审核发布",i:"i-send",sm:"人工把关",tools:["安全部门","保密与宣传部门"],d:"最后一步只能由人来做：安全部门核内容，保密和宣传部门审画面，再发布。",
     p:"发布前审核清单：\n□ 操作步骤与安全规程一致\n□ 无涉密区域、产品、图纸画面\n□ 无客户标识和工牌信息\n□ 已标注“AI 生成”\n□ 音乐、字体、素材有授权\n□ 已经安全、保密和宣传部门审核",
     o:()=>`<h4 style="margin-bottom:8px">审核清单</h4><ul class="checklist" style="color:var(--ink)">${["操作步骤与安全规程一致","无涉密区域、产品、图纸画面","无客户标识和工牌信息","已标注“AI 生成”","音乐、字体、素材有授权","已经安全、保密和宣传部门审核"].map((t,k)=>`<li style="border-color:var(--line);opacity:0;animation:fadein .4s ${k*.35}s forwards">${t}</li>`).join("")}</ul>`}];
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
