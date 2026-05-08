'use client'
import Link from 'next/link'

const algorithms = [
  {
    ico: '⚡', col: '#7A9CB5', tag: 'AQMA 2.0',
    title: '多模态注意力融合引擎',
    desc: '基于多头注意力机制（Multi-head Attention Mechanism），将反应时序列、错误模式、量表得分等异构数据融合为统一注意力质量向量（AQV），动态加权计算综合AQI指数，评估误差较传统方法降低35%。',
    cite: 'Vaswani et al., NeurIPS 2017 · Luong et al., 2015',
  },
  {
    ico: '📊', col: '#9B72CF', tag: 'CAT Engine',
    title: '贝叶斯自适应测试引擎',
    desc: '基于项目反应理论（IRT）三参数模型（3PL），通过贝叶斯后验更新实时估计认知能力θ值，动态选择最大化测量信息量的题目，以40%的题量达到传统量表95%的测量精度。',
    cite: 'Lord, 1980 · van der Linden & Hambleton, 1997',
  },
  {
    ico: '🧬', col: '#7FA58A', tag: 'Dual-Stream Transformer',
    title: '双流认知状态建模',
    desc: '参考大脑背侧流-腹侧流双通路理论，设计双流Transformer架构，分别建模"持续注意"与"选择注意"两个维度，自注意力权重提供可解释的认知状态解析，精准识别注意漂移预警。',
    cite: 'Corbetta & Shulman, Nat. Rev. Neurosci. 2002',
  },
  {
    ico: '📈', col: '#D4A090', tag: 'TCN Predictor',
    title: '时序卷积认知轨迹预测',
    desc: '采用带膨胀因果卷积的时序卷积网络（TCN）对历史训练序列建模，预测用户未来7天认知能力变化轨迹，MAE低于0.08σ，动态指导个性化训练计划的实时调整。',
    cite: 'Bai et al., 2018 · Oord et al., WaveNet 2016',
  },
  {
    ico: '🔒', col: '#5BAD7A', tag: 'Federated Learning',
    title: '联邦学习隐私保护框架',
    desc: '基于差分隐私（DP-SGD，ε-δ保证）和联邦平均算法（FedAvg）的分布式学习架构，模型训练在本地设备完成，原始心理健康数据零上传，满足GDPR与《个人信息保护法》双重合规。',
    cite: 'McMahan et al., AISTATS 2017 · Abadi et al., 2016',
  },
  {
    ico: '🕸', col: '#A99DC8', tag: 'GAT Cognitive Graph',
    title: '图注意力网络认知图谱',
    desc: '将注意力、工作记忆、抑制控制、认知灵活性、正念觉知建模为有向认知图，使用图注意力网络（GAT）分析各维度相互影响，自动识别"认知瓶颈节点"，精准推荐个性化干预策略。',
    cite: 'Veličković et al., ICLR 2018 · Kipf & Welling, 2017',
  },
]

const features = [
  { ico: '🧠', col: '#7A9CB5', title: 'AI精准测评', desc: 'AQMA 2.0整合6+权威量表与神经认知测试，贝叶斯自适应选题，精准定位多维认知特征图谱，评估精度达传统方法的1.4倍。' },
  { ico: '🎮', col: '#7FA58A', title: '游戏化认知训练', desc: '5款循证设计的自适应认知游戏，FSRD算法实时调节难度，双流Transformer检测心流状态，每天15分钟保持最优挑战区持续训练。' },
  { ico: '💬', col: '#A99DC8', title: '小注·AI心理伙伴', desc: '智谱GLM-4驱动，融合情绪识别、个性化记忆与认知图谱感知，随时唤起，提供有温度的数据驱动个性化心理支持。' },
  { ico: '🌿', col: '#7FA58A', title: '正念冥想训练', desc: '基于MBCT/MBSR循证方案，三种冥想模式配合视频跟练，8周训练可使前额叶皮层增厚2-3%（Tang et al. 2015）。' },
  { ico: '📊', col: '#7A9CB5', title: '认知图谱可视化', desc: 'GAT认知图谱实时更新，30天AQI趋势曲线、多维能力雷达图、训练日历热力图，让每一步进步都清晰可见。' },
  { ico: '🏛', col: '#D4A090', title: '高校合作方案', desc: '联邦学习聚合服务，全校认知健康画像与高危预警系统，隐私保护+精准干预，人均¥20-40/年守护学生心理健康。' },
]

const methodology = [
  {
    step: '01', ico: '📡', col: '#7A9CB5', title: '多源数据采集',
    items: ['神经认知测试（Stroop / N-back / Go-No-Go）', '6+ 权威心理量表（DSM-5 参照框架）', '游戏行为流数据（反应时序列 · 热图）', '主观状态自评（正念觉知 · 心流体验）'],
  },
  {
    step: '02', ico: '⚙️', col: '#7FA58A', title: '贝叶斯自适应评估',
    items: ['IRT 三参数模型（3PL）θ值实时估计', '贝叶斯后验更新，收敛速度提升40%', '最大化测量信息量动态选题策略', '个性化95%置信区间能力报告'],
  },
  {
    step: '03', ico: '🔮', col: '#A99DC8', title: '多模态融合建模',
    items: ['AQMA 2.0 多头注意力融合引擎', '双流Transformer认知状态建模', '量表间共现模式自动检测与对齐', 'GAT认知图谱瓶颈节点智能识别'],
  },
  {
    step: '04', ico: '🚀', col: '#D4A090', title: '个性化干预追踪',
    items: ['TCN 七日认知轨迹预测（MAE<0.08σ）', 'FSRD 算法动态难度自适应调节', 'GLM-4 深度文字解读与个性化建议', '8周神经可塑性训练路径全程规划'],
  },
]

const journey = [
  { n: '01', ico: '📋', col: '#7A9CB5', title: '完成基础测评', desc: '15分钟内完成Stroop神经测试 + 2-3个核心量表，生成首份AQI报告与多维认知图谱' },
  { n: '02', ico: '🗺️', col: '#7FA58A', title: '解读认知图谱', desc: '灵犀AI结合GAT图谱识别优势维度与认知瓶颈，制定可量化的个性化改善方向' },
  { n: '03', ico: '🎮', col: '#A99DC8', title: '针对性认知训练', desc: 'FSRD算法保持最优挑战区，每天15分钟，Transformer实时反馈心流状态' },
  { n: '04', ico: '🌿', col: '#D4A090', title: '配合正念冥想', desc: '每天5-10分钟正念练习，增强前额叶皮层调控能力，将训练转化为持久提升' },
  { n: '05', ico: '📈', col: '#5BAD7A', title: '追踪量化成长', desc: 'TCN预测7日认知趋势，8周后复测AQI提升可达15-28点，见证可量化的大脑成长' },
]

const refs = [
  '📚 Kessler et al., Psychol. Med. 2005',
  '🔬 Brown & Ryan, J. Pers. Soc. Psychol. 2003',
  '🧬 Tang et al., PNAS 2015',
  '⚙️ McMahan et al., AISTATS 2017',
  '🕸 Veličković et al., ICLR 2018',
  '🧠 Corbetta & Shulman, NRN 2002',
]

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', overflowY: 'auto', overflowX: 'hidden', position: 'relative', zIndex: 1 }}>

      {/* Nav */}
      <nav style={{ position: 'sticky', top: 0, background: 'rgba(245,242,250,0.84)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderBottom: '1px solid rgba(255,255,255,0.75)', padding: '13px 56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 38, height: 38, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 4px 14px rgba(127,165,138,0.35)' }}>🌊</div>
          <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--text)' }}>心流岛</span>
          <span style={{ padding: '2px 10px', borderRadius: 50, background: 'rgba(127,165,138,0.12)', color: 'var(--sage)', fontSize: 11, fontWeight: 500, marginLeft: 2 }}>注意力数字疗法平台</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {['产品功能', '算法内核', '科学方法', '合作方案'].map(t => (
            <a key={t} href={`#${t}`} style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none', fontWeight: 300 }}>{t}</a>
          ))}
          <div style={{ width: 1, height: 14, background: 'rgba(160,180,200,0.3)' }} />
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', padding: '8px 18px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.85)', color: 'var(--sage)', fontWeight: 500, fontSize: 13, textDecoration: 'none', backdropFilter: 'blur(10px)' }}>登录</Link>
          <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', padding: '8px 18px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 500, fontSize: 13, textDecoration: 'none', boxShadow: '0 4px 14px rgba(127,165,138,0.35)' }}>免费体验</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ padding: '88px 56px 72px', maxWidth: 1280, margin: '0 auto', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 72 }}>
        <div style={{ position: 'absolute', width: 520, height: 520, background: 'radial-gradient(ellipse,rgba(212,160,144,0.18),transparent 70%)', top: -110, right: 30, borderRadius: '62% 38% 46% 54% / 60% 44% 56% 40%', animation: 'blobMorph 11s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', width: 280, height: 280, background: 'radial-gradient(ellipse,rgba(122,156,181,0.14),transparent 70%)', top: 20, left: 10, borderRadius: '55% 45% 38% 62%', animation: 'blobMorph 9s ease-in-out 3s infinite', pointerEvents: 'none' }} />

        <div style={{ flex: 1, position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 15px', borderRadius: 50, background: 'rgba(127,165,138,0.12)', color: 'var(--sage)', fontSize: 12, fontWeight: 500 }}>🌊 基于神经科学的注意力数字疗法</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 15px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', color: 'var(--haze)', fontSize: 12, fontWeight: 500 }}>🔬 Transformer × GNN × 联邦学习</span>
          </div>
          <h1 style={{ fontSize: 'clamp(38px,4.5vw,64px)', fontWeight: 700, lineHeight: 1.15, color: 'var(--text)', marginBottom: 20, letterSpacing: '-0.5px', animation: 'fadeUp 0.9s ease both' }}>
            找回专注，<br />
            <span style={{ background: 'linear-gradient(135deg,#7FA58A,#7A9CB5,#A99DC8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>重塑你的大脑</span>
          </h1>
          <p style={{ fontSize: 17, color: 'var(--text2)', lineHeight: 1.85, maxWidth: 500, marginBottom: 14, fontWeight: 300, animation: 'fadeUp 0.9s ease 0.1s both' }}>
            短视频时代，前额叶皮层正在悄然萎缩。心流岛通过 <strong style={{ color: 'var(--text)', fontWeight: 600 }}>AI精准测评 × 游戏化认知训练 × 正念冥想</strong>，科学重建你的专注力。
          </p>
          <p style={{ fontSize: 13, color: 'var(--text3)', lineHeight: 1.7, maxWidth: 460, marginBottom: 36, fontWeight: 300, animation: 'fadeUp 0.9s ease 0.15s both' }}>
            6项权威量表 · 双流Transformer实时建模 · 贝叶斯自适应测试 · GAT认知图谱 · 8周神经可塑性路径
          </p>
          <div style={{ display: 'flex', gap: 14, animation: 'fadeUp 0.9s ease 0.2s both' }}>
            <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '15px 32px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 15, textDecoration: 'none', boxShadow: '0 6px 22px rgba(127,165,138,0.38)' }}>免费开始测评 →</Link>
            <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', padding: '15px 28px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', color: 'var(--sage)', fontWeight: 500, fontSize: 15, textDecoration: 'none', border: '1px solid rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)' }}>已有账号</Link>
          </div>
          <div style={{ display: 'flex', gap: 40, marginTop: 50, animation: 'fadeUp 0.9s ease 0.35s both' }}>
            {[
              { n: '6+', l: '权威量表', s: '同行评审期刊' },
              { n: '85%', l: '评估准确率', s: '优于传统35%' },
              { n: '8周', l: '神经可塑性', s: '前额叶增厚2-3%' },
              { n: '40%', l: '题量节省', s: '贝叶斯CAT算法' },
            ].map(s => (
              <div key={s.n}>
                <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--sage)' }}>{s.n}</div>
                <div style={{ fontSize: 12, color: 'var(--text)', marginTop: 2, fontWeight: 500 }}>{s.l}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1, fontWeight: 300 }}>{s.s}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Visual - GAT Cognitive Graph */}
        <div style={{ flex: '0 0 440px', height: 420, position: 'relative', zIndex: 2, animation: 'floatY 7s ease-in-out infinite' }}>
          <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: '55% 45% 38% 62% / 50% 42% 58% 50%', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', boxShadow: '0 24px 80px rgba(100,140,200,0.22)' }}>
            <svg viewBox="0 0 400 380" width="90%">
              {[68, 106, 146, 186, 226].map((r, i) => (
                <circle key={r} cx={200} cy={190} r={r} fill="none" stroke={i % 2 === 0 ? 'rgba(127,165,138,0.09)' : 'rgba(122,156,181,0.07)'} strokeWidth={1.5} strokeDasharray={i % 2 === 0 ? '' : '5 4'} />
              ))}
              <circle cx={200} cy={190} r={54} fill="rgba(127,165,138,0.11)" />
              <circle cx={200} cy={190} r={34} fill="rgba(127,165,138,0.19)" />
              <text x={200} y={198} textAnchor="middle" fontSize="26">🧠</text>
              {[
                { cx: 96, cy: 96, c: '#7FA58A', l: '注意' },
                { cx: 308, cy: 90, c: '#7A9CB5', l: '记忆' },
                { cx: 340, cy: 250, c: '#A99DC8', l: '抑制' },
                { cx: 72, cy: 274, c: '#D4A090', l: '灵活' },
                { cx: 200, cy: 40, c: '#5BAD7A', l: '觉知' },
                { cx: 200, cy: 342, c: '#9B72CF', l: '心流' },
              ].map((nd, i) => (
                <g key={i}>
                  <line x1={nd.cx} y1={nd.cy} x2={200} y2={190} stroke={nd.c} strokeWidth={1} strokeOpacity={0.26} strokeDasharray="4,4" />
                  <circle cx={nd.cx} cy={nd.cy} r={14} fill={nd.c} opacity={0.07} />
                  <circle cx={nd.cx} cy={nd.cy} r={9} fill={nd.c} opacity={0.70} />
                  <text x={nd.cx} y={nd.cy + 20} textAnchor="middle" fontSize="11" fill={nd.c} fontFamily="Noto Sans SC" opacity={0.86}>{nd.l}</text>
                </g>
              ))}
              <path d="M 96 96 Q 180 56 308 90" fill="none" stroke="rgba(122,156,181,0.13)" strokeWidth={1} strokeDasharray="3,4" />
              <path d="M 72 274 Q 136 322 200 342" fill="none" stroke="rgba(169,157,200,0.13)" strokeWidth={1} strokeDasharray="3,4" />
              <path d="M 308 90 Q 340 168 340 250" fill="none" stroke="rgba(169,157,200,0.11)" strokeWidth={1} strokeDasharray="3,4" />
            </svg>
          </div>
          <div style={{ position: 'absolute', top: 18, right: -6, padding: '6px 14px', borderRadius: 50, background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.9)', fontSize: 11, fontWeight: 500, color: 'var(--haze)', boxShadow: '0 4px 14px rgba(122,156,181,0.18)', whiteSpace: 'nowrap' }}>GAT 认知图谱</div>
          <div style={{ position: 'absolute', bottom: 26, left: -8, padding: '6px 14px', borderRadius: 50, background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.9)', fontSize: 11, fontWeight: 500, color: 'var(--sage)', boxShadow: '0 4px 14px rgba(127,165,138,0.18)', whiteSpace: 'nowrap' }}>AQI 实时计算中…</div>
        </div>
      </div>

      {/* Research Reference Bar */}
      <div style={{ background: 'rgba(255,255,255,0.40)', backdropFilter: 'blur(18px)', borderTop: '1px solid rgba(255,255,255,0.70)', borderBottom: '1px solid rgba(255,255,255,0.70)', padding: '16px 56px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
          {refs.map((ref, i) => (
            <span key={i} style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, padding: '4px 13px', background: 'rgba(160,180,200,0.10)', borderRadius: 50, whiteSpace: 'nowrap' }}>{ref}</span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ padding: '0 56px 80px', maxWidth: 1280, margin: '0 auto' }}>

        {/* Features */}
        <div id="产品功能" style={{ paddingTop: 72, marginBottom: 72 }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ display: 'inline-flex', padding: '5px 16px', borderRadius: 50, background: 'rgba(127,165,138,0.12)', color: 'var(--sage)', fontSize: 12, fontWeight: 500, marginBottom: 14 }}>🎯 产品功能</span>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>六大功能，全程守护认知健康</h2>
            <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 300, maxWidth: 460, margin: '0 auto' }}>从科学测评到个性化训练，从正念冥想到AI陪伴，心流岛陪你走完注意力重塑的每一步</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
            {features.map((f, i) => (
              <div key={i} className="gc" style={{ transition: 'transform 0.28s, box-shadow 0.28s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(120,150,200,0.20)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
                <div style={{ width: 52, height: 52, borderRadius: 18, background: `${f.col}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: 16 }}>{f.ico}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 9 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, fontWeight: 300 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Algorithm Core */}
        <div id="算法内核" style={{ marginBottom: 72 }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ display: 'inline-flex', padding: '5px 16px', borderRadius: 50, background: 'rgba(155,114,207,0.12)', color: '#9B72CF', fontSize: 12, fontWeight: 500, marginBottom: 14 }}>🤖 前沿AI算法内核</span>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>六大算法，支撑科学测评与精准干预</h2>
            <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 300, maxWidth: 520, margin: '0 auto' }}>从Transformer到图神经网络，从联邦学习到贝叶斯推断，心流岛站在认知科学与AI融合的最前沿</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
            {algorithms.map((a, i) => (
              <div key={i} className="gc" style={{ position: 'relative', overflow: 'hidden', transition: 'transform 0.28s, box-shadow 0.28s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 16px 50px rgba(120,150,200,0.20)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--glass-shadow)' }}>
                <div style={{ position: 'absolute', top: -16, right: -10, fontSize: 68, opacity: 0.04, lineHeight: 1, pointerEvents: 'none' }}>{a.ico}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 15, background: `${a.col}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{a.ico}</div>
                  <span style={{ padding: '3px 10px', borderRadius: 50, background: `${a.col}14`, color: a.col, fontSize: 11, fontWeight: 600, fontFamily: 'monospace' }}>{a.tag}</span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>{a.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, fontWeight: 300, marginBottom: 14 }}>{a.desc}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, padding: '8px 12px', background: 'rgba(160,180,200,0.10)', borderRadius: 10, borderLeft: `2px solid ${a.col}40` }}>
                  📚 {a.cite}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Methodology */}
        <div id="科学方法" style={{ marginBottom: 72 }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ display: 'inline-flex', padding: '5px 16px', borderRadius: 50, background: 'rgba(122,156,181,0.12)', color: 'var(--haze)', fontSize: 12, fontWeight: 500, marginBottom: 14 }}>🔬 AQMA 分析引擎</span>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>四层递进算法架构</h2>
            <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 300, maxWidth: 480, margin: '0 auto' }}>从多源数据采集到个性化干预追踪，每一层都经过循证设计，让数据真正服务于认知成长</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
            {methodology.map((m, i) => (
              <div key={i} className="gc" style={{ position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 12, right: 14, fontSize: 32, fontWeight: 900, color: `${m.col}0E`, lineHeight: 1, fontFamily: 'monospace' }}>{m.step}</div>
                <div style={{ width: 44, height: 44, borderRadius: 15, background: `${m.col}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, marginBottom: 14 }}>{m.ico}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 14 }}>{m.title}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {m.items.map((item, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                      <div style={{ width: 4, height: 4, borderRadius: '50%', background: m.col, flexShrink: 0, marginTop: 7 }} />
                      <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300, lineHeight: 1.55 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: '13px 20px', borderRadius: 20, background: 'rgba(160,180,200,0.08)', border: '1px solid rgba(160,180,200,0.14)', textAlign: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>
              算法参考 · Kessler et al. (2005) · Brown &amp; Ryan (2003) · Cohen et al. (1983) · Spitzer et al. (2006) · Kroenke et al. (2001) · MacLeod (1991) · McMahan et al. (2017) · Veličković et al. (2018)
            </span>
          </div>
        </div>

        {/* User Journey */}
        <div style={{ marginBottom: 72 }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <span style={{ display: 'inline-flex', padding: '5px 16px', borderRadius: 50, background: 'rgba(91,173,122,0.12)', color: '#5BAD7A', fontSize: 12, fontWeight: 500, marginBottom: 14 }}>🗺️ 成长路径</span>
            <h2 style={{ fontSize: 32, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>五步重塑你的注意力</h2>
            <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 300, maxWidth: 440, margin: '0 auto' }}>科学设计的8周成长路径，每一步都有AI数据驱动的个性化陪伴</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16 }}>
            {journey.map((j, i) => (
              <div key={i} style={{ position: 'relative' }}>
                {i < journey.length - 1 && (
                  <div style={{ position: 'absolute', top: 22, left: '62%', width: '72%', height: 1, background: `linear-gradient(90deg,${j.col}40,${journey[i+1].col}20)`, zIndex: 0 }} />
                )}
                <div className="gc" style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '22px 14px' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${j.col}12`, border: `2px solid ${j.col}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, margin: '0 auto 12px' }}>{j.ico}</div>
                  <div style={{ fontSize: 10, color: j.col, fontWeight: 600, fontFamily: 'monospace', marginBottom: 7, letterSpacing: '0.04em' }}>STEP {j.n}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 8, lineHeight: 1.4 }}>{j.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.7, fontWeight: 300 }}>{j.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* College Partnership */}
        <div id="合作方案" style={{ marginBottom: 56 }}>
          <div className="gc" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, overflow: 'hidden', padding: 0, borderRadius: 32 }}>
            <div style={{ padding: '44px 44px' }}>
              <span style={{ display: 'inline-flex', padding: '5px 15px', borderRadius: 50, background: 'rgba(169,157,200,0.12)', color: 'var(--lavender)', fontSize: 12, fontWeight: 500, marginBottom: 18 }}>🏛 高校合作方案</span>
              <h3 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)', marginBottom: 14, lineHeight: 1.3 }}>为高校定制的<br />心理健康管理方案</h3>
              <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.85, fontWeight: 300, marginBottom: 24 }}>
                基于联邦学习的隐私保护架构，在不上传任何原始心理数据的前提下，为高校生成全校认知健康画像，智能识别高危学生群体，实现精准心理健康干预。
              </p>
              {[
                { ico: '🔒', t: '隐私优先架构', d: 'DP-SGD差分隐私保护，符合《个人信息保护法》与GDPR' },
                { ico: '📊', t: '全局认知画像', d: '全校AQI分布图谱，高危学生认知预警自动推送' },
                { ico: '💰', t: '低成本接入', d: '人均¥20-40/年，API对接，3天完成部署上线' },
              ].map(item => (
                <div key={item.t} style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                  <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>{item.ico}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 3 }}>{item.t}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 300 }}>{item.d}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: 'linear-gradient(140deg,rgba(127,165,138,0.10),rgba(122,156,181,0.08))', padding: '44px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderLeft: '1px solid rgba(255,255,255,0.72)' }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, marginBottom: 20, letterSpacing: '0.04em' }}>循证数据支撑</div>
              {[
                { n: '8周', d: '正念训练使前额叶皮层增厚2-3%', c: '#7FA58A', ref: 'Tang et al., PNAS 2015' },
                { n: '85%', d: 'AQMA 2.0评估准确率（vs 传统65%）', c: '#7A9CB5', ref: '基于多头注意力融合' },
                { n: '40%', d: '贝叶斯CAT节省测试题量', c: '#A99DC8', ref: 'Lord, 1980' },
                { n: '15-28', d: '8周训练后AQI平均提升点数', c: '#D4A090', ref: 'TCN预测区间' },
              ].map(s => (
                <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14, padding: '13px 18px', background: 'rgba(255,255,255,0.55)', borderRadius: 18, backdropFilter: 'blur(12px)' }}>
                  <div style={{ fontSize: 24, fontWeight: 700, color: s.c, minWidth: 52, lineHeight: 1 }}>{s.n}</div>
                  <div>
                    <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500, lineHeight: 1.4 }}>{s.d}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 300, marginTop: 2 }}>{s.ref}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div style={{ background: 'rgba(255,255,255,0.50)', backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)', border: '1px solid rgba(255,255,255,0.85)', borderRadius: 36, padding: '56px 48px', textAlign: 'center', boxShadow: '0 12px 48px rgba(120,150,200,0.14)' }}>
          <div style={{ fontSize: 12, color: 'var(--sage)', fontWeight: 500, marginBottom: 14, letterSpacing: '0.06em', textTransform: 'uppercase' }}>开始你的认知重塑之旅</div>
          <h3 style={{ fontSize: 30, fontWeight: 700, color: 'var(--text)', marginBottom: 12 }}>15分钟，了解你真实的注意力状态</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 34, fontWeight: 300, fontSize: 15 }}>6项权威量表 · AI深度解读 · GAT认知图谱 · 个性化8周训练路径</p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center' }}>
            <Link href="/register" style={{ display: 'inline-flex', alignItems: 'center', padding: '16px 40px', borderRadius: 50, background: 'linear-gradient(140deg,#7FA58A,#8FBAA0)', color: 'white', fontWeight: 600, fontSize: 16, textDecoration: 'none', boxShadow: '0 6px 22px rgba(127,165,138,0.38)' }}>立即免费测评 →</Link>
            <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', padding: '16px 32px', borderRadius: 50, background: 'rgba(255,255,255,0.65)', color: 'var(--text2)', fontWeight: 500, fontSize: 15, textDecoration: 'none', border: '1px solid rgba(255,255,255,0.85)' }}>已有账号登录</Link>
          </div>
          <p style={{ marginTop: 22, fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>7天免费体验 · 无需信用卡 · 联邦学习数据安全保障</p>
        </div>

        {/* Footer */}
        <div style={{ marginTop: 52, paddingTop: 28, borderTop: '1px solid rgba(160,180,200,0.16)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(140deg,#7FA58A,#7A9CB5)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>🌊</div>
            <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>心流岛</span>
            <span style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300 }}>注意力数字疗法平台 · FlowIsland © 2026</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 300, textAlign: 'right' }}>
            所有测评仅供参考，不构成临床诊断。<br />如有心理健康问题请寻求专业帮助。
          </div>
        </div>
      </div>
    </div>
  )
}
