import { getSupportedThinkingLevels } from "@earendil-works/pi-ai";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { hasModel } from "./startup.ts";

export function supportedEfforts(ctx: Pick<ExtensionContext, "model">) {
  const model = ctx.model;
  return model && hasModel(model) ? getSupportedThinkingLevels(model) : [];
}

/** Re-read the active model on each press, including after a session or model change. */
export function stepEffort(pi: ExtensionAPI, ctx: ExtensionContext, direction: -1 | 1) {
  const levels = supportedEfforts(ctx);
  if (!levels.length) {
    ctx.ui.notify("Select a model with /model first.", "info");
    return;
  }
  const current = pi.getThinkingLevel();
  const index = levels.indexOf(current);
  const next = levels[index < 0 ? 0 : Math.max(0, Math.min(levels.length - 1, index + direction))];
  if (next && next !== current) pi.setThinkingLevel(next);
}
