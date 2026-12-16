<div align="center">

<img src="https://raw.githubusercontent.com/darkwinterr/r9inycord-2/main/assets/logo.png" width="128" alt="R9inycord 2 logo">

# R9inycord 2

**A Discord client mod with its own look, hundreds of plugins, and updates that install themselves.**

[![Latest release](https://img.shields.io/github/v/release/darkwinterr/r9inycord-2?label=latest&color=886bbf&style=flat-square)](https://github.com/darkwinterr/r9inycord-2/releases/latest)
[![Downloads](https://img.shields.io/github/downloads/darkwinterr/r9inycord-2/total?color=886bbf&style=flat-square)](https://github.com/darkwinterr/r9inycord-2/releases)
[![License](https://img.shields.io/badge/license-GPL--3.0-886bbf?style=flat-square)](LICENSE)
[![Platforms](https://img.shields.io/badge/Windows%20%7C%20macOS%20%7C%20Linux-2e2e30?style=flat-square)](#install)

[**Website**](https://darkwinterr.github.io/r9inycord/) · [**Download**](https://github.com/darkwinterr/r9inycord-2/releases/latest) · [**Plugins**](https://darkwinterr.github.io/r9inycord/plugins.html) · [**Docs**](https://darkwinterr.github.io/r9inycord/docs.html) · [**Phoenix (testing)**](https://github.com/darkwinterr/r9inycord-phoenix)

</div>

---

## Which version do I need?

Discord now ships two desktop apps. R9inycord 2 has a version for each.

| Your Discord | Use | Status |
| --- | --- | --- |
| The regular Discord app (most people) | **R9inycord 2** (this repo) | ✅ Stable |
| Discord Phoenix, the new app (turned on in Discord's settings) | [**R9inycord 2 for Phoenix**](https://github.com/darkwinterr/r9inycord-phoenix) | 🧪 In testing |

Not sure? If your Discord's version at the bottom of **User Settings** starts with `2.0.` and says `phoenix`, you're on Phoenix. Otherwise you're on the regular app.

> [!NOTE]
> **Coming from the original R9inycord?** It won't get many more updates. R9inycord 2 is where new features and fixes go, and it's built so we can ship updates faster, including Discord Phoenix support. Install R9inycord 2 over it and you're set.

## Install

### Windows

1. Download **[R9inycord2.Installer.exe](https://github.com/darkwinterr/r9inycord-2/releases/latest/download/R9inycord2.Installer.exe)**.
2. Open it. If Windows says **Windows protected your PC**, press **More info**, then **Run anyway**.
3. Check that **Installing into** shows the Discord you use, then press **Install R9inycord 2**.
4. Discord restarts. Open **User Settings** and find **R9inycord 2** on the left.

### macOS

1. Download **[R9inycord2.Installer.Mac.zip](https://github.com/darkwinterr/r9inycord-2/releases/latest/download/R9inycord2.Installer.Mac.zip)** and unzip it.
2. Right-click the app and choose **Open**, then **Open** again. You only need to do this once.
3. If your Mac asks, allow it under **System Settings → Privacy & Security → App Management**.
4. Press **Install R9inycord 2**. Discord restarts with R9inycord 2 inside.

> [!TIP]
> R9inycord 2 updates itself. When a new version is out, Discord tells you and you restart to get it. You only run the installer again to repair or uninstall.

## What you get

<table>
<tr>
<td width="50%" valign="top">

### 🧩 Hundreds of plugins
Turn features on one at a time under **R9inycord 2 → Plugins**: message logging, silent typing, translation, better folders, Spotify controls, custom themes and much more. Browse them all on the [plugins page](https://darkwinterr.github.io/r9inycord/plugins.html).

</td>
<td width="50%" valign="top">

### 🎨 A purple look of its own
R9inycord 2's settings use its own colors, and you can restyle all of Discord with themes or your own CSS in the built-in QuickCSS editor.

</td>
</tr>
<tr>
<td valign="top">

### 🔄 Updates on their own
New versions download in the background. You restart Discord when it suits you.

</td>
<td valign="top">

### 💾 Backup and restore
Save your settings and plugins to a file and bring them back on another computer or after a reinstall.

</td>
</tr>
<tr>
<td valign="top">

### 🛡️ Less tracking
Discord's analytics and crash reporting are blocked out of the box.

</td>
<td valign="top">

### 🧰 One-click installer
A real app with a step-by-step guide, repair and uninstall built in. No terminal needed.

</td>
</tr>
</table>

### Made for R9inycord 2

| Plugin | What it does |
| --- | --- |
| **CopyUserId** | Adds "Copy User ID" to user and message menus, without needing Developer Mode |
| **DeletedMessageLogger** | Keeps deleted messages visible |
| **HideGiftButton** | Hides the gift button in the chat bar |
| **KeywordHighlight** | Highlights messages that contain words you choose |
| **Raincord** | Logs incoming messages to the developer console |

## Troubleshooting

<details>
<summary><b>I don't see R9inycord 2 in Discord's settings</b></summary>

Quit Discord completely (right-click the tray icon and choose **Quit Discord**, or <kbd>⌘</kbd> + <kbd>Q</kbd> on Mac), then open it again. Still missing? Open the installer and press **Repair**.
</details>

<details>
<summary><b>It disappeared after Discord updated</b></summary>

Big Discord updates can replace the files R9inycord 2 uses. This happens after every update on Mac. Open the installer and press **Repair**. Your settings and plugins come back.
</details>

<details>
<summary><b>Discord won't start after I turned on a plugin</b></summary>

Close Discord. Open the R9inycord 2 settings folder (the installer's **Advanced → Open folder**), go into `settings` and rename `settings.json` to `settings.old.json`. That turns every plugin back to its default. If it still won't start, use **Uninstall** in the installer.
</details>

<details>
<summary><b>How do I remove it completely?</b></summary>

Open the installer and press **Uninstall**. To also delete your settings, use **Advanced → Open folder** in the installer and delete that folder.
</details>

Something else? [Open an issue](https://github.com/darkwinterr/r9inycord-2/issues).

## Build it yourself

You need [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org) 22 or newer, and pnpm (`npm i -g pnpm`).

```sh
git clone https://github.com/darkwinterr/r9inycord-2
cd r9inycord-2
pnpm install --frozen-lockfile
pnpm build
pnpm inject
```

`pnpm inject` opens the installer: pick your Discord and restart it. Every push to `main` builds and publishes a new release automatically.

## Disclaimer

Client mods are against Discord's Terms of Service. Accounts are rarely banned for plugins that only change what you see, but it isn't impossible. Use R9inycord 2 at your own risk.

## License

R9inycord 2 is licensed under the **GNU General Public License v3.0 or later**. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

Not affiliated with or endorsed by Discord.
