import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// 字段口径见《个人网站需求文档》第 6 节；新增板块 = 集合定义 + 列表页 + 详情页 + 导航配置
const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/knowledge' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(80),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    domain: z.enum(['testing', 'ai', 'security', 'other']),
    tags: z.array(z.string()).min(1),
    draft: z.boolean().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      cover: image().optional(),
      tech: z.array(z.string()).min(1),
      url: z.string().url().optional(),
      repo: z.string().url().optional(),
      featured: z.boolean().optional(),
      status: z.enum(['online', 'wip', 'archived']),
      draft: z.boolean().optional(),
    }),
});

export const collections = { knowledge, projects };