function adaptPlugin(plugin) {
  const cookieMethod = plugin.auth.methods.find(method => method.prompts?.some(prompt => prompt.key === "cookie"));
  if (!cookieMethod) throw new Error("WPS 插件缺少 Cookie 校验登录方法");
  // Hosted Magpie cannot open a local browser; keep only the validated Cookie flow.
  plugin.auth.methods = [{
    ...cookieMethod,
    prompts: cookieMethod.prompts.map(prompt => ({ ...prompt, type: "password" })),
  }];
  return plugin;
}

export async function WPSLingxiSpacePlugin(context = {}, options = {}) {
  const { WPSLingxiAuthPlugin } = await import("@kevinfx/magpie-wps-lingxi");
  return adaptPlugin(await WPSLingxiAuthPlugin(context, options));
}

export const _internal = { adaptPlugin };
