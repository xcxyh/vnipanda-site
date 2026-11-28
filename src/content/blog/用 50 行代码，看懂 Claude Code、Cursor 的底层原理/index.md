---
title: "用 50 行代码，看懂 Claude Code / Cursor 的底层原理"
date: "2026-03-17T23:27:00+08:00"
legacySlug: "用 50 行代码，看懂 Claude Code、Cursor 的底层原理"
legacyPath: "2026/03/17/用 50 行代码，看懂 Claude Code、Cursor 的底层原理"
category: "AI 与工程"
description: "拆开 Claude Code、Cursor 这些工具的底层看，核心其实就是一个 while 循环加一组工具。推荐一个 12 节课手搓 Agent 的开源项目。"
tags:
  - "AI Coding"
---
Claude Code、Cursor、Windsurf 这些 AI 编程工具，现在大家多少都用过或者听说过。平时用起来觉得挺神奇，能自己翻代码、改文件、跑命令、拆任务，像套了一层黑科技。

但真把源码掀开看底层，会发现核心骨架简单得有点出人意料。最近刷到一个很有意思的开源教程：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)。它用 12 个循序渐进的章节，从 50 行代码起步，带着你一步步从零搓出一个迷你版 Claude Code。

先说最核心的结论：**Agent = 一个循环（Loop）+ 一组工具（Tools）**。再往极限压缩一点，其实就是一个 `while` 循环配一个 Bash 工具，就已经能跑出一个像样的 Agent 了。

## 一、Agent 的核心其实就是一个循环

不管是哪家做的 AI Coding Agent，跑起来基本都是同一套流程：

```text
用户输入 -> messages（上下文） -> LLM -> 输出
                                       |
                              是否需要调用工具？
                               /             \
                             是               否
                             |                |
                          执行工具          返回结果
                             |
                        写回 messages
                             |
                           继续循环
```

写成伪代码，满打满算也就十几行：

```python
def agent_loop(messages):
    while True:
        response = llm(messages, tools)

        if response.stop_reason != "tool_use":
            return response

        for tool_call in response.content:
            result = execute_tool(tool_call)
            messages.append(result)
```

看懂这段代码，其实就摸到了三件挺关键的事：

1. **Agent 不是花哨的 Prompt，而是一个持续跑着的运行时（Runtime）。** 大模型相当于大脑，真正让它动起来的是外面这层循环。
2. **模型只管拿主意，不亲自干活。** 它决定下一步做什么、调哪个工具，真正读写文件和执行命令的是注册给它的工具层。
3. **整个循环本质上是个事件驱动的状态机。** 每次工具返回新结果，上下文状态就往前推进一步，直到模型觉得活干完了，退出循环。

## 二、为什么说有 Bash 就够起步了

项目里有句挺精辟的话：**The model is 80%. Code is 20%.** 现在的模型本身已经足够聪明了，代码要干的活，主要是给它配上一双能碰系统的手。

为什么起步只给一个 Bash 工具就能干一堆事？因为终端命令本身就是个万能入口：

| 常见操作 | 对应的 Bash 命令 |
| ---- | ---- |
| 读文件 | `cat file.txt` |
| 写文件 | `echo "xxx" > file.txt` |
| 搜代码 | `grep -r "xxx"` |
| 跑脚本 | `python main.py` |
| 装依赖 | `npm install` |

模型会自己把这些基础命令串起来组合使用。这里面有个挺明显的开发范式变化：以前写软件，所有业务逻辑全靠代码写死；到了 Agent 里，推理逻辑交给了模型，执行能力交给了工具，代码本身更多是在画安全边界和管运行节奏。

## 三、12 节课，从脚本一步步长成小系统

这个项目最赞的地方在于编排方式——每一节只往里加一个新概念，不一次把人砸晕：

**第一阶段：先跑起来（s01–s02）**
- `s01` 搭起主循环，`s02` 接上工具调用。到这步就已经是个能真干活的最小 Agent 了。

**第二阶段：解决上下文爆炸（s03–s06）**
- `s03` 加任务拆解（Todo），`s04` 用子 Agent 隔离脏上下文，`s05` 做按需加载知识，`s06` 做上下文压缩。核心就冲着一件事去：任务一复杂，上下文塞满了怎么办。

**第三阶段：变成能持久运行的系统（s07–s08）**
- `s07` 补任务持久化，`s08` 支持后台异步执行。走到这里，它就不再是一次性的函数调用，而开始像一套正经的服务系统。

**第四阶段：多 Agent 协作（s09–s12）**
- `s09` 角色分工、`s10` 通信协议、`s11` 自主认领任务、`s12` 用 Git Worktree 隔离各自的工作目录。到这儿就成型为一个能并行干活的 Agent 小组了。

## 四、看完最值得记住的 4 个要点

- **Loop 是心脏**：别把 Agent 狭义地理解成写几段长 Prompt，真正决定上限的是运行时的循环和状态管理。
- **Tool 划定边界**：给它什么工具、怎么校验参数、允许执行哪些命令，决定了它的能力范围和安全底线。
- **Context 是稀缺资源**：不是往里塞得越多越好，分层、按需加载和适时压缩都是真正在工程里保命的手段。
- **往深了做就是轻量操作系统**：一旦引入任务队列、持久化状态、后台调度和目录隔离，它干的其实就是一个迷你 OS 的活。

## 写在后面

很多人天天用 Claude Code 或 Cursor，知道它好用，但一直觉得里面是个神秘黑盒。这个项目最好的地方，就是不用你去啃几万行商业源码，花半天顺着 12 节课敲一遍，整个骨架就彻底透明了。

大模型本身已经具备规划和推理能力了，工程上要做的其实就三件事：给它顺手的工具、套一个稳当的循环、然后别加太多多余的限制挡它路。

- GitHub 仓库：[https://github.com/shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)
- 在线中文文档：[https://learn.shareai.run/zh/](https://learn.shareai.run/zh/)
