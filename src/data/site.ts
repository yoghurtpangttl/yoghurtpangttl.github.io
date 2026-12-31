// 站点配置：站点名、别名、社交链接、导航、界面文案集中在此，新增板块只加一条导航配置。
export const site = {
  name: '林某的神秘小站',
  alias: '林某',
  tagline: '在测试、AI 与安全的交界处，记录每一次探索。',
  description: '林某的个人主页与内容库：软件测试、AI、网络安全知识总结与项目作品。',
  url: 'https://yoghurtpangttl.github.io',
  social: {
    // Q4 已确认：一期只放 GitHub，其余后续再加
    github: 'https://github.com/yoghurtpangttl',
  },
  repo: 'https://github.com/yoghurtpangttl/yoghurtpangttl.github.io',
  nav: [
    { label: '首页', href: '/' },
    { label: '知识库', href: '/knowledge/' },
    { label: '项目', href: '/projects/' },
    { label: '关于', href: '/about/' },
  ],
  // 知识库领域枚举与中文名（与 content.config.ts 的 domain 枚举一致）
  domains: {
    testing: '软件测试',
    ai: 'AI',
    security: '网络安全',
    other: '其他',
  },
  statusLabels: {
    online: '已上线',
    wip: '进行中',
    archived: '已归档',
  },
  thaiAtlas: {
    name: '泰百小站',
    desc: '泰国 GL 剧集知识图谱：91 部剧 · 258 节点 · 674 连接，图谱 / 排播 / 检索三视图。',
    url: 'https://thai-gl-series-atlas.ltd/#/graph',
  },
  ui: {
    skipToContent: '跳到主要内容',
    menu: '菜单',
    building: '内容整理中，即将上线。',
    knowledgeEmpty: '首批文章整理中，即将上线。',
    footerNote: '用 Astro 构建',
  },
} as const;

export type DomainKey = keyof typeof site.domains;