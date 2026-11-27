# 安装、升级与验证

[返回 README](../README.md) · [规范唯一真源](../PROJECT_STARTER.md)

## 1. 权威说明与适用范围

安装细节保留在规范正文中，避免本文件复制全文而产生漂移：

- [A.1 主动读取模式](../PROJECT_STARTER.md#a1-主动读取模式无需安装)：不安装技能，直接指定正文路径。
- [A.2 技能 bundle 与入口模板](../PROJECT_STARTER.md#a2-通用技能-bundle一次制作多-harness-复用)：安装后两份文件必须同目录。
- [A.3 各 Harness 安装明细](../PROJECT_STARTER.md#a3-各-harness-安装明细)：项目级 / 用户级位置及兼容性说明。
- [A.4 指令文件指针](../PROJECT_STARTER.md#a4-指令文件指针无原生技能机制时的通用接入)：无原生技能机制时使用。
- [A.5 安装验证](../PROJECT_STARTER.md#a5-安装验证)：列表、行为与指针核对。

以上工具说明沿用规范现有核验标注，本次制作发布仓库未逐版本重新核对第三方工具，也未执行实际技能调用。工具发生变化时以其当前官方文档为准。

## 2. 仓库布局与安装布局不同

仓库只维护一份正文：

```text
project-starter/
├── PROJECT_STARTER.md
└── skills/project-starter/SKILL.md
```

安装目标必须是：

```text
<技能根目录>/project-starter/
├── SKILL.md
└── PROJECT_STARTER.md
```

不要只复制仓库的技能子目录。入口要求读取同目录正文，缺少正文即为不完整安装。也不要把整个仓库复制成多层嵌套的技能目录。

## 3. 安装操作

可直接使用 [README 的 PowerShell / bash 命令](../README.md#安装)。如果当前就在仓库根目录，PowerShell 示例为：

```powershell
$target = Join-Path $HOME '.dsh/skills/project-starter'
New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -LiteralPath './skills/project-starter/SKILL.md' -Destination $target
Copy-Item -LiteralPath './PROJECT_STARTER.md' -Destination $target
Test-Path (Join-Path $target 'SKILL.md')
Test-Path (Join-Path $target 'PROJECT_STARTER.md')
```

两次存在性检查都应为 `True`，但这不等于调用行为验证通过。示例会覆盖同名文件，已有修改需先备份。本仓库不自动向用户的全局技能目录安装。

- 用户级：将目标改成对应工具的用户级技能目录。
- 项目级：把目标明确设为已有项目内的技能目录，按附录 A.3 确认工具是否支持；项目级技能不是新业务项目的创建地址。
- DSH：默认目录示例不涵盖自定义 DSH_HOME 的情况，有自定义配置时使用实际技能目录。
- 指针接入：正文应放在稳定可访问的位置；按附录 A.4 向对应指令文件添加实际路径，保留原有规则，不用占位路径作为完成结果。

## 4. 升级与卸载

1. 核对并保护本地修改，再更新仓库到所需版本。
2. 重新把入口和正文复制到每个实际安装目标；仓库更新不自动更新安装副本。
3. 比较正文版本和文件内容，重新执行附录 A.5；工具没有刷新列表时按该工具文档重新加载。
4. 卸载前确认准确的技能目录，备份用户修改后自行移除该 bundle；指针安装还需移除对应指针。不要删除业务项目或整个技能根目录。

## 5. 验证清单与当前状态

- [x] 仓库正文与本次输入的母文件字节一致。
- [x] 技能入口与附录 A.2 模板一致，保留 frontmatter 和同目录正文指针。
- [x] 仓库技能子目录不保存正文副本。
- [x] PowerShell 两文件组装在临时目录中验证，文件哈希一致。
- [ ] Claude Code / Cursor / DSH 等工具的技能列表可见性。
- [ ] 各工具真实调用：完整读取、开启讨论、询问未提供的创建地址。

前四项为本地静态与复制检查；后两项需在实际工具中完成，不据此宣称技能已安装、已生效或已发布。
