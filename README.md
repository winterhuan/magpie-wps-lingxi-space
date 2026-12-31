# WPS 灵犀 Magpie 云端插件

基于 @kevinfx/magpie-wps-lingxi 0.3.7 的云端登录适配器（完整上游发布包保存在 vendor/，适配入口直接加载该源码），仅提供经过上游校验的 Cookie 登录。输入框使用密码类型；provider ID、账号格式、模型请求、余额、刷新和签到沿用上游实现。

## 安装

需要 Node.js 22 或以上及支持本地路径插件的 Magpie。以下路径需要位于运行 Magpie 的同一主机或容器。

~~~sh
git clone https://github.com/winterhuan/magpie-wps-lingxi-space.git
cd magpie-wps-lingxi-space
npm ci --ignore-scripts
magpie plugin add "$PWD"
magpie plugin use "$PWD" wps-lingxi
~~~

在 Magpie 插件管理中确认启用本适配器，并禁用原 @kevinfx/magpie-wps-lingxi 实例，避免重复签到。保留已有账号文件。本仓库不发布 npm 包，也不自动修改已有部署。

## 登录

在自己的浏览器登录 https://lingxi.wps.cn/ ，复制 Cookie 中的 wps_sid（可连同 uid），在 Magpie 中选择“粘贴 Cookie 登录”，输入例如 wps_sid=<你的值>; uid=<你的值>。Cookie 校验通过后由 Magpie 保存；不要把真实 Cookie 提交到仓库或粘贴到 issue。

## 离线验证与依赖

~~~sh
npm test
~~~

现有测试使用模拟接口和虚构凭据，覆盖 Cookie 校验、无效 Cookie 拒绝及上游钩子保留。不发起真实登录或模型推理请求，也不证明账户在供应商侧可用。

拆分时 npm 报告锁定依赖有 ws 相关高危漏洞。本仓库保留当前部署的固定版本，未自动执行破坏性依赖升级；使用前可运行 npm audit 查看依赖报告。

适配层以 MIT 许可发布；vendor/ 保留上游 MIT 许可证和原始文档。来源记录见 PROVENANCE.md。
