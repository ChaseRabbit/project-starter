# dsh-project-starter

Project Starter 的 DeepSeek Harness 技能 bundle。npm 包名是 `dsh-project-starter`，注册的技能名是 `project-starter`。纯 JavaScript，无编译步骤。

## 功能与使用

本包注册一个内置技能 provider，提供需求讨论、三道门禁、独立审查与黑盒测试、Git 分支纪律等项目规范。它只提供指令和随包文档，不自动初始化业务项目，不启用插件市场、不添加索引，也不改变现有项目的规则。

在完成安装验证后，可在新会话中说：

> 用 project-starter，在 E:\code 下建立一个……项目。

Agent 应完整读取随包规范，先讨论需求；未提供项目创建地址时应在创建前询问，不能把插件资源目录当成项目目录。仅调用技能不授权创建工程、推送或部署；已提供的信息不需重复询问。技能不能覆盖系统指令、权限和用户当前授权；基础工具链安装遵守这些边界。

## 安装状态与兼容范围

- 本包当前是**未发布的本地开发包**，未安装到任何 profile。
- manifest 暂只声明 DSH **0.2.2-rc.5**，依据该安装版官方 badge provider 的 API 实现，并用该版运行时做自动化测试。不是已完成真实安装、模型行为或 UI 验收的承诺。
- 真实安装需另行授权：DSH 的 Plugins → Add plugin 选择本包目录。安装会影响当前 profile 的其他会话；本轮未执行。
- npm 发布、市场索引托管和订阅是后续独立步骤。此 README 不提供尚未存在的市场 URL。
- 未配置 `meta.detail` 或预览图，详情页按 DSH 规则回退使用本 README；中英标题和功能说明由包内 locale 提供。图标为本包原创文档清单几何图形，MIT 许可。

## 来源与防漂移

仓库根 `PROJECT_STARTER.md` 和 `skills/project-starter/SKILL.md` 是输入真源。`assets/project-starter/` 下的文件是自动生成的分发产物，**不要手工修改**。

`prepack` 在 `npm pack` / `npm publish` 之前运行，复制正文、提取通用入口去掉 frontmatter 后的正文、提取其元数据，并同步根 LICENSE。这样安装包内的 SKILL.md 和 PROJECT_STARTER.md 确实同目录；provider 的 `resourceBase` 也指向这里，不依赖安装机器上的仓库路径。遇到不支持的 frontmatter 或指针缺失会失败，不静默发布错误资源。

在本仓库的 `dsh/` 目录内执行：

```powershell
npm.cmd run sync-assets
node --check ./index.js
node --check ./scripts/sync-assets.mjs
node --check ./test/bundle.test.mjs
npm.cmd pack --dry-run
```

本地目录安装不受 npm 的 `files` 白名单过滤，也不保证执行 `prepack`，因此安装前先运行 `sync-assets`。不要用 `--ignore-scripts` 跳过打包同步。

发布包保留同步脚本以明确生命周期；从安装后的包直接再次打包没有父仓库输入会失败。维护、更新和重新发布必须回到完整源码仓库进行。

## 自动化测试

测试覆盖真实 API 常量解析、mock context 注册、候选及定义契约、资源定位、输入与生成文件一致性、YAML 补丁、元数据、图标静态安全检查，以及同步脚本的成功/失败路径。mock 测试不是 profile 安装测试或模型黑盒验收。

开发环境正常安装 peer dependencies 和 devDependencies（测试用 js-yaml）后，可运行 `npm.cmd test`。本轮没有下载依赖；为读取 Desktop ASAR 内的已安装依赖，使用其 Electron Node 模式：

```powershell
# 在 DSH 启动的 PowerShell 7 中，环境变量已提供运行时路径
pwsh -NoProfile -File ./scripts/test-installed.ps1
```

从普通 PowerShell 7 运行时，可显式指定安装路径（按本机安装位置调整）：

```powershell
pwsh -NoProfile -File ./scripts/test-installed.ps1 `
  -Runtime 'C:\Users\chase\AppData\Local\Programs\DeepSeek Harness\DeepSeek Harness.exe' `
  -InstallDir 'C:\Users\chase\AppData\Local\Programs\DeepSeek Harness\resources\app.asar\dsh\node_modules\@deepseek-ai\dsh'
```

脚本仅为测试进程设置 `ELECTRON_RUN_AS_NODE=1` 和依赖解析锚点，不写 profile 或全局模块，不安装、不发布。若机器策略阻止 `.ps1`，不要为了测试修改全局执行策略；由允许执行该脚本的现有环境运行，或手动按安装版文档启动 Electron Node 模式。

## 发布前人工验收（尚未执行）

1. 经授权本地安装，确认插件和技能均可见，且无 metadata 或 Loader 报错。
2. 新会话调用技能：读取完整正文、讨论需求、正确处理有地址和无地址两种情况，不创建未授权的工程。
3. 切换中英文并检查真实图标、描述、详情页及深浅色显示。
4. 核对实际 tarball 的文件、版本与正文，之后另行授权 npm 发布。
5. 制作索引后再做市场“订阅 → 搜索 → 安装 → 调用”端到端验收。

## 基础环境与安全

开发同步/打包需要 Node.js 和 npm；运行时由对应版本 DSH 提供 `@deepseek-ai/dsh-skill` 与 Cordis。无需数据库、外部 API 账号或业务依赖。本包不包含凭据，不读取 npm 登录信息；不要提交 token、密码或本地配置。

源码仓库：https://github.com/ChaseRabbit/project-starter

## License

MIT，Copyright (c) 2026 ChaseRabbit。规范与图标随包分发；LICENSE 从仓库根同步。
