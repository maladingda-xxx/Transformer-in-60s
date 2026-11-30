export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TOTAL_FRAMES = 3600;

export const COLORS = {
  bgDeep: '#070B14',
  bgCard: 'rgba(15, 23, 42, 0.82)',
  bgGrid: 'rgba(56, 189, 248, 0.06)',
  borderSubtle: 'rgba(148, 163, 184, 0.22)',
  cyan: '#58C4DD',      // 3B1B Signature Blue (Query / Primary)
  gold: '#FBBF24',      // 3B1B Gold (Key / Highlight)
  emerald: '#34D399',   // 3B1B Emerald (Value / Output)
  violet: '#A78BFA',    // Attention / Multi-head
  pink: '#F472B6',      // FFN / Activation
  coral: '#FB7185',     // Residual / Accent
  textPrimary: '#F8FAFC',
  textMuted: '#94A3B8',
};

export const FONT_SANS = 'ArialUnicode, "PingFang SC", sans-serif';
export const FONT_MONO = 'SFMono, "JetBrains Mono", monospace';

// Vibe Motion spring presets (anticipation, overshoot, settle)
export const SPRING_SNAPPY = { damping: 14, stiffness: 160, mass: 0.7 };
export const SPRING_SMOOTH = { damping: 20, stiffness: 110, mass: 0.9 };
export const SPRING_BOUNCE = { damping: 11, stiffness: 140, mass: 0.8 };

export interface TokenDef {
  id: number;
  text: string;
  tokenId: string;
  color: string;
  embed: number[];
  pe: number[];
}

export const TOKENS: TokenDef[] = [
  {
    id: 0,
    text: '小猫',
    tokenId: '1024',
    color: COLORS.cyan,
    embed: [0.82, -0.35, 0.64, 0.19],
    pe: [0.00, 1.00, 0.00, 1.00],
  },
  {
    id: 1,
    text: '在',
    tokenId: '318',
    color: COLORS.violet,
    embed: [-0.24, 0.58, -0.12, 0.45],
    pe: [0.84, 0.54, 0.01, 1.00],
  },
  {
    id: 2,
    text: '追',
    tokenId: '4592',
    color: COLORS.gold,
    embed: [0.47, 0.91, -0.53, 0.72],
    pe: [0.91, -0.42, 0.02, 1.00],
  },
  {
    id: 3,
    text: '老鼠',
    tokenId: '8821',
    color: COLORS.emerald,
    embed: [0.76, -0.28, 0.59, -0.44],
    pe: [0.14, -0.99, 0.03, 1.00],
  },
];

export interface SubtitleCue {
  fromOffset: number;
  toOffset: number;
  text: string;
}

export interface SceneMeta {
  id: string;
  shortLabel: string;
  title: string;
  subtitleEn: string;
  start: number;
  duration: number;
  audioFile: string;
  cues: SubtitleCue[];
}

export const SCENES: SceneMeta[] = [
  {
    id: 'token-embedding',
    shortLabel: 'Token & Embed',
    title: '01 · Token 与词嵌入 Embedding',
    subtitleEn: 'Tokenization & Vector Embedding',
    start: 0,
    duration: 495,
    audioFile: 'audio/01_token_embedding.mp3',
    cues: [
      { fromOffset: 10, toOffset: 245, text: '输入句子“小猫在追老鼠”，首先被切分成彩色 Token' },
      { fromOffset: 245, toOffset: 485, text: '再映射为蕴含语义的高维数字向量 Embedding' },
    ],
  },
  {
    id: 'positional-encoding',
    shortLabel: '位置编码',
    title: '02 · 位置编码 Positional Encoding',
    subtitleEn: 'Sinusoidal Position Signals',
    start: 495,
    duration: 420,
    audioFile: 'audio/02_positional_encoding.mp3',
    cues: [
      { fromOffset: 10, toOffset: 215, text: '为了感知词序，模型用正弦余弦波形生成位置编码' },
      { fromOffset: 215, toOffset: 410, text: '并将位置向量直接叠加到对应的词向量上' },
    ],
  },
  {
    id: 'qkv',
    shortLabel: 'QKV 矩阵',
    title: '03 · Q / K / V 矩阵投影',
    subtitleEn: 'Linear Projections into Query, Key, Value',
    start: 915,
    duration: 465,
    audioFile: 'audio/03_qkv.mp3',
    cues: [
      { fromOffset: 10, toOffset: 230, text: '接着，每个向量乘以三组可学习的权重矩阵' },
      { fromOffset: 230, toOffset: 455, text: '分别投影出查询 Query、键 Key 和值 Value' },
    ],
  },
  {
    id: 'self-attention',
    shortLabel: 'Self-Attention',
    title: '04 · 自注意力机制 Self-Attention',
    subtitleEn: 'Scaled Dot-Product Attention',
    start: 1380,
    duration: 480,
    audioFile: 'audio/04_self_attention.mp3',
    cues: [
      { fromOffset: 10, toOffset: 240, text: '以“追”为例，它的 Query 与所有 Key 点积并归一化' },
      { fromOffset: 240, toOffset: 470, text: '高权重连线从“小猫”和“老鼠”汇聚核心语义信息' },
    ],
  },
  {
    id: 'multi-head',
    shortLabel: '多头注意力',
    title: '05 · 多头注意力 Multi-Head Attention',
    subtitleEn: 'Parallel Subspace Perspectives',
    start: 1860,
    duration: 450,
    audioFile: 'audio/05_multi_head.mp3',
    cues: [
      { fromOffset: 10, toOffset: 230, text: '多头注意力并行开启多个视角，捕捉主谓、动宾与语序关系' },
      { fromOffset: 230, toOffset: 440, text: '最后将所有子空间特征拼接并线性融合' },
    ],
  },
  {
    id: 'residual-layernorm',
    shortLabel: '残差 & LN',
    title: '06 · 残差连接与 LayerNorm',
    subtitleEn: 'Residual Highway & Layer Normalization',
    start: 2310,
    duration: 440,
    audioFile: 'audio/06_residual_layernorm.mp3',
    cues: [
      { fromOffset: 10, toOffset: 220, text: '残差通道保留原始特征，防止深层网络梯度消失' },
      { fromOffset: 220, toOffset: 430, text: '随后通过层归一化将数值分布稳定在均值为 0、方差为 1' },
    ],
  },
  {
    id: 'ffn',
    shortLabel: '前馈网络',
    title: '07 · 前馈神经网络 FFN',
    subtitleEn: 'Position-wise Feed-Forward Network',
    start: 2750,
    duration: 425,
    audioFile: 'audio/07_ffn.mp3',
    cues: [
      { fromOffset: 10, toOffset: 215, text: '每个 Token 独立进入前馈神经网络' },
      { fromOffset: 215, toOffset: 415, text: '先升维非线性激活，再降维提炼，深化语义理解' },
    ],
  },
  {
    id: 'output',
    shortLabel: '最终输出',
    title: '08 · 线性投影与最终输出',
    subtitleEn: 'Linear Head & Softmax Next-Token Prediction',
    start: 3175,
    duration: 425,
    audioFile: 'audio/08_output.mp3',
    cues: [
      { fromOffset: 10, toOffset: 220, text: '最后经过线性投影与 Softmax 概率分布' },
      { fromOffset: 220, toOffset: 415, text: '模型精准预测出下一个词：“了”' },
    ],
  },
];
