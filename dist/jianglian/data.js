/* 匠链 · 演示数据（工匠、Skill、货架商品、练习题）
 * 说明：工匠均为演示人物，只显示姓氏首字；未获本人授权前不使用真实姓名与照片。
 * 浏览器：window.JLData；Node：require("./data.js")
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.JLData = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const CHAINS = ["钛及钛合金", "数控机床", "石油装备", "轨道交通", "汽车零部件", "航空配套", "新材料", "电力装备"];
  const JOBS = ["工艺", "加工", "焊接", "检测", "运维", "仓储", "管理"];

  const CRAFTSMEN = [
    { id: "c-li", name: "李师傅", initial: "李", trade: "钛材锻造", title: "钛锻造首席技师（演示）", company: "某钛材锻造企业", chain: "钛及钛合金",
      honors: [{ title: "市级技能大师工作室领办人（演示）", year: "2024", by: "演示数据" }],
      story: { growth: "从锻工学徒做起，三十年守在锻锤和加热炉旁。", works: "总结出钛合金锻件“看色、听声、摸温”三步判断法，锻件一次合格率明显提升（演示数据）。", heritage: "带出徒弟 20 余人，其中多人成为班组长（演示数据）。" },
      stats: { calls: 12400, companies: 36, apprentices: 58 }, verified: true },
    { id: "c-wang", name: "王师傅", initial: "王", trade: "磨齿机装配调试", title: "磨齿机装调技师（演示）", company: "某机床企业", chain: "数控机床",
      honors: [{ title: "企业首席技师（演示）", year: "2023", by: "演示数据" }],
      story: { growth: "二十多年专注磨齿机装配与精度调试。", works: "整理出磨齿机常见报警速查表与齿形误差排查顺序（演示数据）。", heritage: "每年带 2 期装调师徒班（演示数据）。" },
      stats: { calls: 8600, companies: 21, apprentices: 34 }, verified: true },
    { id: "c-zhao", name: "赵师傅", initial: "赵", trade: "钛合金焊接", title: "高级焊工技师（演示）", company: "某钛设备企业", chain: "钛及钛合金",
      honors: [{ title: "行业焊接技能竞赛获奖者（演示）", year: "2022", by: "演示数据" }],
      story: { growth: "从压力容器焊接转到钛设备焊接。", works: "总结钛焊缝颜色判定与氩气保护检查清单（演示数据）。", heritage: "负责企业新焊工上岗前实操考核（演示数据）。" },
      stats: { calls: 5200, companies: 14, apprentices: 22 }, verified: true },
    { id: "c-chen", name: "陈工", initial: "陈", trade: "仓储与材质书", title: "仓储主管（演示）", company: "某钛材企业", chain: "钛及钛合金",
      honors: [], story: { growth: "负责原材料入库、炉批号追溯和材质书管理。", works: "整理库存与材质书查询口径（待本人审核）。", heritage: "" },
      stats: { calls: 2100, companies: 5, apprentices: 3 }, verified: false }
  ];

  /* Skill：知识要点会作为智能体的“工匠依据”发给大模型；无大模型时用于规则版作答 */
  const SKILLS = [
    { id: "s-forge", name: "钛合金锻造缺陷诊断", craftsman: "c-li", version: "v1.2", chain: "钛及钛合金", jobs: ["工艺", "加工"], clearance: "public", reviewed: true,
      scope: "TC4、TA15 等钛合金自由锻和模锻件的表面裂纹、折叠、过热、氧化层问题初步判断",
      knowledge: [
        { keys: ["裂纹", "开裂", "裂"], conclusion: "多半是终锻温度偏低或模具没预热透，先停锻，标记位置再查温度。",
          steps: ["立即停止继续锤击，用记号笔标出裂纹位置和长度，拍照留档", "用测温枪复测坯料表面温度：TC4 终锻一般不低于 850℃，低了就回炉重新加热", "检查模具和砧子预热，一般要求 250℃左右，冷模最容易拉裂表面", "裂纹浅的可在冷却后打磨去除，打磨处要圆滑过渡，再做渗透检测确认", "同批次连续出现时，把加热记录和变形量报给工艺员复核"] },
        { keys: ["折叠", "夹层", "重皮"], conclusion: "折叠多由上一火次的毛刺、飞边被压入造成，属于不可放行缺陷，需打磨确认深度。",
          steps: ["沿折叠方向标记，测量可见长度", "冷却后逐层打磨，直到渗透检测无显示", "打磨深度超过加工余量时报废或让工艺员评审", "下一件锻前先清除毛刺飞边，控制单次压下量"] },
        { keys: ["过热", "粗晶", "晶粒", "温度高"], conclusion: "加热温度接近或超过相变点会造成粗晶，需要先查炉温记录再决定是否复检组织。",
          steps: ["调出本炉加热曲线，核对是否超过工艺卡上限", "TC4 两相区锻造通常在相变点以下 30～50℃加热，相变点以材质书为准", "疑似过热件单独隔离，取样做金相检查", "校准炉温热电偶，避免同样问题重复"] },
        { keys: ["氧化", "α层", "表面发黑", "脆"], conclusion: "钛合金高温会形成富氧的 α 层，表面发脆，后续加工前必须去除。",
          steps: ["记录加热时长和炉内气氛", "按工艺卡要求的单边余量去除表层", "必要时酸洗后检查表面", "缩短高温停留时间，减少重复回炉"] }
      ] },
    { id: "s-grind", name: "磨齿机故障诊断", craftsman: "c-wang", version: "v2.1", chain: "数控机床", jobs: ["运维", "加工"], clearance: "public", reviewed: true,
      scope: "成形磨齿机、蜗杆砂轮磨齿机常见报警、振纹和齿形误差的现场排查",
      knowledge: [
        { keys: ["报警", "温度", "过热"], conclusion: "温度类报警先查冷却与润滑，再查传感器，不要直接屏蔽报警继续干。",
          steps: ["记下报警号和出现时间，暂停加工", "检查冷却液液位、过滤器是否堵塞、冷却机是否在工作", "检查主轴润滑油位和油温", "用点温计对比实际温度，判断是不是传感器误报", "以上都正常仍报警，联系设备维修，不要私自改参数"] },
        { keys: ["振纹", "振动", "波纹"], conclusion: "齿面振纹常见于砂轮不平衡或修整不良，先做砂轮动平衡和重新修整。",
          steps: ["停机检查砂轮法兰紧固", "做砂轮动平衡", "重新修整砂轮，检查金刚滚轮磨损", "复磨一件检测齿面粗糙度"] },
        { keys: ["齿形", "误差", "超差", "精度"], conclusion: "齿形超差先确认测量，再查修整参数和工件装夹跳动。",
          steps: ["用标准齿轮复核测量机", "检查工件心轴装夹跳动", "核对修整器参数和砂轮磨损补偿", "试磨后再批量加工"] }
      ] },
    { id: "s-weld", name: "钛合金焊接技能包", craftsman: "c-zhao", version: "v1.1", chain: "钛及钛合金", jobs: ["焊接", "检测"], clearance: "public", reviewed: true,
      scope: "钛及钛合金 TIG 焊氩气保护、焊缝颜色判定、常见缺陷",
      knowledge: [
        { keys: ["颜色", "发蓝", "发黄", "变色", "焊缝"], conclusion: "焊缝银白色合格，淡黄可接受，蓝色以上说明保护不良，需按规范处理。",
          steps: ["对照焊缝颜色卡判定等级", "检查氩气纯度和流量、拖罩是否贴合", "蓝色、灰白色焊缝按工艺要求打磨去除后重焊", "做好焊缝编号与返修记录"] },
        { keys: ["气孔", "夹钨"], conclusion: "钛焊缝气孔多与坡口清洁和氩气保护有关。",
          steps: ["焊前用丙酮清洁坡口和焊丝", "检查气管是否漏气", "保持焊枪角度，减少钨极接触熔池", "射线检测确认后返修"] }
      ] },
    { id: "s-stock", name: "库存与材质书查询", craftsman: "c-chen", version: "v0.9", chain: "钛及钛合金", jobs: ["仓储", "管理"], clearance: "internal", reviewed: false,
      scope: "按炉批号、牌号、规格查询库存与材质书，生成领料与追溯报告草稿",
      knowledge: [
        { keys: ["材质书", "炉号", "炉批", "追溯"], conclusion: "可以按炉批号生成材质书核对报告草稿，提交仓储主管审批后生效。",
          steps: ["确认牌号、规格和炉批号", "核对材质书化学成分与力学性能是否满足订单要求", "核对实物标识与材质书一致", "生成核对报告草稿，提交审批"], draft: "report" },
        { keys: ["库存", "还有多少", "领料", "缺料"], conclusion: "已生成库存查询与领料申请草稿，需审批后才会通知仓库。",
          steps: ["按牌号与规格汇总现有库存", "扣减已锁定的订单用量", "生成领料申请草稿", "提交班组长审批"], draft: "report" }
      ] },
    { id: "s-order", name: "工单流转助手", craftsman: null, version: "v1.0", chain: "钛及钛合金", jobs: ["管理", "工艺"], clearance: "internal", reviewed: true,
      scope: "根据现场描述起草返修单、设备报修单、工序交接单，提交审批",
      knowledge: [
        { keys: ["报修", "坏了", "故障", "跳闸"], conclusion: "已起草设备报修单，审批通过后才会派给维修班。",
          steps: ["填写设备、故障现象、发生时间", "评估是否影响交期", "提交班组长审批", "审批通过后派工"], draft: "workorder" },
        { keys: ["返修", "不合格", "裂纹", "超差"], conclusion: "已起草不合格品返修单，需质检和班组长审批。",
          steps: ["记录不合格现象与数量", "隔离并标识不合格品", "起草返修单提交审批", "按审批意见返修或报废"], draft: "workorder" },
        { keys: ["交接", "工单", "流转", "进度"], conclusion: "已起草工序交接单，审批后流转到下道工序。",
          steps: ["核对本工序完成数量", "写明遗留问题", "起草交接单", "下道工序确认接收"], draft: "workorder" }
      ] },
    { id: "s-mil", name: "军工锻件工艺卡（内网）", craftsman: "c-li", version: "v1.0", chain: "航空配套", jobs: ["工艺"], clearance: "intranet", reviewed: true,
      scope: "仅在企业内网版提供", knowledge: [] }
  ];

  /* 货架商品 */
  const PRODUCTS = [
    { id: "ag-forge", type: "agent", name: "锻造缺陷诊断", skill: "s-forge", icon: "forge", opened: true, approval: false, summary: "拍照或说一句话，判断锻件裂纹、折叠、过热的可能原因和现场处理步骤。" },
    { id: "ag-order", type: "agent", name: "工单流转", skill: "s-order", icon: "order", opened: true, approval: true, summary: "说出现场情况，自动起草返修单、报修单、交接单，审批后才生效。" },
    { id: "ag-stock", type: "agent", name: "库存与材质书", skill: "s-stock", icon: "stock", opened: true, approval: true, summary: "按炉批号查库存、核对材质书，生成追溯报告草稿。" },
    { id: "ag-grind", type: "agent", name: "磨齿机诊断", skill: "s-grind", icon: "gear", opened: true, approval: false, summary: "磨齿机报警、振纹、齿形超差的排查顺序。" },
    { id: "ag-weld", type: "agent", name: "钛焊工艺助手", skill: "s-weld", icon: "weld", opened: false, approval: false, summary: "焊缝颜色判定、氩气保护检查、气孔原因分析。" },
    { id: "sk-forge", type: "skill", name: "钛合金锻造缺陷诊断", skill: "s-forge", icon: "forge", opened: true, summary: "李师傅三十年锻造经验整理的缺陷判断 Skill。" },
    { id: "sk-weld", type: "skill", name: "钛合金焊接技能包", skill: "s-weld", icon: "weld", opened: false, summary: "焊接保护、颜色判定、缺陷返修要点。" },
    { id: "sk-grind", type: "skill", name: "磨齿机故障诊断", skill: "s-grind", icon: "gear", opened: true, summary: "磨齿机常见报警与精度问题速查。" },
    { id: "sk-mil", type: "skill", name: "军工锻件工艺卡", skill: "s-mil", icon: "lock", opened: false, summary: "仅内网版提供，公有云版不可试用。" },
    { id: "su-ti", type: "suite", name: "钛材生产全流程套装", skill: "s-forge", icon: "suite", opened: false, includes: ["ag-forge", "ag-order", "ag-stock", "ag-weld"], summary: "锻造、焊接、工单、仓储四个智能体打包开通。" },
    { id: "su-ops", type: "suite", name: "设备运维套装", skill: "s-grind", icon: "ops", opened: false, includes: ["ag-grind", "ag-order"], summary: "设备报警排查 + 报修工单。" },
    { id: "co-forge", type: "course", name: "钛材锻造师徒班", skill: "s-forge", icon: "course", opened: true, summary: "李师傅带教，每天 5 道车间情境题，师傅语音点评。" },
    { id: "co-grind", type: "course", name: "磨齿机装调入门", skill: "s-grind", icon: "course", opened: false, summary: "王师傅带教，装配调试 4 周入门。" }
  ];
  const TYPES = { skill: "Skill", agent: "工匠智能体", suite: "场景套装", course: "师徒课程" };

  /* 今日练习（题目来自已上架 Skill） */
  const PRACTICE = [
    { id: "q1", kind: "情境题", skill: "s-forge", img: "crack", stem: "TC4 锻件第三火锻打时表面出现细小横向裂纹，测得表面温度 820℃。你最先应该做什么？",
      options: ["继续锻完这一火再说", "停锻标记裂纹，回炉重新加热", "浇水降温防止裂纹扩大"], answer: 1, explain: "820℃已低于 TC4 常用终锻温度，继续锤击裂纹会扩大；浇水更会加剧开裂。" },
    { id: "q2", kind: "故障模拟", skill: "s-forge", img: "die", stem: "早班第一件锻件就出现表面拉裂，坯料温度正常。最可能的原因是？",
      options: ["模具没有预热", "材料牌号不对", "锻锤吨位太大"], answer: 0, explain: "冷模接触高温钛坯，表面急冷最容易拉裂。开工前模具应预热。" },
    { id: "q3", kind: "情境题", skill: "s-weld", img: "weld", stem: "钛焊缝冷却后呈深蓝色，按焊缝颜色判定应如何处理？",
      options: ["合格，直接放行", "可接受，做个记录即可", "保护不良，按规范打磨去除后重焊"], answer: 2, explain: "银白合格、淡黄可接受，蓝色说明氧化严重，需返修。" },
    { id: "q4", kind: "故障模拟", skill: "s-grind", img: "gear", stem: "磨齿机报主轴温度高，你检查发现冷却液过滤器堵了。下一步？",
      options: ["屏蔽报警继续干", "清理过滤器并观察温度是否回落", "直接调低报警阈值"], answer: 1, explain: "找到根因先处理，不能屏蔽或改阈值。温度回落后再试加工。" },
    { id: "q5", kind: "情境题", skill: "s-forge", img: "fold", stem: "锻件表面发现一条折叠，打磨 2mm 后渗透检测仍有显示，加工余量只剩 1.5mm。",
      options: ["继续打磨到看不见为止", "隔离，报工艺员评审是否报废", "补焊后继续"], answer: 1, explain: "超过加工余量的缺陷不能自行处理，必须隔离并评审。" }
  ];

  /* 演示：待审批 */
  const APPROVALS = [
    { id: "ap1", kind: "workorder", title: "设备报修单：2号加热炉温控跳闸", agent: "ag-order", skill: "s-order", from: "班组 · 刘师傅", time: "今天 08:12",
      body: "故障现象：加热炉升温到 900℃附近温控反复跳闸。\n发生时间：今天早班 7:40。\n影响：当班 TC4 坯料无法按时出炉，可能影响交期。\n建议：派维修班检查热电偶与温控表。", basis: "工单流转助手 v1.0 · 报修模板", status: "pending" },
    { id: "ap2", kind: "report", title: "材质书核对报告：TC4 Φ200 棒材", agent: "ag-stock", skill: "s-stock", from: "仓储 · 陈工", time: "昨天 16:30",
      body: "核对项目：化学成分、室温拉伸、显微组织。\n结论：化学成分与力学性能满足订单要求；实物标识与材质书一致。\n待确认：显微组织报告页缺签章。", basis: "库存与材质书查询 v0.9（未经工匠审核）", status: "pending" }
  ];

  /* 演示：工匠待点评、Skill 修改建议 */
  const REVIEWS = [
    { id: "rv1", type: "comment", apprentice: "小周", question: "q1", answer: "继续锻完这一火再说", correct: false, time: "今天 09:05" },
    { id: "rv2", type: "comment", apprentice: "小马", question: "q2", answer: "材料牌号不对", correct: false, time: "昨天 17:40" },
    { id: "rv3", type: "skill", skill: "s-forge", from: "一线反馈 · “不对”", time: "今天 10:20",
      suggestion: "裂纹处理第 3 步：模具预热温度建议补充“TA15 比 TC4 再高 50℃左右”。", status: "pending" }
  ];

  return { CHAINS, JOBS, CRAFTSMEN, SKILLS, PRODUCTS, TYPES, PRACTICE, APPROVALS, REVIEWS };
});
