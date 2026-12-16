<div align="center">

<img src="https://raw.githubusercontent.com/darkwinterr/r9inycord-2/main/assets/logo.png" width="120" alt="R9inycord 2">

# R9inycord 2

**A Discord client mod with its own theme and plugins.**

[Website](https://darkwinterr.github.io/r9inycord/) · [Download](https://github.com/darkwinterr/r9inycord-2/releases/latest) · [Plugins](https://darkwinterr.github.io/r9inycord/plugins.html)

</div>

> [!NOTE]
> **Why R9inycord 2?** We're releasing R9inycord 2 so it's easier for us to push updates, including support for Discord Phoenix (Discord's new desktop app) soon.
> The original [R9inycord](https://github.com/darkwinterr/r9inycord) won't get many updates anymore. New features and fixes go into R9inycord 2, so we recommend switching.

## Features

- Hundreds of built-in plugins, plus R9inycord 2's own
- Custom CSS and themes
- Blocks Discord analytics out of the box
- Optional settings sync between devices

### R9inycord 2's own plugins

| Plugin | What it does |
|---|---|
| **CopyUserId** | Adds "Copy User ID" to user and message menus, no Developer Mode needed |
| **DeletedMessageLogger** | Keeps deleted messages visible |
| **HideGiftButton** | Hides the gift button in the chat bar |
| **KeywordHighlight** | Highlights messages that contain your keywords |
| **Raincord** | Logs incoming messages to the DevTools console |

## Install

1. Download the installer from the [latest release](https://github.com/darkwinterr/r9inycord-2/releases/latest):
   **R9inycord2.Installer.exe** on Windows, or **R9inycord2.Installer.Mac.zip** on Mac.
2. Run it, pick your Discord install and press **Install R9inycord 2**.
3. Discord restarts. Open **User Settings** and find **R9inycord 2** on the left.

R9inycord 2 updates itself from this repo, so you only need to install it once.

## Building from source

You need [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org) 22 or newer, and pnpm (`npm i -g pnpm`).

```sh
git clone https://github.com/darkwinterr/r9inycord-2
cd r9inycord-2
pnpm install --frozen-lockfile
pnpm build
pnpm inject
```

`pnpm inject` opens the installer: pick your Discord install, then restart Discord.

## Disclaimer

Client mods are against Discord's Terms of Service. Accounts are rarely banned for themes and plugins that only change what you see, but it isn't impossible. Use at your own risk.

## License

R9inycord 2 is licensed under the **GNU General Public License v3.0 or later**. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

This project isn't affiliated with or endorsed by Discord.
