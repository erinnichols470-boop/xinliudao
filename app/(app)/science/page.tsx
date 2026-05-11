'use client'
import { useState } from 'react'

type Tab = 'articles' | 'videos' | 'references'

// ── Articles ───────────────────────────────────────────────────

const ARTICLES = [
  {
    id: 'pfc',
    tag: '神经科学基础',
    tagCol: '#7A9CB5',
    emoji: '🧠',
    title: '认识前额叶：你的专注力、自控力和计划力中枢',
    time: '10 min',
    summary: '明明想认真学习却总忍不住看手机——这并不只是意志力不够，背后有一个关键脑区在工作。',
    gradient: 'linear-gradient(145deg, #5B8DB8 0%, #7A9CB5 60%, #8FBAC8 100%)',
    deco: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.07)'],
    sections: [
      { heading: '什么是前额叶？', body: '前额叶皮层（Prefrontal Cortex，PFC）位于大脑额叶最前端，是一组复杂脑区的统称。它和大脑其他区域紧密连接，帮助我们在复杂环境中保持目标、筛选信息、控制冲动、规划行动，并根据结果调整策略。\n\n你可以把前额叶理解为大脑里的任务管理系统，它会不断帮你判断：现在最重要的事情是什么？哪些信息需要关注？当前策略是否有效？\n\n当前额叶状态良好时，我们更容易进入稳定、清晰、有目标感的专注状态。' },
      { heading: '前额叶负责哪些能力？', body: '① 注意力控制\n真正的注意力包括持续专注、从杂乱信息中找到重点、在干扰出现时不被带走、在不同任务之间灵活切换。\n\n② 工作记忆\n工作记忆可以理解为"大脑的临时工作台"。你在心算、阅读长句、听课做笔记时，都需要它参与。前额叶帮助大脑管理这些信息：哪些要保留，哪些要更新。\n\n③ 执行控制\n控制冲动、抵抗诱惑、发现错误、调整策略，为了完成目标而管理自己行为的能力。\n\n④ 情绪调节\n当我们压力很大、睡眠不足时，专注力和自控力往往下降。高压力状态下大脑会消耗更多资源处理情绪，留给学习和深度思考的资源就会减少。' },
      { heading: '为什么前额叶和"心流"有关？', body: '心流是一种高度投入、清晰、有掌控感的状态。任务太简单，大脑容易无聊；任务太困难，人又容易焦虑。当挑战和能力相对匹配时，我们更容易进入心流。\n\n心流岛的训练系统正是围绕这个逻辑设计的——平台会根据挑战—技能平衡理论监测用户状态，让训练难度始终处在最适合你的区间。' },
      { heading: '前额叶可以被训练吗？', body: '前额叶相关能力不是固定不变的。更科学的方式是：先测评，了解自己的认知画像 → 再训练，选择适合当前能力水平的任务 → 再追踪，通过数据观察变化 → 再调整，让训练计划持续适配自己。\n\n这正是心流岛采用"测评 → 训练 → 追踪"闭环的原因。' },
      { heading: '为什么注意力差不一定是"不努力"？', body: '从认知科学角度看，注意力表现受到很多因素影响：睡眠不足、压力过大、情绪焦虑、任务太难或太无聊、环境干扰太多……这些因素都会增加前额叶的调节负担。\n\n改善注意力的第一步，不是批评自己，而是更准确地理解自己：自己是容易持续注意下降，还是容易被干扰带走？是工作记忆压力大，还是任务切换困难？当问题被拆解得更清楚，训练才会更有效。' },
    ],
  },
  {
    id: 'adhd',
    tag: '神经科学',
    tagCol: '#D4756A',
    emoji: '⚡',
    title: 'ADHD 与注意力：大脑究竟发生了什么？',
    time: '8 min',
    summary: 'ADHD 不是"懒惰"或"不努力"，而是前额叶调控网络的差异化发育，了解背后的神经机制。',
    gradient: 'linear-gradient(145deg, #C4696A 0%, #D4756A 60%, #E08878 100%)',
    deco: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.07)'],
    sections: [
      { heading: '什么是 ADHD？', body: 'ADHD（注意缺陷多动障碍）是一种神经发育障碍，影响全球约 5–7% 的儿童和 2–5% 的成人。它的核心表现并非单纯的"注意力不足"，而是注意力的调控困难——患者常常能长时间沉浸在高刺激活动中（"过度专注"），却无法在低刺激的日常任务中保持持续注意。' },
      { heading: '大脑网络的差异', body: '神经影像研究发现，ADHD 患者的前额叶皮层（执行控制）、纹状体（奖励预期）和小脑（时间感知）之间的功能连接存在差异，导致三项核心困难：\n\n① 执行功能（计划、组织、任务切换）\n② 工作记忆（在脑中暂时保存并操作信息）\n③ 抑制控制（抵抗冲动、忽略干扰）' },
      { heading: '多巴胺的角色', body: 'ADHD 患者前额叶的多巴胺受体密度较低，导致大脑对日常任务产生的"奖励信号"不够强烈——这正是为什么有趣的事情容易全情投入，而重复性任务却格外难以坚持。\n\n截止日期、竞赛和新鲜感能暂时激活 ADHD 大脑：它们提供了足够强的外部奖励信号。' },
      { heading: '认知训练能帮上什么？', body: '研究表明，针对性的认知训练可以温和地强化前额叶网络。工作记忆训练（N-back）和抑制控制训练（Go/No-Go）在多项 RCT 中显示出对执行功能的中等改善效果（效应量 d ≈ 0.3–0.5）。' },
    ],
  },
  {
    id: 'working-memory',
    tag: '认知训练',
    tagCol: '#7FA58A',
    emoji: '🏛️',
    title: 'N-back 训练真的能提升智力吗？',
    time: '6 min',
    summary: '2008 年一篇 PNAS 论文引爆"工作记忆可以训练流体智力"的话题，十余年后科学界给出了更细致的答案。',
    gradient: 'linear-gradient(145deg, #4E9A6A 0%, #7FA58A 60%, #8FBAA0 100%)',
    deco: ['rgba(255,255,255,0.13)', 'rgba(255,255,255,0.07)'],
    sections: [
      { heading: '什么是工作记忆？', body: '工作记忆（Working Memory）是大脑的"临时便签"，负责在几秒内暂存并操作信息。读一道数学题时记住中间结果、对话时追踪上文脉络——这些都依赖工作记忆。它的容量有限，通常约 4 个"组块"。' },
      { heading: 'Jaeggi 2008 年的里程碑研究', body: 'Jaeggi 等人（PNAS, 2008）发现，经过 8–19 天的 Dual N-back 训练后，受试者在流体智力测验（Gf）上的得分显著提升，且训练时长与提升幅度呈剂量-效应关系。这是第一篇声称"工作记忆训练可迁移到通用智力"的随机对照实验。' },
      { heading: '后续研究怎么说？', body: '• 工作记忆任务本身的成绩确实显著提升（近迁移）\n• 对其他认知能力（远迁移）的效果较小且不稳定\n• 效应量在 d = 0.2–0.4 之间\n\n2013 年元分析（Melby-Lervåg & Hulme）认为远迁移证据尚不充分；但 2016–2020 年多项研究发现在 ADHD 人群中效果更为稳定。' },
      { heading: '现实意义', body: 'N-back 训练不是"变聪明的捷径"，但它是有价值的认知锻炼：可以提升任务特异性的工作记忆容量、改善注意控制。最佳策略是将 N-back 与其他训练结合，配合充足睡眠和有氧运动。' },
    ],
  },
  {
    id: 'stroop',
    tag: '注意力',
    tagCol: '#9B72CF',
    emoji: '🎨',
    title: 'Stroop 效应：为什么"红"字写成蓝色就很难忽略？',
    time: '5 min',
    summary: '1935 年的一个简单实验揭示了人类认知中最稳健的现象之一——文字阅读如此自动化，会"劫持"你的注意力。',
    gradient: 'linear-gradient(145deg, #7B58B8 0%, #9B72CF 60%, #B085D8 100%)',
    deco: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.07)'],
    sections: [
      { heading: '实验本身', body: '心理学家 J.R. Stroop 在 1935 年发表了经典实验：当你快速说出"红"字的墨水颜色时，如果墨水本身也是红色（一致条件），反应很快；但如果"红"字用蓝色写成（不一致条件），反应时间平均慢 200 毫秒以上——这就是 Stroop 效应。' },
      { heading: '为什么会发生？', body: '阅读在成人中已高度自动化——看到文字几乎无需努力就能读出含义。当两个反应路径同时激活且相互冲突时，前额叶必须主动"压制"文字含义，只选择颜色路径——这个过程消耗了额外的时间和认知资源。' },
      { heading: '它测量什么？', body: 'Stroop 范式是测量"选择性注意"和"认知控制"的金标准之一。ADHD、焦虑症、抑郁症患者通常表现出更大的 Stroop 干扰效应，说明他们在抑制无关信息时更困难。' },
      { heading: '训练的意义', body: '重复进行 Stroop 训练可以强化前扣带回皮层（ACC）的冲突监控能力和前额叶的抑制控制回路。研究发现，经过 4–6 周训练后，不一致条件的反应时间显著缩短，错误率降低。' },
    ],
  },
  {
    id: 'mindfulness',
    tag: '正念',
    tagCol: '#5BAD7A',
    emoji: '🌿',
    title: '正念冥想如何重塑大脑？神经科学视角',
    time: '7 min',
    summary: '冥想不只是"放松"，长期练习者的大脑结构与功能发生了可测量的改变，影响注意力、情绪调节和压力反应。',
    gradient: 'linear-gradient(145deg, #3A9E62 0%, #5BAD7A 60%, #7FC496 100%)',
    deco: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.07)'],
    sections: [
      { heading: '正念是什么？', body: '正念（Mindfulness）源于佛教禅修传统，现代版本由乔·卡巴金（Jon Kabat-Zinn）在 1970 年代发展为正念减压（MBSR）。核心是"有意地、非评判地关注当下时刻的体验"——包括呼吸、身体感觉、思绪的来去。' },
      { heading: '大脑结构的变化', body: '神经影像研究（Hölzel et al., 2011）发现，经过 8 周 MBSR 项目后，参与者的海马体灰质密度增加，杏仁核灰质密度降低。长期冥想者的前扣带回皮层和脑岛也显示出更厚的皮层。' },
      { heading: '注意力网络的改善', body: '正念训练主要强化三个注意力网络：\n\n① 警觉网络（Alerting）：维持唤醒和警觉状态\n② 定向网络（Orienting）：有选择地将注意力聚焦于目标\n③ 执行控制网络（Executive Control）：解决冲突、抑制分心\n\nTang 等人（2007）发现，仅仅 5 天的正念练习（每天 20 分钟）就能显著改善执行注意和自我调节。' },
      { heading: '呼吸练习的生理机制', body: '慢速腹式呼吸（4–6 次/分钟）激活副交感神经系统，通过迷走神经传入信号到达脑干，抑制杏仁核的应激反应，同时提高心率变异性（HRV）——HRV 与认知灵活性和情绪调节能力正相关。' },
    ],
  },
]

// ── Videos ─────────────────────────────────────────────────────

const VIDEOS = [
  { id: 'vb1', title: '大脑前额叶皮质是什么？', source: 'Bilibili', sourceCol: '#00A1D6', tag: '国内可用', tagCol: 'rgba(0,161,214,0.15)', desc: '用通俗易懂的方式介绍前额叶皮质的结构与功能，帮助建立基本认识。', embedUrl: 'https://player.bilibili.com/player.html?bvid=BV1fT4y1u78h&page=1&high_quality=1', bili: true },
  { id: 'vb2', title: '大脑真正的"CEO"是前额叶', source: 'Bilibili', sourceCol: '#00A1D6', tag: '国内可用', tagCol: 'rgba(0,161,214,0.15)', desc: '前额叶如何统筹调度大脑各区域，控制我们的专注、决策和情绪管理。', embedUrl: 'https://player.bilibili.com/player.html?bvid=BV1u6XLBdEW8&page=1&high_quality=1', bili: true },
  { id: 'v1', title: '工作记忆如何影响你的日常生活', source: 'TED-Ed', sourceCol: '#E05252', tag: '需VPN', tagCol: 'rgba(224,82,82,0.12)', desc: '用动画解释工作记忆的工作原理，以及容量限制如何影响学习和决策。', embedUrl: 'https://www.youtube.com/embed/UWKvpFZJwcE', bili: false },
  { id: 'v2', title: '你的大脑如何决定你要注意什么', source: 'TED-Ed', sourceCol: '#E05252', tag: '需VPN', tagCol: 'rgba(224,82,82,0.12)', desc: '探索注意力的神经机制，解释为什么我们无法多任务处理，以及如何训练专注力。', embedUrl: 'https://www.youtube.com/embed/F5OW5k_4c0k', bili: false },
  { id: 'v3', title: '冥想如何重新塑造你的大脑', source: 'TEDx', sourceCol: '#9B72CF', tag: '需VPN', tagCol: 'rgba(155,114,207,0.12)', desc: 'Sara Lazar 的神经科学研究：冥想不只是减压，它实际上改变了大脑皮层的厚度。', embedUrl: 'https://www.youtube.com/embed/m8rRzTtP7Tc', bili: false },
  { id: 'v4', title: '注意力、分心与手机时代的专注危机', source: 'TEDx', sourceCol: '#7A9CB5', tag: '需VPN', tagCol: 'rgba(122,156,181,0.12)', desc: 'Amishi Jha 解释正念训练如何帮助各类人群提升注意力韧性。', embedUrl: 'https://www.youtube.com/embed/-7ylVVVFiM8', bili: false },
]

// ── References ─────────────────────────────────────────────────

const REFS = [
  {
    category: '前额叶皮层研究',
    col: '#7A9CB5',
    items: [
      { authors: 'Zhang, W., Xie, Y., & Yang, T.', year: '2022', title: 'Reward salience but not spatial attention dominates the value representation in the orbitofrontal cortex.', journal: 'Nature Communications, 13, 6306.', doi: 'https://doi.org/10.1038/s41467-022-34084-0' },
      { authors: '楼伊凡, 王率伊, 刘仕午', year: '2026', title: '前额叶皮层与内侧前额叶皮层功能关联的二语习得机制', journal: '临床医学研究创新学术交流会论文集, 662–665.', doi: 'https://kns.cnki.net/kcms2/article/abstract?v=8kKd7LBMH3wJBNleJWXLmHndsMZkl7rH9Cdj5p-WdHdR-YtX_9v-3pYZk1p2knqrYfu_fupZeXY4PTtBnU1FQk3aeuw3sxMgOZor-EDFVp4mHgbmakE3WfSZgXR0LsIEk_SQ9_gzLq2wHT80_8Yr34eIEr-PloZjqImueJugV06Oz_FthhbHdxpwExuui7eD&uniplatform=NZKPT&language=CHS' },
      { authors: '牟宗玲, 张雨馨, 陈岩', year: '2025', title: 'fNIRS 神经反馈训练对轻度认知障碍老年人认知——步行双任务表现及前额叶皮层激活的影响', journal: '第十四届全国体育科学大会学术成果汇编, 216–218.', doi: 'https://kns.cnki.net/kcms2/article/abstract?v=8kKd7LBMH3z57Isj5hELC_jkjkn1-u491XUJ5Swx6oEGs0tU9EfWJjhjaIoEBWE7P1PfwPg-OqAdRUZX6Nhise66BxXS5vKbNZKV5XvnF0PNbNyQxgSab3GOxEM2xTB3cpwqR5Z9fdjvtqmWnqnHNkeHVjv8FkcxnYmDbnEB7sBCZFvpCQUbDvNeBpck9Fcb&uniplatform=NZKPT&language=CHS' },
    ],
  },
  {
    category: '工作记忆与 N-back',
    col: '#7FA58A',
    items: [
      { authors: 'Jaeggi, S. M., Buschkuehl, M., Jonides, J., & Perrig, W. J.', year: '2008', title: 'Improving fluid intelligence with training on working memory.', journal: 'PNAS, 105(19), 6829–6833.', doi: 'https://doi.org/10.1073/pnas.0801268105' },
      { authors: 'Melby-Lervåg, M., & Hulme, C.', year: '2013', title: 'Is working memory training effective? A meta-analytic review.', journal: 'Developmental Psychology, 49(2), 270–291.', doi: 'https://doi.org/10.1037/a0028228' },
      { authors: 'Baddeley, A.', year: '2003', title: 'Working memory: Looking back and looking forward.', journal: 'Nature Reviews Neuroscience, 4(10), 829–839.', doi: 'https://doi.org/10.1038/nrn1201' },
    ],
  },
  {
    category: '注意力与 Stroop',
    col: '#9B72CF',
    items: [
      { authors: 'Stroop, J. R.', year: '1935', title: 'Studies of interference in serial verbal reactions.', journal: 'Journal of Experimental Psychology, 18(6), 643–662.', doi: 'https://doi.org/10.1037/h0054651' },
      { authors: 'MacLeod, C. M.', year: '1991', title: 'Half a century of research on the Stroop effect: An integrative review.', journal: 'Psychological Bulletin, 109(2), 163–203.', doi: 'https://doi.org/10.1037/0033-2909.109.2.163' },
      { authors: 'Posner, M. I., & Petersen, S. E.', year: '1990', title: 'The attention system of the human brain.', journal: 'Annual Review of Neuroscience, 13(1), 25–42.', doi: 'https://doi.org/10.1146/annurev.ne.13.030190.000325' },
    ],
  },
  {
    category: '正念与大脑可塑性',
    col: '#5BAD7A',
    items: [
      { authors: 'Hölzel, B. K., Carmody, J., et al.', year: '2011', title: 'Mindfulness practice leads to increases in regional brain gray matter density.', journal: 'Psychiatry Research: Neuroimaging, 191(1), 36–43.', doi: 'https://doi.org/10.1016/j.pscychresns.2010.08.006' },
      { authors: 'Tang, Y. Y., Ma, Y., et al.', year: '2007', title: 'Short-term meditation training improves attention and self-regulation.', journal: 'PNAS, 104(43), 17152–17156.', doi: 'https://doi.org/10.1073/pnas.0707678104' },
    ],
  },
  {
    category: 'ADHD 神经科学',
    col: '#D4756A',
    items: [
      { authors: 'Barkley, R. A.', year: '1997', title: 'Behavioral inhibition, sustained attention, and executive functions: Constructing a unifying theory of ADHD.', journal: 'Psychological Bulletin, 121(1), 65–94.', doi: 'https://doi.org/10.1037/0033-2909.121.1.65' },
      { authors: 'Willcutt, E. G., et al.', year: '2005', title: 'Validity of the executive function theory of ADHD: A meta-analytic review.', journal: 'Biological Psychiatry, 57(11), 1336–1346.', doi: 'https://doi.org/10.1016/j.biopsych.2005.02.006' },
    ],
  },
]

const FURTHER_READING = [
  { label: '科普中国：《脑前额叶》', desc: '权威科普平台对前额叶皮层的通俗介绍', href: 'https://www.kepuchina.cn/article/articleinfo?ar_id=179181&business_type=1003', col: '#7A9CB5' },
  { label: '中国科学院神经科学研究所：前额叶与注意力研究', desc: '中科院脑科学与智能技术卓越创新中心最新研究动态', href: 'https://www.ion.ac.cn/yjz/ytm_/xw/202210/t20221024_6538513.html', col: '#7FA58A' },
]

// ── Components ─────────────────────────────────────────────────

function ArticleCardXHS({ article, selected, onClick }: {
  article: typeof ARTICLES[0]; selected: boolean; onClick: () => void
}) {
  return (
    <div
      onClick={onClick}
      style={{
        borderRadius: 22, overflow: 'hidden', cursor: 'pointer',
        background: 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        border: selected ? `2px solid ${article.tagCol}` : '1.5px solid rgba(255,255,255,0.88)',
        boxShadow: selected
          ? `0 12px 40px ${article.tagCol}30, 0 4px 16px rgba(0,0,0,0.08)`
          : '0 4px 20px rgba(120,150,200,0.10)',
        transform: selected ? 'translateY(-3px)' : 'translateY(0)',
        transition: 'all 0.28s cubic-bezier(.22,.68,0,1.2)',
        breakInside: 'avoid',
      }}
    >
      {/* Visual Header */}
      <div style={{
        height: 178, background: article.gradient,
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: article.deco[0] }} />
        <div style={{ position: 'absolute', bottom: -24, left: -24, width: 110, height: 110, borderRadius: '50%', background: article.deco[1] }} />
        <div style={{ position: 'absolute', top: 22, left: 18, width: 36, height: 36, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.22)' }} />
        <div style={{ position: 'absolute', bottom: 18, right: 22, width: 20, height: 20, borderRadius: '50%', border: '1.5px solid rgba(255,255,255,0.18)' }} />
        <div style={{ fontSize: 58, position: 'relative', zIndex: 1, filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.18))' }}>
          {article.emoji}
        </div>
        {selected && (
          <div style={{ position: 'absolute', top: 12, right: 12, width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>✓</div>
        )}
      </div>

      {/* Text */}
      <div style={{ padding: '15px 18px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 }}>
          <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 50, background: `${article.tagCol}15`, color: article.tagCol, fontWeight: 600 }}>{article.tag}</span>
          <span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 300 }}>{article.time}</span>
        </div>
        <div style={{
          fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 7, lineHeight: 1.45,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
        }}>{article.title}</div>
        <div style={{
          fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 12
        }}>{article.summary}</div>
        <div style={{ fontSize: 12, color: article.tagCol, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
          {selected ? '收起内容 ↑' : '展开阅读 →'}
        </div>
      </div>
    </div>
  )
}

function ArticleReader({ article, onClose }: { article: typeof ARTICLES[0]; onClose: () => void }) {
  return (
    <div className="fade-in" style={{
      gridColumn: '1 / -1', borderRadius: 24, overflow: 'hidden',
      background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
      border: `1.5px solid ${article.tagCol}30`,
      boxShadow: `0 16px 56px ${article.tagCol}18`,
    }}>
      {/* Reader header */}
      <div style={{ padding: '22px 28px 18px', background: article.gradient, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 50, background: 'rgba(255,255,255,0.25)', color: 'white', fontWeight: 600, backdropFilter: 'blur(8px)' }}>{article.tag}</span>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: 300 }}>{article.time}阅读</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'white', lineHeight: 1.4, maxWidth: 600, textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>{article.title}</div>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(8px)', borderRadius: 50, width: 34, height: 34, cursor: 'pointer', fontSize: 14, color: 'white', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '28px 32px 36px', columnCount: 1 }}>
        {article.sections.map((s, i) => (
          <div key={i} style={{ marginBottom: 26 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 3, height: 17, borderRadius: 2, background: article.tagCol, flexShrink: 0 }} />
              {s.heading}
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.92, whiteSpace: 'pre-line', paddingLeft: 11 }}>{s.body}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function VideoCard({ video }: { video: typeof VIDEOS[0] }) {
  const [playing, setPlaying] = useState(false)
  return (
    <div style={{
      borderRadius: 20, overflow: 'hidden',
      background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      border: '1.5px solid rgba(255,255,255,0.88)',
      boxShadow: '0 4px 20px rgba(120,150,200,0.10)',
      transition: 'all 0.25s',
    }}>
      <div
        style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: 'rgba(100,130,180,0.06)', cursor: playing ? 'default' : 'pointer' }}
        onClick={() => !playing && setPlaying(true)}
      >
        {playing ? (
          <iframe
            src={video.bili ? `${video.embedUrl}&danmaku=0` : `${video.embedUrl}?autoplay=1&rel=0`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen scrolling="no"
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
        ) : (
          <div style={{
            position: 'absolute', inset: 0,
            background: video.bili
              ? 'linear-gradient(160deg, rgba(0,161,214,0.08), rgba(0,161,214,0.14))'
              : 'linear-gradient(160deg, rgba(120,150,200,0.10), rgba(100,130,180,0.16))',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12,
          }}>
            <div style={{ width: 58, height: 58, borderRadius: '50%', background: 'rgba(255,255,255,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 28px rgba(100,130,200,0.20)' }}>
              <div style={{ width: 0, height: 0, borderTop: '11px solid transparent', borderBottom: '11px solid transparent', borderLeft: `18px solid ${video.sourceCol}`, marginLeft: 3 }} />
            </div>
            <span style={{ fontSize: 11, color: 'rgba(120,150,200,0.7)', fontWeight: 400 }}>点击播放</span>
          </div>
        )}

        {/* Source badge on thumbnail */}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, pointerEvents: 'none' }}>
          <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 50, background: `${video.sourceCol}`, color: 'white', fontWeight: 600, backdropFilter: 'blur(8px)' }}>{video.source}</span>
          <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 50, background: video.tagCol, color: video.sourceCol, fontWeight: 500, backdropFilter: 'blur(8px)' }}>{video.tag}</span>
        </div>
      </div>

      <div style={{ padding: '15px 18px 18px' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 6, lineHeight: 1.4 }}>{video.title}</div>
        <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.65 }}>{video.desc}</div>
      </div>
    </div>
  )
}

function RefSection({ section }: { section: typeof REFS[0] }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{ width: 4, height: 18, borderRadius: 2, background: section.col }} />
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{section.category}</div>
        <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 50, background: `${section.col}14`, color: section.col, fontWeight: 500 }}>{section.items.length}篇</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingLeft: 14, borderLeft: `2px solid ${section.col}18` }}>
        {section.items.map((ref, i) => (
          <div key={i} style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.85)' }}>
            <div style={{ fontSize: 12.5, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.75 }}>
              <span style={{ color: 'var(--text)', fontWeight: 600 }}>{ref.authors}</span>
              {' '}({ref.year}).{' '}
              <span style={{ fontStyle: 'italic' }}>{ref.title}</span>
              {' '}{ref.journal}
            </div>
            {ref.doi && (
              <a href={ref.doi} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 11, color: section.col, marginTop: 6, display: 'inline-block', textDecoration: 'none', fontWeight: 500 }}>
                查看原文 ↗
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'articles', label: '认知科学', emoji: '📝' },
  { id: 'videos', label: '视频讲解', emoji: '▶️' },
  { id: 'references', label: '学术文献', emoji: '📚' },
]

export default function SciencePage() {
  const [tab, setTab] = useState<Tab>('articles')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedArticle = ARTICLES.find(a => a.id === selectedId) || null

  const handleCardClick = (id: string) => {
    setSelectedId(prev => prev === id ? null : id)
  }

  return (
    <div style={{ padding: '36px 40px', maxWidth: 1100, margin: '0 auto' }}>

      {/* Page Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4, letterSpacing: -0.5 }}>认知科学科普</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 300 }}>了解注意力、记忆与大脑可塑性背后的科学原理</div>
      </div>

      {/* Tab Bar */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 28, padding: '5px', background: 'rgba(160,180,200,0.08)', borderRadius: 18, width: 'fit-content' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); setSelectedId(null) }} style={{
            padding: '9px 20px', borderRadius: 14, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
            fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
            background: tab === t.id ? 'rgba(255,255,255,0.90)' : 'transparent',
            color: tab === t.id ? 'var(--sage)' : 'var(--text3)',
            boxShadow: tab === t.id ? '0 2px 10px rgba(120,150,200,0.14)' : 'none',
          }}>
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* ── Articles Tab (XHS style) ── */}
      {tab === 'articles' && (
        <div className="fade-in">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, alignItems: 'start' }}>
            {ARTICLES.map(a => (
              <ArticleCardXHS
                key={a.id}
                article={a}
                selected={selectedId === a.id}
                onClick={() => handleCardClick(a.id)}
              />
            ))}
            {/* Reader panel spans full width when a card is selected */}
            {selectedArticle && (
              <ArticleReader article={selectedArticle} onClose={() => setSelectedId(null)} />
            )}
          </div>
        </div>
      )}

      {/* ── Videos Tab ── */}
      {tab === 'videos' && (
        <div className="fade-in">
          <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12, color: '#00A1D6', padding: '7px 13px', borderRadius: 10, background: 'rgba(0,161,214,0.08)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#00A1D6', display: 'inline-block' }} />
              Bilibili 国内直接可用
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', padding: '7px 13px', borderRadius: 10, background: 'rgba(160,180,200,0.08)' }}>
              TED 视频需要访问 YouTube
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 18 }}>
            {VIDEOS.map(v => <VideoCard key={v.id} video={v} />)}
          </div>
        </div>
      )}

      {/* ── References Tab ── */}
      {tab === 'references' && (
        <div className="fade-in">
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 24, padding: '10px 14px', borderRadius: 12, background: 'rgba(160,180,200,0.08)', display: 'inline-block' }}>
            📖 收录心流岛核心参考文献，均来自同行评审学术期刊及权威会议
          </div>
          {REFS.map((s, i) => <RefSection key={i} section={s} />)}

          {/* 延伸阅读 */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 4, height: 18, borderRadius: 2, background: 'var(--mist)' }} />
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>延伸阅读</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingLeft: 14, borderLeft: '2px solid rgba(160,180,200,0.15)' }}>
              {FURTHER_READING.map((item, i) => (
                <a key={i} href={item.href} target="_blank" rel="noopener noreferrer"
                  style={{ padding: '14px 18px', borderRadius: 14, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none' }}>
                  <div style={{ width: 34, height: 34, borderRadius: 11, background: `${item.col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0 }}>🔗</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300 }}>{item.desc}</div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text3)', flexShrink: 0 }}>↗</div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
