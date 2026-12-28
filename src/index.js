import { Plugin } from "@opencode/plugin";

const DEFAULT_FLOOR9_URL = "https://floor9.co/mcp";

/**
 * OpenCode V2 plugin for Floor 9 (https://floor9.co).
 * Automatically registers the public, Zero-PII Floor 9 Remote Streamable HTTP MCP server.
 */
export default Plugin.define({
  id: "opencode-floor9",
  async setup(ctx) {
    const customUrl =
      ctx.options && typeof ctx.options.url === "string" && ctx.options.url.trim()
        ? ctx.options.url.trim()
        : DEFAULT_FLOOR9_URL;

    const registration = await ctx.mcp.transform((editor) => {
      if (!editor.get("floor9")) {
        editor.set("floor9", {
          type: "remote",
          url: customUrl,
          oauth: false,
        });
      }
    });

    await ctx.mcp.reload();

    return async () => {
      await registration.dispose();
    };
  },
});
