# project-starter

一份遵循 [Agent Skills 开放标准](https://agentskills.io) 的通用项目启动与开发规范。
把「讨论 → 三道门禁 → 独立开发 / 审查 / 黑盒测试 → 合入」的完整流程交给 AI Agent。

当前规范版本：**3.0**。本仓库发布规范、通用技能入口与 DSH 插件包，不是业务工程。DSH 包使用纯 JavaScript，无需编译，打包前会同步技能资源。

## 特性

- **双模式**：主动读取时默认以规范所在目录为项目父目录；Skill 调用时必须由用户明确项目创建地址。
- **完整流程**：需求讨论、三道门禁、独立 worktree 开发、独立 review 与黑盒测试、真实合入及交付记录。
- **项目自包含**：生成项目自己的 Agent 入口与分板块规则，后续执行不依赖母规范。
- **工具链协议**：需要的本机开发工具缺失时，按权限和规范安装、核验并告知；数据库、外部账号及生产操作另行授权。
- **跨工具使用**：提供薄技能入口及无原生技能机制时的指针接入方式。

## 使用方式

### 主动读取（无需安装）

将 [PROJECT_STARTER.md](PROJECT_STARTER.md) 放到工作父目录，然后告诉 Agent：

> 完整读取指定位置的 PROJECT_STARTER.md，按其规则执行。我想建立一个……项目。

读取只启动讨论，不自动授权业务开发、推送或部署。

### Skill 调用

安装后，在对应工具中调用 `project-starter`，例如：

> 用 project-starter 规范，在 E:\code 下建立一个……项目。

项目创建地址未提供时 Agent 应先询问，不能使用技能安装目录创建项目。

## 安装

**必须安装两份文件到同一目录：SKILL.md + PROJECT_STARTER.md。**
仓库中的 `skills/project-starter/` 只有薄入口，不是可直接复制即用的完整 bundle；以下命令同时从仓库根复制正文，避免在源码中维护重复正文。

| 工具 | 用户级安装位置 | 调用 |
|---|---|---|
| Claude Code | `~/.claude/skills/project-starter/` | `/project-starter` |
| Cursor | `~/.cursor/skills/project-starter/`，或兼容的 Claude 技能目录 | `/project-starter`、`@project-starter` |
| OpenAI Codex CLI | 路径按当前官方文档核对；母规范记录 `~/.codex/skills/project-starter/` | 按技能名 |
| DSH | `~/.dsh/skills/project-starter/`，自定义 DSH_HOME 时相应调整 | 会话点名 |
| GitHub Copilot（VS Code） | 按当前官方 Agent Skills 文档 | 按技能 / 提示文件名 |
| Gemini CLI 等 | 指令文件加指针，见详细说明 | 对话点名 |

路径与兼容性沿用规范附录，未在本轮逐工具运行核验；详细限制见 [安装说明](docs/install-detail.md)。

### PowerShell

在仓库父目录执行；如果已克隆，跳过第一行：

```powershell
git clone https://github.com/ChaseRabbit/project-starter.git
# 默认安装到 Claude Code / Cursor 共用目录；DSH 改为 "$HOME/.dsh/skills/project-starter"
$target = Join-Path $HOME '.claude/skills/project-starter'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -LiteralPath './project-starter/skills/project-starter/SKILL.md' -Destination $target
Copy-Item -LiteralPath './project-starter/PROJECT_STARTER.md' -Destination $target
```

### bash

```bash
git clone https://github.com/ChaseRabbit/project-starter.git
# DSH 改为 "$HOME/.dsh/skills/project-starter"
target="$HOME/.claude/skills/project-starter"
mkdir -p "$target"
cp ./project-starter/skills/project-starter/SKILL.md "$target/"
cp ./project-starter/PROJECT_STARTER.md "$target/"
```

以上命令会覆盖目标目录的两份同名文件；有本地修改时请先备份。多工具使用时对相应目标目录分别执行。升级需更新仓库并重新复制两份文件，仓库更新不会自动同步已安装副本。是否需要重新加载技能列表以各工具当前版本为准。

## DSH 插件包（本地制作阶段）

新增 [dsh-project-starter 插件包](dsh/README.md)，包版本 `1.0.0`，注册的技能名仍是 `project-starter`。目前未发布 npm、未登记市场索引，也未安装到 DSH profile。

发布资源中入口与规范正文位于同一目录，由 `prepack` 从仓库真源同步，解决技能相对路径问题。本地自动化测试与打包预览已通过；实际安装、模型调用和界面显示仍待验证。制作、测试及人工验收步骤见包内说明。暂仅声明 DSH `0.2.2-rc.5`，不承诺其他版本。

## 验证

1. 目标目录同时存在 `SKILL.md` 和 `PROJECT_STARTER.md`；入口包含完整 frontmatter 和“读取同目录正文”指针。
2. 在工具技能列表中找到 `project-starter`，调用后 Agent 应完整读取规范并开启需求讨论。
3. 未提供项目创建地址时应询问，不得以技能安装目录作为项目地址；只回复“已读取”而不讨论不算生效。

静态文件检查不能替代实际调用验证，详见 [附录 A.5](PROJECT_STARTER.md#a5-安装验证)。

## 基础环境与用户配置

| 依赖 | 用途与版本 | 用户准备 / 安全配置 | 验证及状态 |
|---|---|---|---|
| Git | 克隆、更新仓库；无特定版本锁定 | 也可下载仓库文件，无需账号或令牌 | 本地仓库已核验；未验证远端连通性 |
| PowerShell 或 bash | 执行对应复制命令 | 自选其一；需要技能目录写权限 | PowerShell 复制逻辑已做临时目录验证；bash 未运行 |
| 支持技能或指令文件的 Agent | 读取规范并执行工作流程 | 按对应工具文档配置；勿把凭据写进仓库 | 逐工具实际调用待验证 |
| 数据库 / 缓存 / 外部服务 | 本文档仓库不需要 | 不适用 | 不适用 |

规范要求的业务项目工具链由 Agent 在需要时按权限安装并告知，不代表安装本技能时自动安装所有 SDK。本仓库无业务启动、构建或部署命令。

## 仓库结构与维护

- [PROJECT_STARTER.md](PROJECT_STARTER.md)：发布正文的唯一真源。
- [SKILL.md](skills/project-starter/SKILL.md)：附录 A.2 原样提取的薄入口。
- [安装说明](docs/install-detail.md)：附录导航、安装与升级、验证限制，不保存第二份正文。
- [LICENSE](LICENSE)：MIT 许可。

修改规范时以仓库根正文为准，按实际变更更新版本行和下方记录；同步检查技能描述、附录模板与入口一致。技能目录内不维护正文副本；发布时再组装完整 bundle。不要把外部工作目录中的旧副本当成第二真源。

## 变更记录

- 2026-11-27：制作 `dsh-project-starter` 1.0.0 本地包，补齐资源同步、provider 与自动化测试；未发布、未进行真实安装验收。
- 2026-11-27：整理发布规范 3.0，原样提取技能入口；补齐两文件安装命令、安装升级说明与验证边界。

## License

[MIT](LICENSE)，Copyright (c) 2026 ChaseRabbit。
