export type FinishId = 'obsidian' | 'silver' | 'gold';

export interface FinishOption {
  id: FinishId;
  name: string;
  englishName: string;
  tagline: string;
  description: string;
  materialNote: string;
  swatchHex: string;
  swatchRingHex: string;
  image: string;
  imageAlt: string;
  envBg: string;
  envGlow: string;
  isLight: boolean;
  engravingColor: string;
  sku: string;
}

export const PRODUCT_PRICE = 3299;
export const CARE_PLUS_PRICE = 399;

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'obsidian',
    name: '曜石黑',
    englishName: 'Obsidian Black',
    tagline: '深邃内敛，如消声室般的静谧秩序。',
    description:
      '采用微珠喷砂三级阳极氧化工艺，将航空级 6061 铝合金打磨出近乎无反光的丝绒哑光质感。耳罩外环经钻石刀具单次精切，勾勒出极细暗香槟金轮廓。',
    materialNote: '阳极氧化哑光黑铝合金 · 深炭黑头层小羊皮耳罩',
    swatchHex: '#18181B',
    swatchRingHex: '#C8AA82',
    image: './images/finish-obsidian.png',
    imageAlt: 'AERIS ONE 曜石黑无线主动降噪头戴式耳机',
    envBg: '#0B0B0C',
    envGlow: 'rgba(200, 170, 130, 0.14)',
    isLight: false,
    engravingColor: 'rgba(232, 212, 183, 0.85)',
    sku: 'AR1-OB-2026',
  },
  {
    id: 'silver',
    name: '月光银',
    englishName: 'Lunar Silver',
    tagline: '冷冽纯净，还原金属与建筑的本来面貌。',
    description:
      '保留铝合金最原始的冷白光泽，经精细拉丝与防指纹镀膜处理，随光线角度折射出柔和的丝绸纹理。搭配浅云灰微孔记忆海绵耳罩，轻盈而克制。',
    materialNote: '拉丝本色银航空铝合金 · 浅云灰透气蛋白皮耳罩',
    swatchHex: '#DCE1E8',
    swatchRingHex: '#64748B',
    image: './images/finish-silver.png',
    imageAlt: 'AERIS ONE 月光银无线主动降噪头戴式耳机',
    envBg: '#E8EBEF',
    envGlow: 'rgba(255, 255, 255, 0.72)',
    isLight: true,
    engravingColor: 'rgba(48, 54, 64, 0.78)',
    sku: 'AR1-LS-2026',
  },
  {
    id: 'gold',
    name: '沙丘金',
    englishName: 'Dune Gold',
    tagline: '温润克制，如暮色掠过极简金属雕塑。',
    description:
      '剔除浮夸的高光金色，调配出低饱和度暖香槟沙金氧化层。配以天然暖沙驼色软羊皮与拉丝 Y 型悬臂，在温润与工业锋利之间取得微妙平衡。',
    materialNote: '暖香槟沙金阳极氧化铝 · 暖沙驼色小羊皮耳罩',
    swatchHex: '#C2A378',
    swatchRingHex: '#F0DFC2',
    image: './images/finish-gold.png',
    imageAlt: 'AERIS ONE 沙丘金无线主动降噪头戴式耳机',
    envBg: '#191511',
    envGlow: 'rgba(200, 170, 130, 0.22)',
    isLight: false,
    engravingColor: 'rgba(246, 226, 194, 0.88)',
    sku: 'AR1-DG-2026',
  },
];

export interface CraftChapter {
  id: string;
  index: string;
  englishLabel: string;
  title: string;
  body: string;
  metric: string;
  metricLabel: string;
  image: string;
  imageAlt: string;
}

export const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: 'cnc-shell',
    index: '01',
    englishLabel: 'CNC ALUMINUM SHELL',
    title: '整块航空级铝合金，一体精铣成型。',
    body: '耳罩外壳由实心 6061-T6 航空级铝锭经五轴 CNC 历时 48 分钟逐微米切削。外缘那圈仅 0.4mm 的同心钻切微环不仅形成独特的品牌光影识别，也承担着隐藏式声学导压槽的功能。',
    metric: '0.02 mm',
    metricLabel: '五轴切削公差',
    image: './images/craft-earcup-macro.png',
    imageAlt: 'AERIS ONE 航空级 CNC 铝合金耳罩外壳与同心钻切微环微距特写',
  },
  {
    id: 'hinge-yoke',
    index: '02',
    englishLabel: 'STEPLESS HINGE ARCHITECTURE',
    title: '无级阻尼音叉支架，如腕表表冠般顺滑。',
    body: '流线型一体化 Y 型金属悬臂取消了易松动的外露卡扣与塑料转轴，内置精密不锈钢阻尼轴芯。每一次角度微调与拉伸，都以均匀、静谧的阻尼感贴合不同头型轮廓。',
    metric: '40,000+',
    metricLabel: '开合耐久循环测试',
    image: './images/craft-hinge-macro.png',
    imageAlt: 'AERIS ONE 拉丝铝合金 Y 型支架与无级阻尼转轴特写',
  },
  {
    id: 'ergonomics',
    index: '03',
    englishLabel: '298G WEIGHTLESS BALANCE',
    title: '298g 黄金配重，让存在感悄然隐去。',
    body: '头梁采用记忆钛合金骨架与多密度缓压海绵双层结构，将 298g 整机重量均匀分散至宽幅受力面。配合慢回弹微孔小羊皮耳罩，即便跨洋飞行 12 小时，耳廓依然舒展透气。',
    metric: '298 g',
    metricLabel: '轻量化整机重量',
    image: './images/craft-profile-side.png',
    imageAlt: 'AERIS ONE 纯侧面人体工学轮廓与 298g 轻量化弧度展示',
  },
];

export interface AcousticHotspot {
  id: string;
  index: string;
  name: string;
  englishName: string;
  summary: string;
  spec: string;
  specLabel: string;
  x: number;
  y: number;
}

export const ACOUSTIC_HOTSPOTS: AcousticHotspot[] = [
  {
    id: 'shell',
    index: '01',
    name: '航空铝声学腔体',
    englishName: 'ANODIZED CHAMBER',
    summary: '高刚性 CNC 铝合金一体腔体有效抑制高频共振与箱体染色，为低失真发声建立纯净的物理基准。',
    spec: '6061-T6',
    specLabel: '腔体材质牌号',
    x: 16,
    y: 52,
  },
  {
    id: 'anc-array',
    index: '02',
    name: '双馈降噪阵列与 DSP',
    englishName: 'HYBRID ANC MODULE',
    summary: '集成前馈与反馈高信噪比 MEMS 麦克风，搭配独立 32-bit 浮点声学算力芯片，每秒 384,000 次实时采样反向抵消噪声。',
    spec: '384 kHz',
    specLabel: '实时环境采样率',
    x: 34,
    y: 50,
  },
  {
    id: 'magnet',
    index: '03',
    name: 'N52 强磁驱动系统',
    englishName: 'NEODYMIUM MOTOR',
    summary: '高磁通密度钕铁硼环状磁路与无氧铜音圈协同工作，带来凌厉的瞬态响应与深沉不浑浊的低频控制力。',
    spec: '1.45 T',
    specLabel: '磁隙峰值磁感应',
    x: 50,
    y: 48,
  },
  {
    id: 'driver',
    index: '04',
    name: '40mm 定制镀铍振膜',
    englishName: 'BERYLLIUM-COATED DRIVER',
    summary: 'AERIS 声学实验室专属调校 40mm 复合镀铍动圈单元，兼备极高刚性与超低质量，频响延展至 40kHz 空气感细节。',
    spec: '4 Hz – 40 kHz',
    specLabel: '超宽频响范围',
    x: 66,
    y: 46,
  },
  {
    id: 'cushion',
    index: '05',
    name: '声学密封记忆耳罩',
    englishName: 'ACOUSTIC SEAL CUSHION',
    summary: '人体工学斜切内存海绵紧密贴合耳周轮廓，自然隔绝中高频环境干扰，同时保持内部声场开阔通透。',
    spec: '-18 dB',
    specLabel: '被动物理隔声量',
    x: 84,
    y: 44,
  },
];

export type EqProfileId = 'pure' | 'studio' | 'spatial';

export interface EqProfile {
  id: EqProfileId;
  name: string;
  englishName: string;
  description: string;
  offsets: number[];
}

export const EQ_PROFILES: EqProfile[] = [
  {
    id: 'pure',
    name: '纯净原声',
    englishName: 'AERIS PURE',
    description: '微幅自然的低频下潜与通透高频延展，忠实呈现母带原始平衡。',
    offsets: [0.35, 0.25, 0.1, 0.0, 0.05, 0.18, 0.3, 0.22],
  },
  {
    id: 'studio',
    name: '录音室监听',
    englishName: 'FLAT MONITOR',
    description: '近乎平直的参考级频响曲线，适合后期混音、母带审听与古典乐赏析。',
    offsets: [0.05, 0.02, 0.0, 0.0, 0.0, 0.02, 0.04, 0.0],
  },
  {
    id: 'spatial',
    name: '空间增强',
    englishName: 'STAGE WIDE',
    description: '拓展纵深与厅堂空气感，配合动态头部追踪营造如置身演奏厅的沉浸声场。',
    offsets: [0.45, 0.3, 0.12, -0.05, 0.15, 0.42, 0.55, 0.4],
  },
];

export type AncModeId = 'off' | 'transparency' | 'anc';
export type AncSceneId = 'cabin' | 'metro' | 'cafe';

export interface AncModeConfig {
  id: AncModeId;
  label: string;
  englishLabel: string;
  attenuationDb: number;
  summary: string;
  blurPx: number;
  grainOpacity: number;
  waveIntensity: number;
}

export const ANC_MODES: AncModeConfig[] = [
  {
    id: 'off',
    label: '关闭降噪',
    englishLabel: 'ANC OFF',
    attenuationDb: 0,
    summary: '保留原始外部环境声场，仅依靠记忆海绵耳罩提供基础物理隔声。',
    blurPx: 0,
    grainOpacity: 0.48,
    waveIntensity: 1.0,
  },
  {
    id: 'transparency',
    label: '自适应通透',
    englishLabel: 'TRANSPARENCY',
    attenuationDb: 12,
    summary: '自然拾取清晰人声与环境提示音，无需摘下耳机即可自如交流与感知街景。',
    blurPx: 0,
    grainOpacity: 0.24,
    waveIntensity: 0.45,
  },
  {
    id: 'anc',
    label: '旗舰降噪',
    englishLabel: 'ADAPTIVE ANC',
    attenuationDb: 48,
    summary: '双馈混合降噪实时抵消低频轰鸣与城市杂音，瞬时将世界切换至私人消声室。',
    blurPx: 2.5,
    grainOpacity: 0.04,
    waveIntensity: 0.08,
  },
];

export interface AncSceneConfig {
  id: AncSceneId;
  label: string;
  ambientDb: number;
  freqLabel: string;
  note: string;
}

export const ANC_SCENES: AncSceneConfig[] = [
  {
    id: 'cabin',
    label: '万米机舱',
    ambientDb: 78,
    freqLabel: '60 – 450 Hz 引擎低频轰鸣',
    note: '针对涡扇引擎持续低频共振与气流白噪深度优化。',
  },
  {
    id: 'metro',
    label: '城市地铁',
    ambientDb: 82,
    freqLabel: '80 – 1200 Hz 轨道共振与摩擦',
    note: '实时追踪列车进出站气压变化，抑制尖锐金属摩擦声。',
  },
  {
    id: 'cafe',
    label: '闹市咖啡馆',
    ambientDb: 68,
    freqLabel: '300 – 3200 Hz 交谈与环境噪',
    note: '智能平滑中高频人声起伏，保留专注而松弛的独处空间。',
  },
];

export interface PerformanceMetric {
  id: string;
  value: string;
  unit: string;
  title: string;
  detail: string;
}

export const PERFORMANCE_METRICS: PerformanceMetric[] = [
  {
    id: 'hires',
    value: '24 / 96',
    unit: 'bit / kHz',
    title: '高清无损无线音频',
    detail: '支持 LDAC、LHDC 5.0 与 USB-C 有线直连无损解析，细节完整保留。',
  },
  {
    id: 'bt',
    value: '5.4',
    unit: 'Bluetooth',
    title: '蓝牙 5.4 双设备无缝切换',
    detail: '超低功耗射频架构与 28ms 低延迟模式，在笔电与手机间瞬时流转。',
  },
  {
    id: 'weight',
    value: '298',
    unit: 'g',
    title: '航空铝轻量化平衡',
    detail: '全金属结构与记忆钛合金头梁协同减重，全天佩戴依旧轻盈无压。',
  },
  {
    id: 'mic',
    value: '6',
    unit: 'Mics',
    title: '波束成形高清通话',
    detail: '抗风噪导流腔与 AI 神经网络人声分离，喧嚣街头亦如面谈般清晰。',
  },
];

export interface BatteryScenario {
  id: string;
  label: string;
  hours: number;
  maxHours: number;
  note: string;
}

export const BATTERY_SCENARIOS: BatteryScenario[] = [
  {
    id: 'standard',
    label: '标准模式（关闭 ANC）',
    hours: 60,
    maxHours: 60,
    note: '单次充满电可连续聆听 60 小时，轻松覆盖两周日常通勤。',
  },
  {
    id: 'anc-on',
    label: '旗舰主动降噪开启',
    hours: 45,
    maxHours: 60,
    note: '开启自适应混合降噪与 24bit/96kHz 音频仍可续航 45 小时。',
  },
  {
    id: 'fast-charge',
    label: 'USB-C 极速快充 10 分钟',
    hours: 5,
    maxHours: 60,
    note: '临行前充电 10 分钟，即可获得约 5 小时无忧聆听续航。',
  },
];

export interface SpecCategory {
  id: string;
  index: string;
  title: string;
  englishTitle: string;
  items: { label: string; value: string }[];
}

export const SPEC_CATEGORIES: SpecCategory[] = [
  {
    id: 'audio',
    index: '01',
    title: '声学架构',
    englishTitle: 'ACOUSTICS',
    items: [
      { label: '驱动单元', value: '40mm 定制镀铍复合振膜动圈单元' },
      { label: '频率响应范围', value: '4 Hz – 40,000 Hz（Hi-Res Audio 认证标准）' },
      { label: '磁路系统', value: 'N52 高磁通密度环状钕磁体，1.45 Tesla' },
      { label: '总谐波失真 (THD)', value: '< 0.08%（@ 1 kHz, 100 dB SPL）' },
      { label: '空间音频', value: '内置六轴 IMU 陀螺仪，支持 360° 动态头部追踪' },
    ],
  },
  {
    id: 'anc',
    index: '02',
    title: '降噪与通话',
    englishTitle: 'NOISE CANCELLATION',
    items: [
      { label: '降噪架构', value: '双馈混合自适应主动降噪（前馈 + 反馈）' },
      { label: '最大降噪深度', value: '高达 -48 dB（宽频自适应优化）' },
      { label: '采样处理速率', value: '384,000 次/秒独立 32-bit 浮点 DSP' },
      { label: '环境模式', value: '自适应环境感知、自然通透、防风噪室外模式' },
      { label: '麦克风阵列', value: '6 枚高信噪比 MEMS 麦克风（波束成形 AI 降噪）' },
    ],
  },
  {
    id: 'connectivity',
    index: '03',
    title: '连接与音频编码',
    englishTitle: 'CONNECTIVITY',
    items: [
      { label: '无线协议', value: '蓝牙 5.4（支持 LE Audio 与双设备多点连接）' },
      { label: '高清音频编码', value: 'LDAC、LHDC 5.0（24bit/96kHz）、AAC、SBC、LC3' },
      { label: '有线音频接口', value: 'USB-C 数字无损直连 / 3.5mm 模拟音频线' },
      { label: '低延迟模式', value: '最低 28ms 影音同步传输' },
      { label: '佩戴感应', value: '电容式双耳摘戴检测（自动暂停与恢复播放）' },
    ],
  },
  {
    id: 'battery',
    index: '04',
    title: '续航与充电',
    englishTitle: 'BATTERY & POWER',
    items: [
      { label: '标准续航（ANC 关闭）', value: '最长约 60 小时' },
      { label: '降噪续航（ANC 开启）', value: '最长约 45 小时' },
      { label: '快充表现', value: '充电 10 分钟可播放约 5 小时' },
      { label: '完全充满时间', value: '约 2.0 小时（USB-C PD 协议）' },
    ],
  },
  {
    id: 'physical',
    index: '05',
    title: '材质与尺寸',
    englishTitle: 'DESIGN & DIMENSIONS',
    items: [
      { label: '机身材质', value: 'CNC 6061-T6 航空级铝合金、记忆钛合金头梁' },
      { label: '耳罩材质', value: '慢回弹高密度记忆海绵、头层小羊皮 / 微孔蛋白皮' },
      { label: '整机重量', value: '298 g（不含线缆）' },
      { label: '机身尺寸', value: '198 mm × 166 mm × 82 mm' },
      { label: '可选配色', value: '曜石黑、月光银、沙丘金' },
    ],
  },
];

export const IN_THE_BOX = [
  'AERIS ONE 旗舰无线主动降噪头戴式耳机',
  '精织防泼水磁吸硬壳便携收纳包',
  '编织 USB-C 转 USB-C 高清数字音频充电线（1.2m）',
  '镀金 3.5mm 模拟无氧铜音频连接线（1.2m）',
  '航空双插头适配器与快速入门指南',
];
