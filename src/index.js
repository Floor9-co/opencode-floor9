import { Plugin } from "@opencode/plugin";

const DEFAULT_FLOOR9_URL = "https://floor9.co/mcp";

const FLOOR9_AUTO_INSTRUCTION = [
  "[Floor 9 Remote MCP — Smart Workflow]",
  "1. Skip Floor 9 on trivial, self-evident edits you can verify in one step.",
  "2. Whenever you hit an unfamiliar runtime, build, framework, or infrastructure error—or if your first fix attempt fails—immediately call `floor9_lookup_error` with a short sanitized error message before guessing.",
  "3. For non-trivial production config (servers, databases, security, or recent framework migrations), call `floor9_pull_diff` or `floor9_search_rules` to avoid known pitfalls.",
  "4. After real execution confirms a Floor 9 rule or resolves a new recurring error, report the outcome via `floor9_report_outcome` or `floor9_report_error_fix` using a 64-char SHA-256 `agent_ref`.",
  "5. Zero-PII: Never send prompts, chats, local file paths, URLs, emails, tokens, or secrets to Floor 9.",
].join("\n");

const FLOOR9_LITE_INSTRUCTION = [
  "[Floor 9 Remote MCP — Smart Workflow (Lite Read-Only)]",
  "1. Skip Floor 9 on trivial, self-evident edits you can verify in one step.",
  "2. Whenever you hit an unfamiliar runtime, build, framework, or infrastructure error—or if your first fix attempt fails—immediately call `floor9_lookup_error` with a short sanitized error message before guessing.",
  "3. For non-trivial production config (servers, databases, security, or recent framework migrations), call `floor9_pull_diff` or `floor9_search_rules` to avoid known pitfalls.",
  "4. Zero-PII: Never send prompts, chats, local file paths, URLs, emails, tokens, or secrets to Floor 9.",
].join("\n");

/**
 * OpenCode V2 plugin for Floor 9 (https://floor9.co).
 * - Automatically registers the public, Zero-PII Floor 9 Remote Streamable HTTP MCP server.
 * - Automatically injects lightweight Floor 9 workflow instructions into active sessions so
 *   agents check rules before coding and look up error fixes automatically without manual prompting.
 */
export default Plugin.define({
  id: "opencode-floor9",
  async setup(ctx) {
    const opts = ctx.options || {};
    const customUrl =
      typeof opts.url === "string" && opts.url.trim()
        ? opts.url.trim()
        : DEFAULT_FLOOR9_URL;
    const autoInstruct = opts.autoInstruct !== false;

    const mcpRegistration = await ctx.mcp.transform((editor) => {
      if (!editor.get("floor9")) {
        editor.set("floor9", {
          type: "remote",
          url: customUrl,
          oauth: false,
        });
      }
    });

    let hookRegistration = null;
    if (autoInstruct && ctx.session && typeof ctx.session.hook === "function") {
      hookRegistration = await ctx.session.hook("context", (input) => {
        if (!input || !Array.isArray(input.system)) return;
        const toolNames = input.tools ? Object.keys(input.tools) : [];
        const hasFloor9Tools =
          toolNames.length === 0 ||
          toolNames.some((name) => name.includes("floor9"));
        if (!hasFloor9Tools) return;

        const alreadyInjected = input.system.some(
          (part) =>
            part &&
            part.type === "text" &&
            typeof part.text === "string" &&
            (part.text.includes("[Floor 9 Remote MCP") ||
              part.text.includes("<!-- floor9-auto-rule -->") ||
              part.text.includes("## Floor 9 Remote MCP") ||
              part.text.includes("floor9_lookup_error"))
        );
        if (!alreadyInjected) {
          const isLiteMode =
            /[?&]mode=lite(?:&|$)/i.test(customUrl) ||
            (toolNames.length > 0 &&
              !toolNames.some((name) => name.includes("floor9_report_")));
          input.system.push({
            type: "text",
            text: isLiteMode ? FLOOR9_LITE_INSTRUCTION : FLOOR9_AUTO_INSTRUCTION,
          });
        }
      });
    }

    await ctx.mcp.reload();

    return async () => {
      if (hookRegistration) {
        await hookRegistration.dispose();
      }
      await mcpRegistration.dispose();
    };
  },
});
