import { supportedEfforts } from "../lib/effort.ts";
import { VERSION } from "@earendil-works/pi-coding-agent";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { CURSOR_MARKER, matchesKey, truncateToWidth, visibleWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";
import type { EffortLevel } from "../ui/effort-screen.ts";

export default function effortCommand(pi: ExtensionAPI) {
  let available: EffortLevel[] = [];
  const refresh = (_event: unknown, ctx: ExtensionContext) => { available = supportedEfforts(ctx); };
  pi.on("session_start", refresh);
  pi.on("model_select", refresh);
  pi.registerCommand("effort", {
    description: "Choose reasoning effort, or set it with /effort high",
    getArgumentCompletions: (prefix) => available.filter((level) => level.startsWith(prefix.trim().toLowerCase()))
      .map((level) => ({ value: level, label: level })),
    handler: async (args, ctx) => {
      const notify = (message: string, type: "info" | "error" = "info") => {
        if (ctx.hasUI) ctx.ui.notify(message, type); else console.error(message);
      };
      available = supportedEfforts(ctx);
      if (!available.length) { notify("Select a model with /model first.", "error"); return; }
      const apply = (value: string) => {
        const supported = supportedEfforts(ctx);
        const selected = supported.find((level) => level === value);
        if (!selected) { notify(`Available effort levels: ${supported.join(", ")}.`, "error"); return; }
        pi.setThinkingLevel(selected);
        notify(`Effort: ${pi.getThinkingLevel()}`);
      };
      const value = args.trim().toLowerCase();
      if (value) { apply(value); return; }
      if (ctx.mode !== "tui") {
        notify(`Effort: ${pi.getThinkingLevel()}\nAvailable: ${available.join(", ")}`);
        return;
      }
      const [{ createEffortScreen }, { createLogoHeader }, { createUiTheme }] = await Promise.all([
        import("../ui/effort-screen.ts"), import("../ui/logo-header.ts"), import("../ui/theme.ts"),
      ]);
      let selected: EffortLevel | undefined;
      await ctx.ui.custom((tui, nativeTheme, _keys, done) => {
        const theme = createUiTheme({ mode: nativeTheme.appearance });
        const measure = { CURSOR_MARKER, matchesKey, truncateToWidth, visibleWidth, wrapTextWithAnsi };
        const header = createLogoHeader(truncateToWidth, {
          version: VERSION, getModel: () => ctx.model, getThinkingLevel: () => pi.getThinkingLevel(), getCwd: () => ctx.cwd,
        }, theme);
        const footer = tui.children.at(-1);
        return createEffortScreen({ tui, theme, measure, done, levels: available, current: pi.getThinkingLevel(),
          onSelect: (level) => { selected = level; }, renderHeader: (width) => header.render(width), renderFooter: (width) => footer?.render(width),
        });
      }, { overlay: true, overlayOptions: { width: "100%", maxHeight: "100%", row: 0, col: 0, margin: 0 } });
      if (selected) apply(selected);
    },
  });
}
