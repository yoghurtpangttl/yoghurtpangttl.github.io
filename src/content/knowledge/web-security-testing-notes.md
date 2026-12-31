---
title: Web 安全测试入门笔记
description: 从功能测试切入安全：字段带 payload、越权矩阵、常见漏洞速览与授权边界，持续更新。
date: 2026-12-31
domain: security
tags: [Web安全, 入门, OWASP]
draft: false
---

> 入门学习笔记，结合功能测试实践整理，持续更新。所有测试只在**已授权的目标**上进行。

## 从功能测试切入安全

安全测试不必另起炉灶，很多检查点就藏在功能用例里：

- **文本字段**：在空值 / 超长 / 特殊字符之外，带上 SQL / XSS 片段，如 `' or 1=1 --`、`<script>alert(1)</script>`，看是否被转义、是否触发异常报错泄露信息。
- **权限**：未登录、token 过期、无权限角色、禁用账号、直访 URL、接口无权限；水平越权（查 / 改他人数据）、垂直越权（普通角色调管理接口）、参数篡改 ID / 角色。
- **状态与并发**：重复提交、并发修改、页面停留期间数据被他人改后再提交。

## 常见漏洞速览

| 漏洞 | 一句话原理 | 测试思路 |
|---|---|---|
| SQL 注入 | 输入被拼进 SQL 执行 | 引号 / 布尔 / 时间盲注 payload，看报错与响应差异 |
| XSS | 输入被当 HTML/JS 渲染 | 反射 / 存储 / DOM 型分别试，看是否执行、是否转义 |
| 越权 | 缺对象级 / 功能级鉴权 | 换 ID、换角色、直访接口，对比响应 |
| CSRF | 借用户身份伪造请求 | 关键写操作是否校验 token / SameSite |
| 敏感信息泄露 | 报错 / 响应 / 日志暴露内部信息 | 触发异常看堆栈，查响应多余字段、日志脱敏 |

## 用 OWASP Top 10 当地图

OWASP Top 10 是清单不是教程： Broken Access Control、Cryptographic Failures、Injection、Insecure Design、Security Misconfiguration、Vulnerable Components、Identification & Authentication Failures、Software & Data Integrity Failures、Logging & Monitoring Failures、SSRF。对着它检查自己的用例覆盖了哪几类、漏了哪几类，比零散试 payload 更有体系。

## 工具

- 浏览器 DevTools：看请求 / 响应 / 存储，改参数重放
- Burp Suite / OWASP ZAP：抓包改包、重放、扫常见漏洞
- 浏览器自动化：批量跑越权矩阵、回归 payload

## 边界

- 只测授权目标，不碰生产真实数据，写操作先在测试环境
- 发现漏洞按流程上报，不公开细节
- 入门阶段先把「鉴权 + 注入 + XSS」三类做扎实，再扩其余