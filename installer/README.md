# R9inycord 2 Installer

The desktop app that installs R9inycord 2 into Discord, with a see-through glass window
(Acrylic on Windows 11, vibrancy on macOS).

`payload/` gets the R9inycord 2 build (`desktop.asar.bin` and `update.json`) when a release is made,
so it's empty in the repo.

Release: open the repo's **Actions** tab, pick **Release**, click **Run workflow** and type a
version tag like `v2.0.1`. It builds R9inycord 2, creates the release with `desktop.asar` (which
R9inycord 2's updater downloads), and attaches the Windows `.exe` and the Mac `.zip`.
