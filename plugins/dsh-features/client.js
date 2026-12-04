/**
 * DSH features — one dashboard for everything DeepSeek Harness can do.
 *
 * The left sidebar contributes a row that opens a full page in the main column:
 * a dark overview screen with a live clock, KPI tiles taken from this checkout,
 * a category rail with counts, a search field, and a card grid. Every card names
 * one capability in one sentence and lists the model-facing tools that expose
 * it; clicking a card opens a detail sheet. A 中文 / EN switch drives the whole
 * page, while the sidebar row label follows the interface language through the
 * plugin's locale resources.
 *
 * The catalog below is the substance of the plugin. It is grouped by capability
 * area and is deliberately exhaustive rather than promotional.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-features',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useState } = React

    const NS = 'dsh-features'
    const PANEL_ID = 'features'

    const EN = {
      panel: 'DSH features',
      subtitle: 'Capability overview',
    }

    const ZH = {
      panel: 'DSH 功能总览',
      subtitle: '整机能力大屏',
    }

    /**
     * Capability areas. `color` is the accent used for the rail dot, the card
     * stripe, the chip, and the detail sheet.
     */
    const CATS = [
      { id: 'chat', zh: '对话与模型', en: 'Chat & models', color: '#5B8DEF' },
      { id: 'tools', zh: '工具与执行', en: 'Tools & execution', color: '#22B8A6' },
      { id: 'subagent', zh: '子代理与编排', en: 'Subagents', color: '#A97BFF' },
      { id: 'knowledge', zh: '知识与检索', en: 'Knowledge', color: '#F2A93B' },
      { id: 'automation', zh: '自动化与计划', en: 'Automation', color: '#4ECB71' },
      { id: 'human', zh: '人机协同', en: 'Human in the loop', color: '#FF7A9C' },
      { id: 'connect', zh: '外部与连接', en: 'Connections', color: '#3FC1E8' },
      { id: 'ui', zh: '界面与插件', en: 'UI & plugins', color: '#8E9BFF' },
      { id: 'infra', zh: '数据与基础设施', en: 'Data & runtime', color: '#7A8CA8' },
    ]

    /** Page chrome; the page has its own language switch, so copy lives here. */
    const COPY = {
      zh: {
        title: 'DeepSeek Harness 功能总览',
        subtitle: '一个 Agent 运行时能做的全部事情：对话、工具、子代理、编排、连接与插件',
        search: '搜索功能、工具名…',
        all: '全部',
        kpiEntries: '功能条目',
        kpiCats: '能力分类',
        kpiTools: '工具包',
        kpiBackends: '子代理后端',
        kpiUi: '界面插件包',
        kpiServices: '服务与插件包',
        tools: '模型可见工具',
        empty: '没有匹配的功能',
        emptyHint: '换一个关键词，或切回「全部」。',
        close: '关闭',
        hint: '点击卡片查看详情',
        lang: 'EN',
        backends: '进程内 spawn / fork、跨进程 ACP / DSH SDK、Claude Code、Codex',
        footer:
          '目录按能力域手工汇总自当前 checkout 的 packages/ 与可用工具；工具名即模型实际可调用的入口。',
      },
      en: {
        title: 'DeepSeek Harness capability overview',
        subtitle:
          'Everything one agent runtime does: conversations, tools, subagents, orchestration, connections and plugins',
        search: 'Search features and tool names…',
        all: 'All',
        kpiEntries: 'Features',
        kpiCats: 'Categories',
        kpiTools: 'Tool packages',
        kpiBackends: 'Subagent backends',
        kpiUi: 'Client UI packages',
        kpiServices: 'Service packages',
        tools: 'Model-facing tools',
        empty: 'No matching feature',
        emptyHint: 'Try another word, or switch back to All.',
        close: 'Close',
        hint: 'Click a card for detail',
        lang: '中文',
        backends: 'in-process spawn / fork, out-of-process ACP / DSH SDK, Claude Code, Codex',
        footer:
          'Hand-grouped from this checkout: packages/ plus the tools the running agent can actually call.',
      },
    }

    /**
     * The catalog. Each entry is `{ cat, zh: [name, description], en: [...],
     * tools: [...] }`; `tools` lists the model-facing tool names that expose the
     * capability and is omitted when the capability is a runtime or UI
     * mechanism rather than a tool.
     */
    const FEATURES = [
      // --- Chat & models ---------------------------------------------------
      {
        cat: 'chat',
        zh: ['多模型接入', 'LLM 供应商注册表：DeepSeek、OpenAI 兼容、Gemini、Grok 等按配置接入，会话里随时切换。'],
        en: ['Multi-provider models', 'A provider registry: DeepSeek, OpenAI-compatible, Gemini, Grok and more, switchable per session.'],
      },
      {
        cat: 'chat',
        zh: ['模型选择与会话席位', '设置默认模型、当前会话临时换模型，选择写入会话日志并可回溯。'],
        en: ['Model selection', 'Set the default model and switch the current session; the choice is logged and replayable.'],
        tools: ['session.selectModel'],
      },
      {
        cat: 'chat',
        zh: ['代理预设', '用 Cordis YAML 声明一套 Agent 能力组合，不同预设决定这个 Agent 能看见哪些工具与技能。'],
        en: ['Agent presets', 'Declare an agent capability composition in Cordis YAML; the preset decides which tools and skills an agent sees.'],
      },
      {
        cat: 'chat',
        zh: ['上下文自动压缩', '接近预算时自动压缩历史，只保留任务关键事实，长会话可继续推进。'],
        en: ['Automatic compaction', 'Compresses history near the budget, keeping task-critical facts so long sessions keep moving.'],
      },
      {
        cat: 'chat',
        zh: ['权限与审批', '只读 / 工作区写入 / 完全访问等权限预设，越权操作走审批瀑布，默认失败关闭。'],
        en: ['Permissions and approval', 'Permission presets from read-only to full access; denied operations go through an approval waterfall, fail-closed by default.'],
        tools: ['user-approval'],
      },
      {
        cat: 'chat',
        zh: ['事件溯源会话', '每个请求、工具调用与结果都是会话事件，可恢复、可回放、可审计。'],
        en: ['Event-sourced sessions', 'Every request, tool call and result is a session event: resumable, replayable, auditable.'],
        tools: ['session'],
      },
      {
        cat: 'chat',
        zh: ['标题、大纲与统计', '自动生成会话标题，提供整段会话的回合大纲、对话计数与历时统计。'],
        en: ['Titles, outline, stats', 'Generated session titles plus a turn outline, conversation counts and wall times.'],
      },
      {
        cat: 'chat',
        zh: ['会话检索与导出', 'SQLite FTS5 全文检索历史会话，导出 ZIP 或复制为 Markdown。'],
        en: ['Session search and export', 'SQLite FTS5 full-text search across past sessions, ZIP export and Markdown copy.'],
      },
      {
        cat: 'chat',
        zh: ['侧边对话', '从当前回合分叉出一段副对话，在右侧栏并行探讨而不污染主线。'],
        en: ['Side conversation', 'Branch the current point into a side conversation in the right sidebar without disturbing the main line.'],
      },

      // --- Tools & execution ----------------------------------------------
      {
        cat: 'tools',
        zh: ['命令执行', 'bash 与 pwsh 工具，前台同步执行，也可转为后台任务。'],
        en: ['Command execution', 'The bash and pwsh tools, run in the foreground or handed to a background job.'],
        tools: ['bash', 'pwsh'],
      },
      {
        cat: 'tools',
        zh: ['持久终端', 'Owner 隔离的 PTY 会话，可反复发送、读取、发信号，Web 右侧栏可见。'],
        en: ['Persistent terminals', 'Owner-isolated PTY sessions with repeated sends, reads and signals, visible in the Web sidebar.'],
        tools: ['terminal'],
      },
      {
        cat: 'tools',
        zh: ['文件读写与编辑', '读取、写入、定点编辑与整块补丁，全部经由文件系统服务。'],
        en: ['Filesystem reads and edits', 'Read, write, targeted edit and multi-file patch, all through the filesystem service.'],
        tools: ['read', 'write', 'edit', 'apply_patch'],
      },
      {
        cat: 'tools',
        zh: ['路径与内容检索', '内置 ripgrep：glob 按路径找文件，grep 按正则搜内容。'],
        en: ['Path and content search', 'Bundled ripgrep: glob finds files by path, grep searches contents by regex.'],
        tools: ['glob', 'grep'],
      },
      {
        cat: 'tools',
        zh: ['代码智能', 'LSP 接入：跳转定义、查找引用与实现、悬停信息。'],
        en: ['Code intelligence', 'LSP access: go to definition, find references and implementations, hover.'],
        tools: ['lsp'],
      },
      {
        cat: 'tools',
        zh: ['后台任务', '长命令转后台并行，随时列任务、取增量输出、终止进程。'],
        en: ['Background jobs', 'Long commands run in the background; list jobs, stream output, kill them.'],
        tools: ['job_list', 'job_output', 'job_kill'],
      },
      {
        cat: 'tools',
        zh: ['输出溢出与取回', '超长工具输出落盘并返回定位符，需要时再分段读回。'],
        en: ['Output spill', 'Oversized tool text goes to disk behind a locator and is read back on demand.'],
        tools: ['spill'],
      },
      {
        cat: 'tools',
        zh: ['沙箱执行', '进程级隔离，被拒绝的文件操作作为策略拒绝显式上报，而不是静默失败。'],
        en: ['Sandboxed execution', 'Process confinement that reports a denied file operation as a policy denial instead of failing silently.'],
        tools: ['sandbox'],
      },
      {
        cat: 'tools',
        zh: ['工具超时', '每个工具可挂一个截止时间，超时以 TOOL_TIMEOUT 结束该次调用。'],
        en: ['Tool timeouts', 'A per-tool deadline armed on the execution signal, ending the call as TOOL_TIMEOUT.'],
      },
      {
        cat: 'tools',
        zh: ['PTC 程序化调用', '在沙箱 Node 运行时里用代码批量调用工具，把多步操作写成一段程序。'],
        en: ['Programmatic tool calling', 'Call tools from code inside a sandboxed Node runtime, turning many steps into one program.'],
      },

      // --- Subagents -------------------------------------------------------
      {
        cat: 'subagent',
        zh: ['子代理委派', '把独立任务交给子代理在独立上下文里做完，只回结论，主线上下文不被污染。'],
        en: ['Subagent delegation', 'Hand an independent task to a subagent in its own context; only the result returns to the main line.'],
        tools: ['subagent'],
      },
      {
        cat: 'subagent',
        zh: ['继承当前对话的子代理', '子代理带着已完成回合作为种子启动，适合跟进分析、复查与续写。'],
        en: ['Forked subagent', 'A child seeded with this conversation so far, for follow-up analysis, review and continuation.'],
        tools: ['subagent_fork'],
      },
      {
        cat: 'subagent',
        zh: ['外部 CLI 代理', 'Claude Code 与 Codex 作为一次性子代理后端，各自跑官方协议。'],
        en: ['External CLI agents', 'Claude Code and Codex as one-shot subagent backends over their official protocols.'],
        tools: ['subagent_claude_code', 'subagent_codex'],
      },
      {
        cat: 'subagent',
        zh: ['跨进程代理', 'ACP 与 DSH TypeScript SDK 子代理在独立进程里运行，互不干扰。'],
        en: ['Out-of-process agents', 'ACP and DSH TypeScript SDK subagents run in their own processes, isolated from the parent.'],
        tools: ['subagent-acp', 'subagent-dsh-sdk'],
      },
      {
        cat: 'subagent',
        zh: ['子代理控制', '查看整棵子代理树、投递消息、等待结果、打断或继续一个空闲子代理。'],
        en: ['Subagent control', 'Inspect the whole subagent tree, deliver messages, wait for results, interrupt or continue an idle child.'],
        tools: ['list_agents', 'send_message', 'wait_agent'],
      },
      {
        cat: 'subagent',
        zh: ['工作流编排', '写一段 JavaScript 脚本扇出大量子代理：阶段、并行、pipeline、结构化结果。'],
        en: ['Workflow orchestration', 'A JavaScript script fans work out across many subagents with phases, parallelism, pipelines and structured results.'],
        tools: ['workflow'],
      },
      {
        cat: 'subagent',
        zh: ['代理团队', '一张共享任务 DAG 与 Web 任务板，让多个子代理协同同一份任务清单。'],
        en: ['Agent teams', 'A shared task DAG and Web task board so several subagents work one task list.'],
        tools: ['agentTeams'],
      },
      {
        cat: 'subagent',
        zh: ['Ralph 循环', '反复启动全新的子代理迭代同一目标，直到收敛，适合长尾自我修正。'],
        en: ['Ralph loop', 'Repeatedly starts a fresh agent on the same objective until it converges.'],
        tools: ['ralph'],
      },
      {
        cat: 'subagent',
        zh: ['工作流运行视图', '工作流作为会话节点出现，可展开查看每个成员代理的对话。'],
        en: ['Workflow run view', 'A workflow appears as a conversation node whose member agents can be disclosed and read.'],
      },
      {
        cat: 'subagent',
        zh: ['子代理设置', '配置递归深度、并发上限、默认子代理模型与可用模型白名单。'],
        en: ['Subagent settings', 'Recursion depth, parallel capacity, the default subagent model and the models a parent may choose.'],
      },

      // --- Knowledge -------------------------------------------------------
      {
        cat: 'knowledge',
        zh: ['技能 Skills', '按需加载的指令包，只在任务匹配时进入上下文，可自建并复用。'],
        en: ['Skills', 'Instruction packs loaded on demand only when a task matches, reusable and creatable.'],
        tools: ['skill', 'create_skill'],
      },
      {
        cat: 'knowledge',
        zh: ['联网检索', 'web_search 合并多查询，web_fetch 取回指定 URL 正文。'],
        en: ['Web access', 'web_search merges several queries; web_fetch returns a specific URL as text.'],
        tools: ['web_search', 'web_fetch'],
      },
      {
        cat: 'knowledge',
        zh: ['@ 引用', '在输入框用 @ 引用工作区文件、历史会话与子代理，内容随请求一起送达。'],
        en: ['@ references', 'Reference workspace files, past sessions and subagents from the composer; the content travels with the request.'],
      },
      {
        cat: 'knowledge',
        zh: ['会话历史查询', '在授权范围内搜索、追踪并读取历史会话事件。'],
        en: ['Session history tools', 'Search, trace and read past session events within the authorization of the workspace.'],
        tools: ['tool-session-query', 'tool-session-list'],
      },
      {
        cat: 'knowledge',
        zh: ['工作区文件树与预览', '懒加载目录树、多窗口文件面板，Markdown、代码、图片、PDF、Office 内联预览。'],
        en: ['Workspace files and previews', 'Lazy directory trees and file panes with inline Markdown, code, image, PDF and Office previews.'],
      },
      {
        cat: 'knowledge',
        zh: ['运行时自省', '只读查看正在运行的服务、方法签名、配置与客户端插槽，写插件前先查真身。'],
        en: ['Runtime inspection', 'Read-only discovery of running services, method signatures, config and client slots before writing a plugin.'],
        tools: ['cordis_inspect'],
      },
      {
        cat: 'knowledge',
        zh: ['长期记忆与项目文档', '运行时热记忆注入每一轮，项目文档按需检索，跨会话保留结论。'],
        en: ['Durable memory and documents', 'Hot runtime memory injected every turn plus searchable project documents across sessions.'],
        tools: ['mnemon_runtime_memory', 'mnemon_recall'],
      },

      // --- Automation ------------------------------------------------------
      {
        cat: 'automation',
        zh: ['待办清单', 'todo_write 维护一份任务清单并显示进度，多步工作有可见的状态。'],
        en: ['Todo list', 'todo_write keeps a task list with visible progress for multi-step work.'],
        tools: ['todo_write'],
      },
      {
        cat: 'automation',
        zh: ['计划模式', '先产出计划再动手，计划卡片留在对话记录里可回看。'],
        en: ['Plan mode', 'Produce a plan before acting; the plan card stays in the transcript.'],
        tools: ['plan'],
      },
      {
        cat: 'automation',
        zh: ['会话目标', '声明一个可持久化的目标，跨自动续跑轮次持续推进，直到真正达成。'],
        en: ['Session goals', 'Declare a persisted goal that keeps the session working across automatic continuation rounds until it is achieved.'],
        tools: ['create_goal', 'update_goal', 'get_goal'],
      },
      {
        cat: 'automation',
        zh: ['定时任务', '用 RFC 5545 RRULE 周期把指令投递到本会话或新会话，可暂停、改期、删除。'],
        en: ['Scheduled tasks', 'RRULE schedules deliver an instruction to this session or a new one, pausable, editable and removable.'],
        tools: ['schedule_create', 'schedule_list', 'schedule_view', 'schedule_edit'],
      },
      {
        cat: 'automation',
        zh: ['Webhook 触发', '外部 HTTP 回调直接创建会话，含签名校验的 GitHub 适配器。'],
        en: ['Webhooks', 'An inbound HTTP callback creates a session, with a signature-verifying GitHub adapter.'],
      },
      {
        cat: 'automation',
        zh: ['行动卡片', '回答下方的可点操作卡片与状态提示，把下一步做成按钮。'],
        en: ['Action cards', 'Clickable action cards with status notices under an answer.'],
      },
      {
        cat: 'automation',
        zh: ['向其它会话发消息', '模型可以给指定会话投递消息并拿到接收回执。'],
        en: ['Cross-session messaging', 'The model sends a message to another session and gets an acceptance receipt.'],
        tools: ['tool-session-control'],
      },

      // --- Human in the loop ----------------------------------------------
      {
        cat: 'human',
        zh: ['向用户提问', '运行中暂停并弹出选择题或填空题，答案回到下一步。'],
        en: ['Ask the user', 'Pause mid-run with a choice or free-text question; the answer arrives at the next step.'],
        tools: ['ask_user_question'],
      },
      {
        cat: 'human',
        zh: ['授权与审批通道', '一次性权限决策交给人工，失败关闭；被拒后可用更宽权限重试同一步。'],
        en: ['Approval channel', 'One-shot permission decisions go to the human, fail-closed, with an escalated retry of the same step.'],
      },
      {
        cat: 'human',
        zh: ['语音输入与朗读', 'DeepSeek ASR 把语音转成提示词，TTS 把回答读出来。'],
        en: ['Speech in and out', 'DeepSeek ASR turns speech into a prompt; TTS reads an answer aloud.'],
      },
      {
        cat: 'human',
        zh: ['运行中打断与纠偏', '代理工作时随时发新指令，它在下一步看到并调整方向。'],
        en: ['Steering mid-run', 'Send a new instruction while the agent works; it sees the change at its next step.'],
      },
      {
        cat: 'human',
        zh: ['命令与快捷键', '输入框 / 命令面板、@ 触发器、可自定义并录制键盘快捷键。'],
        en: ['Commands and shortcuts', 'The / command palette, the @ trigger, and recordable, customizable keyboard shortcuts.'],
      },
      {
        cat: 'human',
        zh: ['消息反馈', '每条回答可点赞或点踩并附文字，反馈与匿名身份关联上报。'],
        en: ['Message feedback', 'Like or dislike any answer with written feedback, correlated through an anonymous identity.'],
      },

      // --- Connections -----------------------------------------------------
      {
        cat: 'connect',
        zh: ['MCP 外部工具', '接入任意 MCP 服务器，其工具自动进入工具表，可配置、可停用。'],
        en: ['MCP servers', 'Connect any MCP server; its tools join the tool table and can be configured or disabled.'],
        tools: ['mcp'],
      },
      {
        cat: 'connect',
        zh: ['SSH 远程执行', '通过共享 OpenSSH 连接在远端跑命令与开持久终端。'],
        en: ['SSH execution', 'Run commands and open persistent terminals on a remote host over a shared OpenSSH connection.'],
        tools: ['ssh'],
      },
      {
        cat: 'connect',
        zh: ['浏览器自动化', '驱动浏览器打开页面、点击、截图，并可录制操作 GIF。'],
        en: ['Browser automation', 'Drive a browser to navigate, click and screenshot, and record the run as a GIF.'],
        tools: ['browser-use'],
      },
      {
        cat: 'connect',
        zh: ['电脑操作', '截屏、点击、输入、热键操作真实桌面，含 Windows 驱动与凭据通道。'],
        en: ['Computer use', 'Screenshot, click, type and hotkey on a real desktop, with a Windows driver and credential channel.'],
        tools: ['computer-use'],
      },
      {
        cat: 'connect',
        zh: ['Office 文档', 'Word、Excel、PowerPoint 的生成、读取、编辑、渲染、格式转换与公式重算。'],
        en: ['Office documents', 'Create, read, edit, render, convert and recalculate Word, Excel and PowerPoint files.'],
        tools: ['document_render', 'document_convert', 'document_recalculate'],
      },
      {
        cat: 'connect',
        zh: ['官方连接器', '腾讯文档、腾讯会议、企业微信等连接器，账号从插件页授权。'],
        en: ['Official connectors', 'Tencent Docs, Tencent Meeting, WeCom and more, authorized from the Plugins page.'],
      },
      {
        cat: 'connect',
        zh: ['图像生成与编辑', '文生图、改图、批量生成与画布编辑，按 provider 配置。'],
        en: ['Image generation and editing', 'Text-to-image, edits, batches and canvas composition, configured per provider.'],
        tools: ['generate_image', 'edit_image'],
      },

      // --- UI & plugins ----------------------------------------------------
      {
        cat: 'ui',
        zh: ['插件市场', '浏览已配置的插件市场索引，查版本、看详情并一键安装。'],
        en: ['Plugin market', 'Browse configured market indexes, inspect versions and install a bundle in one step.'],
        tools: ['plugin_market'],
      },
      {
        cat: 'ui',
        zh: ['插件管理', '安装、启用停用、重试与组合已装插件，改动按声明方式生效。'],
        en: ['Plugin management', 'Install, enable, disable, retry and compose installed plugins; changes apply as declared.'],
        tools: ['plugin_manager'],
      },
      {
        cat: 'ui',
        zh: ['左侧栏入口', '会话多级树、搜索与分组，插件可注册自己的入口行与整页面板。'],
        en: ['Left sidebar entries', 'Session tree with search and grouping; plugins register their own entry rows and full pages.'],
      },
      {
        cat: 'ui',
        zh: ['右侧栏面板', '文件、终端、浏览器、文档预览多标签停靠，随会话保存状态。'],
        en: ['Right sidebar panes', 'Docked tabs for files, terminals, browser and document previews, with session-bound state.'],
      },
      {
        cat: 'ui',
        zh: ['三栏布局与停靠', '可拖拽的三栏 AppFrame、分屏树与视图状态服务。'],
        en: ['Three-column layout', 'A draggable three-column frame, split-tree engine and a navigation service.'],
      },
      {
        cat: 'ui',
        zh: ['主题与设计令牌', '浅色 / 深色 / 跟随系统，统一 --dsw-* 令牌供所有界面复用。'],
        en: ['Theme and tokens', 'Light, dark and system themes over shared --dsw-* design tokens.'],
      },
      {
        cat: 'ui',
        zh: ['双语与本地化文案', '界面文案由 locale 字典与插件语言资源提供，中英各自成篇。'],
        en: ['Localized copy', 'Interface text comes from locale dictionaries and per-plugin language resources.'],
      },
      {
        cat: 'ui',
        zh: ['客户端热重载', '客户端插件改动经 HMR 推送到浏览器，不必重启宿主。'],
        en: ['Client hot reload', 'Client plugin edits reach the browser over HMR without restarting the host.'],
      },
      {
        cat: 'ui',
        zh: ['投递物与文件对比', '变更文件卡片、逐文件差异对比，以及回答里可点的文件引用。'],
        en: ['Deliverables and diffs', 'Changed-files cards, per-file comparisons and clickable file references in the answer.'],
        tools: ['present'],
      },
      {
        cat: 'ui',
        zh: ['轨迹查看', '事件账本与各工具耗时总览，可下钻到每一次工具结果。'],
        en: ['Trajectory view', 'An event ledger and timing overview that drills into every tool result.'],
      },
      {
        cat: 'ui',
        zh: ['插件开发 API', 'Cordis 服务、插槽、事件、Config 与客户端模块加载器，写插件即扩展 DSH 本身。'],
        en: ['Plugin development API', 'Cordis services, slots, events, Config and the client module loader: writing a plugin extends DSH itself.'],
      },

      // --- Data & runtime --------------------------------------------------
      {
        cat: 'infra',
        zh: ['存储与数据域', 'KV 域抽象、SQLite 与 JSON 后端，带 schema 校验与事件。'],
        en: ['Storage and domains', 'A KV domain abstraction over SQLite and JSON backends, with schema validation and events.'],
      },
      {
        cat: 'infra',
        zh: ['附件与文件上传', '不可变附件存储与浏览器上传，消息里的图片文件可长期回看。'],
        en: ['Attachments and uploads', 'Immutable attachment storage plus browser upload, so images in messages stay readable.'],
      },
      {
        cat: 'infra',
        zh: ['工作区实体', '工作区的持久记录、多会话挂载与重连安全的状态传输。'],
        en: ['Workspace entities', 'Durable workspace records, multi-session attachment and reconnect-safe state transport.'],
      },
      {
        cat: 'infra',
        zh: ['Token 计量', '可回放感知的 token 统计，用于预算判断与界面展示。'],
        en: ['Token metering', 'Replay-aware token measurement for budgeting and display.'],
      },
      {
        cat: 'infra',
        zh: ['遥测与匿名身份', '会话遥测、脱敏上报与匿名用户标识，用于反馈关联。'],
        en: ['Telemetry and identity', 'Session telemetry, redacted reporting and an anonymous user id for feedback correlation.'],
      },
      {
        cat: 'infra',
        zh: ['SDK 与协议', 'TypeScript / Python SDK、JSON-RPC 与 ACP 自动化接入，从外部驱动一个 Agent。'],
        en: ['SDKs and protocols', 'TypeScript and Python SDKs, JSON-RPC and ACP, driving an agent from outside.'],
      },
      {
        cat: 'infra',
        zh: ['时间与超时原语', '每步注入当前时间与已用时长，严格时区解析与超时、截止时间原语。'],
        en: ['Time and timeout primitives', 'Per-step time context, strict zone parsing, timeout and deadline primitives.'],
      },
      {
        cat: 'infra',
        zh: ['会话快照与回放', '期望输出快照、录制会话回放与相邻版本格式迁移。'],
        en: ['Snapshots and replay', 'Expected-output snapshots, recorded session replay and adjacent-version format migration.'],
      },
    ]

    /** Fixed counts read from the checkout this plugin ships from. */
    const TOTALS = {
      toolPackages: 38,
      subagentBackends: 6,
      clientUiPackages: 82,
      servicePackages: 419,
    }

    function Glyph(props) {
      const size = props.size ?? 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 20 20',
        fill: 'none',
        stroke: props.color ?? 'currentColor',
        strokeWidth: props.strokeWidth ?? 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, props.children)
    }

    /** Layers mark: the plugin's own glyph, used for the sidebar row and header. */
    function LayersGlyph(props) {
      return h(Glyph, { size: props.size ?? 16, strokeWidth: 1.5 },
        h('path', { d: 'M10 2.8l7 3.5-7 3.5-7-3.5z' }),
        h('path', { d: 'M3 10.4l7 3.5 7-3.5M3 13.9l7 3.5 7-3.5' }))
    }

    const CAT_GLYPHS = {
      chat: props => h(Glyph, props, h('path', { d: 'M3.4 5.2h13.2v8.4H9.6l-3.8 3.1v-3.1H3.4z' })),
      tools: props => h(Glyph, props,
        h('rect', { x: 2.6, y: 3.8, width: 14.8, height: 12.4, rx: 2.6 }),
        h('path', { d: 'M6.2 8.6l2.3 2.1-2.3 2.1M11.2 12.9h3.2' })),
      subagent: props => h(Glyph, props,
        h('circle', { cx: 4.9, cy: 4.5, r: 1.9 }),
        h('circle', { cx: 4.9, cy: 15.5, r: 1.9 }),
        h('circle', { cx: 15.1, cy: 10, r: 1.9 }),
        h('path', { d: 'M6.8 5.4l6.4 3.7M6.8 14.6l6.4-3.7' })),
      knowledge: props => h(Glyph, props,
        h('circle', { cx: 8.7, cy: 8.7, r: 4.7 }),
        h('path', { d: 'M12.2 12.2l4.3 4.3' })),
      automation: props => h(Glyph, props,
        h('circle', { cx: 10, cy: 10, r: 6.6 }),
        h('path', { d: 'M10 5.9V10l2.9 1.8' })),
      human: props => h(Glyph, props,
        h('circle', { cx: 10, cy: 6.5, r: 3 }),
        h('path', { d: 'M4.5 16.4c1-3 3-4.5 5.5-4.5s4.5 1.5 5.5 4.5' })),
      connect: props => h(Glyph, props,
        h('circle', { cx: 10, cy: 10, r: 6.6 }),
        h('path', { d: 'M3.4 10h13.2M10 3.4c2 1.9 3 4.1 3 6.6s-1 4.7-3 6.6c-2-1.9-3-4.1-3-6.6s1-4.7 3-6.6z' })),
      ui: props => h(Glyph, props,
        h('rect', { x: 2.8, y: 3.6, width: 14.4, height: 12.8, rx: 2.4 }),
        h('path', { d: 'M7.7 3.6v12.8M7.7 9.6h9.5' })),
      infra: props => h(Glyph, props,
        h('path', { d: 'M10 3.2l6.6 3.3L10 9.8 3.4 6.5z' }),
        h('path', { d: 'M3.4 10.2l6.6 3.3 6.6-3.3M3.4 13.6l6.6 3.3 6.6-3.3' })),
    }

    function CategoryGlyph(props) {
      const draw = CAT_GLYPHS[props.id] ?? CAT_GLYPHS.infra
      return draw({ size: props.size ?? 14, color: props.color })
    }

    function CloseGlyph(props) {
      return h(Glyph, { size: props.size ?? 13, strokeWidth: 1.8 },
        h('path', { d: 'M5.4 5.4l9.2 9.2M14.6 5.4l-9.2 9.2' }))
    }

    function pad(value) {
      return String(value).padStart(2, '0')
    }

    /** The main-column panel: KPI tiles, category rail, search, and the card grid. */
    function FeaturesPage() {
      const [lang, setLang] = useState('zh')
      const [category, setCategory] = useState('all')
      const [query, setQuery] = useState('')
      const [open, setOpen] = useState(null)
      const [now, setNow] = useState(() => new Date())

      const copy = COPY[lang]

      useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 1000)
        return () => window.clearInterval(timer)
      }, [])

      const catById = useMemo(() => {
        const map = new Map()
        for (const cat of CATS) map.set(cat.id, cat)
        return map
      }, [])

      const entries = useMemo(() => FEATURES.map((feature, index) => ({
        id: index + 1,
        cat: feature.cat,
        name: feature[lang][0],
        desc: feature[lang][1],
        tools: feature.tools ?? [],
      })), [lang])

      const counts = useMemo(() => {
        const map = new Map()
        for (const entry of entries) map.set(entry.cat, (map.get(entry.cat) ?? 0) + 1)
        return map
      }, [entries])

      const needle = query.trim().toLowerCase()
      const visible = useMemo(() => entries.filter(entry => {
        if (category !== 'all' && entry.cat !== category) return false
        if (needle === '') return true
        const haystack = [entry.name, entry.desc, ...entry.tools].join(' ').toLowerCase()
        return haystack.includes(needle)
      }), [entries, category, needle])

      const clock = pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds())

      const kpis = [
        { value: String(FEATURES.length), label: copy.kpiEntries },
        { value: String(CATS.length), label: copy.kpiCats },
        { value: String(TOTALS.toolPackages), label: copy.kpiTools },
        { value: String(TOTALS.subagentBackends), label: copy.kpiBackends },
        { value: String(TOTALS.clientUiPackages), label: copy.kpiUi },
        { value: String(TOTALS.servicePackages), label: copy.kpiServices },
      ]

      const openCat = open === null ? null : catById.get(open.cat)

      return h('div', { className: 'dsh-feat-root' },
        h('style', null, CSS),

        h('header', { className: 'dsh-feat-head' },
          h('div', { className: 'dsh-feat-brand' },
            h('span', { className: 'dsh-feat-logo' }, h(LayersGlyph, { size: 20 })),
            h('div', { className: 'dsh-feat-brand-text' },
              h('div', { className: 'dsh-feat-eyebrow' },
                h('span', { className: 'dsh-feat-livedot' }),
                'DEEPSEEK HARNESS'),
              h('h1', { className: 'dsh-feat-title' }, copy.title),
              h('p', { className: 'dsh-feat-sub' }, copy.subtitle))),
          h('div', { className: 'dsh-feat-head-right' },
            h('span', { className: 'dsh-feat-clock' }, clock),
            h('button', {
              type: 'button',
              className: 'dsh-feat-lang',
              onClick: () => setLang(lang === 'zh' ? 'en' : 'zh'),
            }, copy.lang))),

        h('div', { className: 'dsh-feat-kpis' }, kpis.map(kpi =>
          h('div', { className: 'dsh-feat-kpi', key: kpi.label },
            h('div', { className: 'dsh-feat-kpi-num' }, kpi.value),
            h('div', { className: 'dsh-feat-kpi-label' }, kpi.label)))),

        h('div', { className: 'dsh-feat-toolbar' },
          h('div', { className: 'dsh-feat-chips' },
            h('button', {
              type: 'button',
              key: 'all',
              className: 'dsh-feat-chip' + (category === 'all' ? ' is-on' : ''),
              onClick: () => setCategory('all'),
            },
              h('span', { className: 'dsh-feat-dot', style: { background: '#9FB2D8' } }),
              copy.all,
              h('span', { className: 'dsh-feat-count' }, String(entries.length))),
            CATS.map(cat => h('button', {
              type: 'button',
              key: cat.id,
              className: 'dsh-feat-chip' + (category === cat.id ? ' is-on' : ''),
              onClick: () => setCategory(cat.id),
            },
              h('span', { className: 'dsh-feat-dot', style: { background: cat.color } }),
              cat[lang],
              h('span', { className: 'dsh-feat-count' }, String(counts.get(cat.id) ?? 0))))),
          h('label', { className: 'dsh-feat-search' },
            h('span', { className: 'dsh-feat-search-label' }, copy.search),
            h('input', {
              type: 'text',
              value: query,
              placeholder: copy.search,
              'aria-label': copy.search,
              onChange: event => setQuery(event.target.value),
            }))),

        visible.length === 0
          ? h('div', { className: 'dsh-feat-empty' },
              h('div', { className: 'dsh-feat-empty-title' }, copy.empty),
              h('div', { className: 'dsh-feat-empty-hint' }, copy.emptyHint))
          : h('div', { className: 'dsh-feat-grid' }, visible.map(entry => {
              const cat = catById.get(entry.cat)
              return h('button', {
                type: 'button',
                key: entry.id,
                className: 'dsh-feat-card',
                style: { '--feat-accent': cat.color },
                onClick: () => setOpen(entry),
              },
                h('div', { className: 'dsh-feat-card-top' },
                  h('span', { className: 'dsh-feat-card-idx' }, pad(entry.id)),
                  h('span', { className: 'dsh-feat-card-cat' },
                    h(CategoryGlyph, { id: entry.cat, size: 12, color: cat.color }),
                    cat[lang])),
                h('h3', { className: 'dsh-feat-card-title' }, entry.name),
                h('p', { className: 'dsh-feat-card-desc' }, entry.desc),
                entry.tools.length > 0
                  ? h('div', { className: 'dsh-feat-card-tools' },
                      entry.tools.slice(0, 3).map(tool => h('code', { className: 'dsh-feat-code', key: tool }, tool)),
                      entry.tools.length > 3
                        ? h('span', { className: 'dsh-feat-more' }, '+' + (entry.tools.length - 3))
                        : null)
                  : null)
            })),

        open === null
          ? null
          : h('div', {
              className: 'dsh-feat-overlay',
              role: 'dialog',
              'aria-modal': 'true',
              onClick: () => setOpen(null),
            },
              h('div', {
                className: 'dsh-feat-sheet',
                style: { '--feat-accent': openCat.color },
                onClick: event => event.stopPropagation(),
              },
                h('div', { className: 'dsh-feat-sheet-top' },
                  h('span', { className: 'dsh-feat-card-idx' }, pad(open.id)),
                  h('span', { className: 'dsh-feat-card-cat' },
                    h(CategoryGlyph, { id: open.cat, size: 13, color: openCat.color }),
                    openCat[lang]),
                  h('span', { className: 'dsh-feat-sheet-spacer' }),
                  h('button', {
                    type: 'button',
                    className: 'dsh-feat-close',
                    'aria-label': copy.close,
                    onClick: () => setOpen(null),
                  }, h(CloseGlyph, { size: 13 }))),
                h('h2', { className: 'dsh-feat-sheet-title' }, open.name),
                h('p', { className: 'dsh-feat-sheet-desc' }, open.desc),
                open.tools.length > 0
                  ? h('div', { className: 'dsh-feat-sheet-block' },
                      h('div', { className: 'dsh-feat-sheet-label' }, copy.tools),
                      h('div', { className: 'dsh-feat-sheet-tools' },
                        open.tools.map(tool => h('code', { className: 'dsh-feat-code', key: tool }, tool))))
                  : null,
                h('button', {
                  type: 'button',
                  className: 'dsh-feat-btn',
                  onClick: () => setOpen(null),
                }, copy.close))),

        h('footer', { className: 'dsh-feat-foot' },
          h('span', { className: 'dsh-feat-hint' }, copy.hint),
          h('span', { className: 'dsh-feat-foot-sep' }, '·'),
          h('span', null, copy.footer)))
    }

    const CSS = `
.dsh-feat-root {
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 22px 26px 44px;
  color: #e9eefb;
  font-size: 13px;
  line-height: 1.5;
  background:
    radial-gradient(920px 420px at 6% -10%, rgba(64,110,255,0.30), rgba(7,11,20,0) 62%),
    radial-gradient(760px 380px at 98% -6%, rgba(35,190,170,0.22), rgba(7,11,20,0) 60%),
    radial-gradient(1100px 620px at 50% 112%, rgba(122,90,255,0.16), rgba(7,11,20,0) 66%),
    #070b14;
}
.dsh-feat-root * { box-sizing: border-box; }

.dsh-feat-head { display: flex; align-items: flex-start; gap: 18px; flex-wrap: wrap; margin-bottom: 18px; }
.dsh-feat-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.dsh-feat-logo {
  display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; border-radius: 12px; color: #cfe0ff;
  background: linear-gradient(150deg, rgba(77,139,255,0.35), rgba(35,195,166,0.24));
  border: 1px solid rgba(160,195,255,0.28);
  box-shadow: 0 8px 22px rgba(20,60,160,0.28);
}
.dsh-feat-eyebrow {
  display: flex; align-items: center; gap: 6px;
  font-size: 10.5px; letter-spacing: 0.16em; font-weight: 600;
  color: #8FA6CE; margin-bottom: 2px;
}
.dsh-feat-livedot {
  width: 6px; height: 6px; border-radius: 50%; background: #38E0A5;
  box-shadow: 0 0 0 0 rgba(56,224,165,0.55);
  animation: dsh-feat-pulse 2.4s ease-out infinite;
}
@keyframes dsh-feat-pulse {
  0% { box-shadow: 0 0 0 0 rgba(56,224,165,0.5); }
  70% { box-shadow: 0 0 0 7px rgba(56,224,165,0); }
  100% { box-shadow: 0 0 0 0 rgba(56,224,165,0); }
}
.dsh-feat-title { margin: 0; font-size: 21px; font-weight: 620; letter-spacing: 0.01em; }
.dsh-feat-sub { margin: 3px 0 0; font-size: 12.5px; color: #93A6C8; max-width: 62ch; }
.dsh-feat-head-right { display: flex; align-items: center; gap: 10px; margin-left: auto; }
.dsh-feat-clock {
  font-variant-numeric: tabular-nums; font-size: 15px; font-weight: 600;
  letter-spacing: 0.06em; color: #BFD3F5; padding: 6px 12px; border-radius: 10px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
}
.dsh-feat-lang {
  font: inherit; font-size: 12px; font-weight: 600; color: #E4ECFF; cursor: pointer;
  padding: 6px 13px; border-radius: 10px;
  background: linear-gradient(160deg, rgba(77,139,255,0.30), rgba(35,195,166,0.20));
  border: 1px solid rgba(150,190,255,0.30);
}
.dsh-feat-lang:hover { border-color: rgba(190,215,255,0.5); }

.dsh-feat-kpis { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 11px; margin-bottom: 16px; }
.dsh-feat-kpi {
  padding: 12px 14px; border-radius: 13px;
  background: linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.024));
  border: 1px solid rgba(255,255,255,0.09);
}
.dsh-feat-kpi-num {
  font-size: 25px; font-weight: 660; letter-spacing: -0.01em; font-variant-numeric: tabular-nums;
  background: linear-gradient(120deg, #EAF1FF, #8FB6FF);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.dsh-feat-kpi-label { margin-top: 3px; font-size: 11.5px; color: #94A7C9; }

.dsh-feat-toolbar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 16px; }
.dsh-feat-chips { display: flex; gap: 7px; flex-wrap: wrap; flex: 1 1 420px; }
.dsh-feat-chip {
  display: inline-flex; align-items: center; gap: 7px; font: inherit; font-size: 12px;
  color: #B9C9E6; cursor: pointer; padding: 6px 11px; border-radius: 999px;
  background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.09);
  transition: color .15s ease, border-color .15s ease, background .15s ease;
}
.dsh-feat-chip:hover { color: #EAF1FF; border-color: rgba(180,205,255,0.35); }
.dsh-feat-chip.is-on { color: #FFFFFF; background: rgba(255,255,255,0.11); border-color: rgba(190,215,255,0.45); }
.dsh-feat-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.dsh-feat-count { font-size: 11px; color: #8FA3C6; font-variant-numeric: tabular-nums; }
.dsh-feat-chip.is-on .dsh-feat-count { color: #CBD9F2; }
.dsh-feat-search { flex: 0 1 320px; display: flex; align-items: center; }
.dsh-feat-search-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.dsh-feat-search input {
  width: 100%; font: inherit; font-size: 12.5px; color: #EAF1FF;
  padding: 8px 12px; border-radius: 10px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.10);
}
.dsh-feat-search input::placeholder { color: #7E90B2; }
.dsh-feat-search input:focus { outline: none; border-color: rgba(150,190,255,0.55); background: rgba(255,255,255,0.08); }

.dsh-feat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(252px, 1fr)); gap: 13px; }
.dsh-feat-card {
  position: relative; display: flex; flex-direction: column; gap: 7px; text-align: left;
  font: inherit; color: inherit; cursor: pointer; overflow: hidden;
  padding: 13px 15px 14px 17px; border-radius: 14px;
  background: linear-gradient(180deg, rgba(255,255,255,0.058), rgba(255,255,255,0.02));
  border: 1px solid rgba(255,255,255,0.085);
  transition: transform .16s ease, border-color .16s ease, box-shadow .16s ease, background .16s ease;
}
.dsh-feat-card::before {
  content: ''; position: absolute; left: 0; top: 13px; bottom: 13px; width: 3px; border-radius: 0 3px 3px 0;
  background: var(--feat-accent); opacity: 0.9;
}
.dsh-feat-card:hover {
  transform: translateY(-2px);
  background: linear-gradient(180deg, rgba(255,255,255,0.085), rgba(255,255,255,0.03));
  border-color: rgba(180,205,255,0.30);
  box-shadow: 0 12px 28px rgba(3,7,18,0.55);
}
.dsh-feat-card-top { display: flex; align-items: center; gap: 8px; }
.dsh-feat-card-idx {
  font-size: 10.5px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: 0.06em;
  color: #7C8FB4;
}
.dsh-feat-card-cat {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; color: #9DB0D2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dsh-feat-card-title { margin: 0; font-size: 14px; font-weight: 600; color: #F2F6FF; }
.dsh-feat-card-desc { margin: 0; font-size: 12.5px; color: #A7B7D6; }
.dsh-feat-card-tools { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; margin-top: 2px; }
.dsh-feat-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10.5px;
  color: #CFE0FF; background: rgba(120,160,255,0.14); border: 1px solid rgba(150,190,255,0.18);
  padding: 2px 6px; border-radius: 6px; white-space: nowrap;
}
.dsh-feat-more { font-size: 10.5px; color: #8798B8; }

.dsh-feat-empty {
  padding: 44px 20px; text-align: center; border-radius: 14px;
  border: 1px dashed rgba(255,255,255,0.14); background: rgba(255,255,255,0.02);
}
.dsh-feat-empty-title { font-size: 14px; font-weight: 600; }
.dsh-feat-empty-hint { margin-top: 4px; font-size: 12.5px; color: #93A6C8; }

.dsh-feat-overlay {
  position: fixed; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center;
  padding: 24px; background: rgba(4,7,14,0.66); backdrop-filter: blur(3px);
}
.dsh-feat-sheet {
  position: relative; width: min(680px, 100%); max-height: 84vh; overflow-y: auto;
  padding: 20px 22px 22px 24px; border-radius: 18px;
  background: linear-gradient(180deg, #101828, #0B1220);
  border: 1px solid rgba(255,255,255,0.12);
  box-shadow: 0 30px 80px rgba(2,5,12,0.7);
}
.dsh-feat-sheet::before {
  content: ''; position: absolute; left: 0; top: 18px; bottom: 18px; width: 3px;
  border-radius: 0 3px 3px 0; background: var(--feat-accent);
}
.dsh-feat-sheet-top { display: flex; align-items: center; gap: 9px; }
.dsh-feat-sheet-spacer { flex: 1; }
.dsh-feat-close {
  display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px;
  font: inherit; color: #B9C9E6; cursor: pointer; border-radius: 8px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.10);
}
.dsh-feat-close:hover { color: #FFFFFF; border-color: rgba(190,215,255,0.42); }
.dsh-feat-sheet-title { margin: 12px 0 0; font-size: 18px; font-weight: 640; }
.dsh-feat-sheet-desc { margin: 8px 0 0; font-size: 13.5px; color: #B4C3DE; }
.dsh-feat-sheet-block { margin-top: 16px; }
.dsh-feat-sheet-label {
  font-size: 10.5px; letter-spacing: 0.14em; font-weight: 600; color: #8FA6CE; margin-bottom: 7px;
}
.dsh-feat-sheet-tools { display: flex; flex-wrap: wrap; gap: 6px; }
.dsh-feat-btn {
  margin-top: 20px; font: inherit; font-size: 12.5px; font-weight: 600; color: #EAF1FF; cursor: pointer;
  padding: 8px 16px; border-radius: 10px;
  background: rgba(255,255,255,0.07); border: 1px solid rgba(180,205,255,0.28);
}
.dsh-feat-btn:hover { border-color: rgba(200,220,255,0.5); }

.dsh-feat-foot {
  display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap;
  margin-top: 24px; padding-top: 14px; font-size: 11.5px; color: #7E90B2;
  border-top: 1px solid rgba(255,255,255,0.07);
}
.dsh-feat-hint { color: #9DB0D2; }
.dsh-feat-foot-sep { color: #56658A; }

@media (max-width: 1180px) {
  .dsh-feat-kpis { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .dsh-feat-root { padding: 16px 14px 34px; }
  .dsh-feat-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dsh-feat-title { font-size: 18px; }
  .dsh-feat-clock { display: none; }
  .dsh-feat-grid { grid-template-columns: minmax(0, 1fr); }
}
`

    let boundT = key => key

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const locale = ctx.locale
        boundT = locale.bind(NS)
        ctx.effect(() => locale.register(NS, 'en', EN), 'dsh-features: english copy')
        ctx.effect(() => locale.register(NS, 'zh', ZH), 'dsh-features: chinese copy')

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 18,
          locale: NS,
          label: () => boundT('panel'),
        }, LayersGlyph))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, FeaturesPage))
      },
    }
  },
})
