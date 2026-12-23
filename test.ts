import assert from "node:assert/strict";
import test from "node:test";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { commandFixture, modelFixture, present } from "./test/helpers.ts";

const entry = new URL("./dist/index.js", import.meta.url);
const { default: install } = await import(entry.href) as typeof import("./src/index.js");

function fixture() {
  const commands = new Map<string, Parameters<ExtensionAPI["registerCommand"]>[1]>();
  const shortcuts = new Map<string, Parameters<ExtensionAPI["registerShortcut"]>[1]>();
  const hooks = new Map<string, (event: object, ctx: unknown) => void>();
  const changes: string[] = [], notices: string[] = [];
  let current = "medium";
  install({
    on(name: string, handler: (event: object, ctx: unknown) => void) { hooks.set(name, handler); },
    registerCommand: ((name, value) => commands.set(name, value)) satisfies ExtensionAPI["registerCommand"],
    registerShortcut: ((key, value) => shortcuts.set(key, value)) satisfies ExtensionAPI["registerShortcut"],
    setThinkingLevel(value: string) { changes.push(value); current = value; },
    getThinkingLevel: () => current,
  } as unknown as ExtensionAPI);
  assert.deepEqual([...commands.keys()], ["effort"]);
  assert.deepEqual([...shortcuts.keys()].sort(), ["shift+left", "shift+right"]);
  const ctx = {
    mode: "tui", hasUI: true, ui: { notify: (message: string) => notices.push(message) },
    model: modelFixture({ reasoning: true, thinkingLevelMap: { off: null, minimal: null, xhigh: null, max: null } }),
  };
  const emit = (event: string) => present(hooks.get(event))({}, ctx);
  const press = (key: string) => present(shortcuts.get(key)).handler(ctx as unknown as ExtensionContext);
  emit("session_start");
  return { ctx, emit, press, changes, notices, command: commandFixture(present(commands.get("effort"))) };
}

test("the command and shortcuts share the current model's levels without replacing the editor", async () => {
  const { ctx, emit, press, changes, command, notices } = fixture();
  const choices = async () => present(await present(command.getArgumentCompletions)("")).map(item => item.value);
  assert.deepEqual(await choices(), ["low", "medium", "high"]);
  await press("shift+right");
  await press("shift+right");
  await command.handler("low", ctx);
  await press("shift+left");
  await press("shift+right");
  assert.deepEqual(changes, ["high", "low", "medium"]);
  ctx.model = modelFixture();
  emit("model_select");
  assert.deepEqual(await choices(), ["off"]);
  await command.handler("off", ctx);
  await press("shift+right");
  await command.handler("high", ctx);
  assert.match(present(notices.at(-1)), /Available effort levels: off/);
  assert.deepEqual(changes, ["high", "low", "medium", "off"]);
});

test("Pi's placeholder model has no choices and shortcuts cannot select a level", async () => {
  const { ctx, emit, press, changes, command, notices } = fixture();
  ctx.model = modelFixture({ provider: "unknown" });
  emit("model_select");
  assert.deepEqual(await present(command.getArgumentCompletions)(""), []);
  await press("shift+left");
  await command.handler("", ctx);
  assert.equal(notices.length, 2);
  for (const message of notices) assert.match(message, /Select a model/);
  assert.deepEqual(changes, []);
});
