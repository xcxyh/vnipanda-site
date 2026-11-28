---
title: "我做了一个自己的 Coding Agent CLI：nano-codin"
date: "2026-03-22T19:41:00+08:00"
legacySlug: "我做了一个自己的-Coding-Agent-CLI：nano-codin"
legacyPath: "2026/03/22/我做了一个自己的-Coding-Agent-CLI：nano-codin"
category: "AI 与工程"
description: "从最早用 LangGraph 堆出来的 0.1 版，到 v0.2.1 亲手拆掉图编排、回归 ~110 行异步循环与统一事件流水账，记录 nano-codin 的架构重构与取舍。"
tags:
  - "AI Coding"
  - "Agent"
  - "TypeScript"
  - "开源"
---
> 更新说明：这篇文章最早写于 `v0.1.x` 阶段。到 `v0.2.0 / v0.2.1` 我对 `nano-codin` 做了一次彻底的架构重写——亲手拆掉了最初引入的 LangGraph 状态图、阶段门控、仓库索引和一堆过度设计的服务，把内核收成了一个能直接嵌进项目的轻量 TypeScript Harness。下面按当前 `v0.2.1` 的真实架构重新整理了一遍，顺便交代清楚为什么要做这场减法。

折腾 AI Coding 这一年，我越来越在意一件事：怎么把一个 Coding Agent 做得**看得懂、改得动、在真实仓库里靠得住**，而不是只做一次漂亮的终端演示。

市面上能改代码的工具已经不少，但用久了就会发现，很多框架喜欢把状态藏进层层封装的图节点和黑盒编排里。顺风局看着很炫，一旦遇到改文件覆盖、命令卡死、进程崩掉或者模型没跑测试就提前交差，根本无从排查。干脆自己写一个，把每一块骨头都摊开在台面上。

这个项目叫 **nano-codin**（官网 [nano-codin.vnipanda.xyz](https://nano-codin.vnipanda.xyz/)，源码 [github.com/xcxyh/nanoCodin](https://github.com/xcxyh/nanoCodin)）。现在它既是 `npm install -g nano-codin` 就能跑的终端 AI 编程助手，也是一套不绑死终端界面的独立 TypeScript Agent 核心库。

## 先说这场大重构：我亲手拆掉了哪些东西

最早在 3 月写 `v0.1.0` 的时候，我走了很多做 Agent 的人都会走的弯路：觉得“工程化”就得上重型架构。那时候我往里塞了 LangGraph 状态机、五阶段流程（`discover -> plan -> execute -> verify -> finalize`）、阶段步数预算、`RepoIndexer` 增量索引、`CompressionManager` 自动压缩、`RecoveryEngine` 自动重试、`delegate` 子代理，还有一套强制输出的长总结。

真拿它去跑真实项目几个月后，毛病全暴露出来了：

- **图编排和阶段卡口经常自己跟自己打架**。模型本来查完一个文件就能直接改，偏偏被硬拆出来的阶段规则来回拦截，白烧了不少 Token，出了错光排查是哪个节点把状态改歪了就得看半天。
- **自动压缩和长期记忆反而容易引入幻觉**。把原始工具调用记录揉成摘要之后，模型经常记混之前到底改没改成功某个文件。
- **耦合太死**。想把内核单独抽出来嵌进别的脚本或服务里用，结果一 `import` 就把 Ink 终端 UI、模型 SDK 和本地配置全带进来了。

所以从 `v0.1.6` 拆掉 LangGraph 开始，到 `v0.2.0 / v0.2.1` 我干脆彻底推倒重来，把图节点、阶段门控、仓库索引、子代理委派、自动长期记忆和强制长总结**全部砍掉了**。

## 重构后的核心：一个 ~110 行循环 + 一份统一流水账

砍完冗余之后，`nano-codin` 的主干只剩下两样最结实的东西：

### 1. 一个纯 TypeScript 异步循环（`src/agent/run.ts`）

整个执行内核收到了大约 110 行代码，核心就是标准的一轮轮异步循环：组装上下文 → 调模型拿 tool calls 或最终回复 → 执行工具并把事实写进事件流 → 结束前跑一遍 `beforeFinish(session)` 钩子决定能不能交差。几分钟就能从头读到尾，没有任何藏在框架深处的魔法。

### 2. 单一事实源的事件流（`Session.events[]`）

所有视图不再各自维护一份状态，全部从按时间顺序追加的同一份事件流里派生出来（包括 `user`、`model_start`、`model_end`、`usage`、`tool_start`、`tool_end`、`notice`、`finish`）：

- **发给 AI 的对话记忆**：从事件流里按 `maxHistoryChars` 裁剪拼装，保留原生 assistant/tool 调用顺序；
- **终端实时界面**：订阅实时事件与流式输出快照，跑完自动折叠过程日志（随时按 `Ctrl+O` 展开翻参数和输出，不丢输入框草稿）；
- **改后验收与计划视图**：直接从事件流里算清楚“最近一次改文件之后，有没有跑过真正通过的验证命令”；
- **本地崩溃存档与离线复盘**：`v0.2.1` 把持久化升级成了**不可变基础快照（`<id>.json`）+ 分段追加的 JSONL 日志（`<id>.journal/`）**。哪怕跑到一半终端崩了、末尾写出一半截断行，下次 `nano-codin --resume` 也能容错恢复并检测多进程写冲突；跑 `nano-codin --review` 还能不花一分钱模型调用，直接核对本地执行证据。

## 8 个显式工具，以及写死在代码里的安全边界

CLI 默认挂载的不是一堆花哨工具，而是精简出来的 **8 个基础工具**（由 `nano-codin/tools` 导出，也可以按需挑选或全部替换）：

- 查代码：`ls`、`grep`、`view`（文本读取限制 8 MiB，超长内容显式截断并返回续读行列信息）
- 改代码：`create`（绝不覆盖已有文件）、`str_replace`（精确替换，整文件重写必须先 `view` 拿到 SHA256 指纹再做受保护原子替换，拒绝软硬链接和特殊文件）
- 执行与协作：`bash`、`todo`、`ask_user_question`

几道真正保命的护栏全部放在代码层：

1. **防误覆盖与明确副作用**：前置检查失败明确标记 `changed = false`，遇到中断或不确定副作用标记 `uncertainChanges = true`，绝不让模型“改失败了还以为改成功了”。
2. **受控终端审批**：默认 `ask` 策略下，执行命令会弹窗给 `[y] 本次 · [a] 会话 · [n] 拒绝`；如果是非交互模式且没提供审批处理器，直接明确失败，绝不偷偷放行。超时或按 `Esc / Ctrl+C` 取消时会清理整个子进程树。
3. **改完必须过验收，甚至能查 PR 交付**：通过 `src/coding/` 里的 `requireVerification` 钩子，只要声明过文件修改，没跑独立成功的验证命令就不许提前结束（故意把只读探查命令和源码验证域拆开，防止模型跑个 `ls` 就蒙混过关）。`v0.2.1` 还补了端到端 PR 交付检查（`src/coding/pullRequest.ts`），核对远端 PR 处于 `OPEN`、目标分支正确，且提交和本地 `git rev-parse HEAD` 对得上。

## 不只是 CLI，也是可嵌入的 6 模块 Harness

重构之后，我觉得最顺手的一点是包边界变得非常干净。`package.json` 一共拆出了 6 个独立导出入口：

- `nano-codin`：纯核心 `createAgent` / `defineTool`，**不依赖 Ink、模型 SDK、Shell 或本地配置**；
- `nano-codin/models`：OpenAI / Anthropic 兼容适配器，带独立的总超时、空闲超时和有界重试（认证或 Schema 错误不重试）；
- `nano-codin/tools`：8 个默认编码工具；
- `nano-codin/session`：`FileSessionStore` 分段 JSONL 持久化；
- `nano-codin/context`：按层级读取 `AGENTS.md`、工作区笔记与 `.agents/skills/` 技能文件（终端里敲 `@` 选文件、`/` 或 `$` 调技能）；
- `nano-codin/templates`：可选的 Handlebars 提示词模板引擎（核心本身不强绑模板库）。

想在自己的 TypeScript 项目里嵌一个可控的小 Agent，几行代码就能跑起来：

```ts
import { z } from "zod";
import { createAgent, defineTool } from "nano-codin";
import { createModelProvider } from "nano-codin/models";

const add = defineTool({
  name: "add",
  description: "Add two numbers",
  schema: z.object({ a: z.number(), b: z.number() }),
  async execute({ a, b }) {
    return { ok: true, output: String(a + b) };
  },
});

const agent = createAgent({
  model: createModelProvider({
    provider: "openai",
    name: "your-model",
    apiKey: process.env.MODEL_API_KEY!,
    baseUrl: null,
  }),
  tools: [add],
  instructions: "Use add to calculate. Answer briefly.",
});

const result = await agent.run("Calculate 2 + 3");
console.log(result.answer);
```

想换模型协议、换存储介质、换审批界面或者关掉验收钩子，把对应的 `model`、`tools`、`instructions`、`ask`、`save`、`beforeFinish` 传进去就行，不用改一行核心源码。

## 现在整个目录长什么样

经过 `v0.2.1` 这一轮模块整理，代码职责也比初版清爽得多：

- `src/agent/`：极简主循环、会话状态和历史裁剪
- `src/model/`：统一协议层（`protocol.ts`）与多厂商适配
- `src/tools/`：8 个显式工具与 SHA256 受保护写入
- `src/session/`：不可变快照 + 分段 JSONL 日志存储与崩溃恢复
- `src/coding/`：验证钩子、验收反馈（`checkFeedback.ts`）、计划投影与 PR 交付校验（`pullRequest.ts`）
- `src/config/`、`src/context/`、`src/templates/`、`src/ui/`：配置优先级（CLI > 环境变量 > `~/.nanocodin/config.yaml` > 默认值）、技能发现、模板渲染和 Ink 终端界面
- `frontend/`：独立的产品展示官网（已部署在 [nano-codin.vnipanda.xyz](https://nano-codin.vnipanda.xyz/)）

## 一点真实体会

从 `v0.1.0` 一路折腾到 `v0.2.1`，前后补了近两百个回归单测和包导出检查，最大的感受反而是**克制比堆功能难得多**。

以前总怕 Agent 能力不够，什么都想提前替它编排好；真做了一圈才明白，把模型编排做复杂特别容易，难的是把最底层的循环、文件写入安全、命令审批、超时取消和崩溃日志做扎实。现在这套小内核虽然看着朴素，但它终于成了我自己敢放心天天在终端里用、也敢放心放开源给别人读的代码。

如果你也想折腾一个能看懂、能改得动的 Coding Agent，欢迎直接翻源码或者装来试试：

- 项目官网：[https://nano-codin.vnipanda.xyz/](https://nano-codin.vnipanda.xyz/)
- GitHub 源码：[https://github.com/xcxyh/nanoCodin](https://github.com/xcxyh/nanoCodin)
- 快速安装：`npm install -g nano-codin`（需要 Node.js 20.5+）
