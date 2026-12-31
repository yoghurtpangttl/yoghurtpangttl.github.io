---
title: 泰百小站 · 泰国 GL 知识图谱
description: 把 91 部泰国 GL 剧集的作品、人物与关系做成可交互图谱，支持图谱、排播、检索三种视图。
date: 2026-12-30
tech: [HTML/CSS/JS, ECharts, EdgeOne Pages]
url: https://thai-gl-series-atlas.ltd
featured: true
status: online
---

## 背景

追泰国 GL 剧时，作品、演员、CP 和播出信息散落在各处，想理清「谁和谁演过什么、哪部剧接档哪部」很费劲。于是做了一个专题小站，把这些信息整理成一张可交互的知识图谱。

## 我的职责

独立设计与开发：数据收集与整理、图谱建模、前端实现、部署与持续维护。

## 技术方案

- 原生 HTML/CSS/JS 单页应用，不依赖前端框架，加载轻
- ECharts 关系图渲染，库文件本地化（vendor），不依赖外部 CDN
- 数据与页面分层维护：JSON 数据驱动视图，改数据不改页面
- EdgeOne Pages 托管，推送后自动构建发布

## 成果

- 截至 2026-12-30：**91 部剧 · 258 个节点 · 674 条连接**
- 图谱 / 排播表 / 检索三种视图，节点可点击展开详情
- 线上地址：<https://thai-gl-series-atlas.ltd/#/graph>