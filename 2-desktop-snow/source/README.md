# Snowlight

A portable winter decoration for 64-bit Windows 11. Double-click **Snowlight.exe** or run this from the project folder in PowerShell.

```powershell
.\Snowlight.exe
```

The executable contains all the artwork. It can travel on its own. No setup, administrator rights, network access, startup entries or background services are needed. Starting a second copy leaves the first one running.

## The first minute

- Look for the blue snowflake in the notification area, including the hidden icons menu. Click or right-click it to change the weather. **More snow** and **Less snow** adjust five levels from Dusting to Blizzard. Each launch begins at Steady.
- Leave some space above a window. A light dusting grows into a bank. Move the window slowly to take its snow along. Shake it back and forth to send the snow flying, or close it to drop snow onto the window below.
- Sweep through a drift with the pointer. Watch the channel refill. A visitor may turn up near the left end of the primary taskbar.
- Use **Exit** in the snowflake menu to clear every display. The snow can be clicked through. The menu accepts its own clicks and keeps keyboard focus with the current window.

Snow sits on the visible portions of ordinary top-level application windows. A maximized window gets a thin rim to leave room for its controls. With a hidden taskbar, a drift forms at the bottom of the display. Snowlight runs on the normal Windows desktop. Secure desktops and exclusive fullscreen applications are outside its scope.

## Files

- **Snowlight-preview.mp4** shows a live run over two test windows. The postcard, calendar and blue backdrop belong to the test. Only the snow and tray menu are part of the program.
- **src** contains the C# simulation, Direct3D 11 renderer, DirectComposition surfaces, tray and window tracking. The program uses window bounds, visibility and pointer coordinates. It does not take screenshots, inspect window titles or store input.
- **art** contains the embedded resources and their original drawing scripts. Regeneration is optional with Python 3, Pillow and NumPy via `python art/winter.py`.
- **tests** contains interactive checks for the two-display development desktop. They create temporary test windows and move the pointer. They are separate from the application.

## Build from source

In Windows PowerShell, from this folder, run the following command. Close Snowlight first so the executable can be replaced.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

The build uses the .NET Framework C# compiler included on this PC. The runtime uses the Windows graphics libraries and the .NET Framework. No NuGet packages are required.