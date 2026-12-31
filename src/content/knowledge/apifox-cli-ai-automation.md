---
title: Apifox CLI + AI 自动化测试实践
description: 用 CLI 让 Agent 脚本化建用例、跑用例、回读结果：先实测真实契约再定断言，附两个踩坑记录。
date: 2026-12-31
domain: ai
tags: [Apifox, 自动化测试, AI]
draft: false
---

## 为什么用 CLI 而不是点页面

让 AI 辅助接口测试，卡在「它能不能真的动手」。Apifox CLI 把建用例、改用例、跑用例、查结果都变成命令行操作，Agent 就能脚本化地完成「生成 payload → 校验 → 创建 → 运行 → 回读断言」整条链路，人只负责核对契约和抽查结果。

## 工作流

1. **先实测真实契约**：发一次真实请求，拿到真实响应结构，再定断言路径。不要照接口文档推断。
2. **写用例 payload（JSON）**：正向 + 负向分开，断言写具体值。
3. **校验 → 创建/更新 → 运行**：

```bash
apifox cli-schema validate test-case-create --file <文件>   # 先校验结构
apifox test-case create --project <projectId> --file <文件>
apifox test-case run <caseId> --project <projectId> --environment <envId>
apifox test-case list --project <projectId> --endpoint <endpointId>  # 回读核对
```

4. **回读结果**：以 list/run 返回为准，caseId 重建会变，别写死。

## 试点：登录接口

一个登录接口做了 3 条用例、12 个断言，全部通过：

- 正向：正确凭据返回 access_token（200）
- 负向：缺 username 返回 422（校验明细）
- 负向：密码错误返回 401（提示文案）

价值不只是「跑通了」，而是把 401、422 这两个异常码**真正触发并固化成回归用例**——之前范围分析里「异常码暂未触发」的阻塞项就此关闭。

## 两个坑（批量建用例前必看）

1. **断言路径漏了包装层**：响应统一包成 `{code, message, data}`，按文档写 `$.access_token` 会失败，真实路径是 `$.data.access_token`。**每个接口先取一次真实响应再定路径**。
2. **match 不支持行内正则标志**：断言值写 `(?i)^bearer$` 会报 SyntaxError，运行器把 value 当脚本执行。要忽略大小写就用 `equal` 精确匹配，或写自定义脚本兜底。

## AI 的边界

AI 擅长生成 payload、补断言、批量铺用例；但**契约对不对、断言路径对不对，要人拿真实响应核一遍**。脚本必须与提测文档对齐，覆盖文档要求的压测与并发项；文档明确不测的不主动扩展。把「AI 铺量 + 人核契约」固定下来，自动化才既快又可信。