import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import effortCommand from "./extensions/effort.ts";
import { stepEffort } from "./lib/effort.ts";

/** Pi dispatches shortcuts through the active editor and owns the session's level. */
export default function piEfforts(pi: ExtensionAPI) {
  effortCommand(pi);
  pi.registerShortcut("shift+left", {
    description: "Decrease reasoning effort",
    handler: ctx => stepEffort(pi, ctx, -1),
  });
  pi.registerShortcut("shift+right", {
    description: "Increase reasoning effort",
    handler: ctx => stepEffort(pi, ctx, 1),
  });
}
