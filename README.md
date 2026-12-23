# Pi Efforts

Choose a reasoning level for the active Pi session. Works with stock Pi or Pi UI 0.3.0 and later. Earlier Pi UI versions include their own `/effort` command, so upgrade them before installing Pi Efforts.

- Open `/effort`, move with the arrow keys or mouse, then press Enter to apply or Escape to cancel.
- Use `/effort high` to choose a level directly when the model supports it.
- Press Shift+Left or Shift+Right in the prompt to change one step while keeping the draft.

Pi supplies the available levels for each model, stores the selection in the session and displays it in its own interface. The package leaves the editor and global model defaults alone.

## Installation

With Pi installed, run the following command.

~~~sh
pi install git:github.com/svjszn/pi-efforts
~~~

Restart Pi or run `/reload`. To uninstall, run `pi remove git:github.com/svjszn/pi-efforts`.

## Development

Use Node.js 22.19.0 or later. Pi loads the TypeScript entry point directly. The tests exercise the compiled output.

~~~sh
npm ci
npm run check
npm test
~~~
