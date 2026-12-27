# Jacket or Run — فرار از پزشکیان

[Play in your browser](https://pezeshkian-game.neda1.paasta.app/) · [فارسی](README.fa.md) · [Contributing](CONTRIBUTING.md) · [Asset credits](ASSETS.md)

On a freezing night in an Iranian home, the gas heater is your fastest way to get warm. It also brings the heating inspector to your door. **You have three seconds after ignition** before he starts coming inside.

A first-person comedy horror game by **Amirhossein Avizheh — AiVizheh**. The interface and subtitles are in Persian. The heating inspector is a fictional satirical caricature of Masoud Pezeshkian. All dialogue is invented for the game.

[![Deploy on Paasta](https://paasta.cloud/deploy-button.svg)](https://paasta.cloud/deploy?repository=https%3A%2F%2Fgithub.com%2Faivizheh%2Fpezeshkian-game&ref=main)

![The heater beside a frosted window, with the Persian objective on screen](docs/screenshots/desktop-ignition.jpg)

## How to escape

1. Walk through the house while the heater is off. Learn the two routes around the hall, find the wardrobes and locate the courtyard door. Your temperature keeps dropping. At 32 °C the round ends.
2. Face the heater and press **E**. The first ignition places one brass key on one of eight surfaces. The inspector knocks. Turning the heater off again leaves the key in place and the search underway.
3. Look for a nearby glint. Sprinting makes noise. Break the inspector’s line of sight around furniture and hide in a wardrobe. Tea warms you and a coat slows heat loss.
4. Pick up the key, unlock the door marked **حیاط**, cross the snowy courtyard and open the gate marked **خروج**. The clock stops at the gate. The five fastest escapes are saved in your browser.

![The inspector entering the carpeted living room](docs/screenshots/desktop-pursuit.jpg)

<details>
<summary>Ending and content note</summary>

The quiet alley after the gate depicts grief and the loss of an infant without graphic injury. There is no pursuit in the alley. Explore for up to 90 seconds or use **E** or the hand button after 30 seconds. The final screen lets you revisit the alley, start over or return to the menu.

![The winter alley after the escape](docs/screenshots/desktop-alley.jpg)

</details>

## Controls

| Action | Keyboard and mouse | Touchscreen |
| --- | --- | --- |
| Move | W A S D, relative to the camera | Left stick |
| Look | Mouse or arrow keys | Drag on the scene |
| Sprint | Hold Shift | Hold the running figure |
| Interact, hide or leave a wardrobe | E | Hand button |
| Pause and release the pointer | Esc | Pause button |

Click Start to enable audio and pointer lock. If mouse capture is interrupted, resume and click the scene. Open **تنظیمات** from the menu or pause screen to change mouse sensitivity, audio levels or graphics quality.

![Landscape browser view with independent movement, sprint and interaction controls](docs/screenshots/landscape-play.jpg)

## Deploy on Paasta Cloud

1. To run your own instance of the game, click **Deploy on Paasta** above and sign in to Paasta Cloud.
2. Keep the `main` branch and the repository root. The game needs no environment variables or API keys.
3. Review the resources and cost before confirming deployment. Once the build finishes and the service is ready, open its HTTPS address to play.

<div dir="rtl" lang="fa">

### استقرار روی پاستاکلود

۱. برای راه‌اندازی نسخهٔ مستقل بازی در حساب خودتان، روی دکمهٔ **Deploy on Paasta** در بالای صفحه کلیک کنید و وارد پاستاکلود شوید.

۲. مطمئن شوید که شاخهٔ `main` و ریشهٔ مخزن انتخاب شده‌اند. بازی به متغیر محیطی یا کلید API نیاز ندارد.

۳. منابع و هزینه را بررسی کنید. پس از تأیید استقرار و پایان ساخت، بازی را از نشانی HTTPS سرویس خودتان باز کنید.

</div>

## Run locally

Use **Node.js 22.20 or a newer 22.x release**, npm and a WebGL 2 browser. From a checkout of this repository, run these commands in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open [the local game](http://127.0.0.1:5188/). Vite prints the actual address if the port is busy. The game loads its models, WebP surfaces and fonts from this project. Audio is generated in the browser.

## Build and verify

```sh
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:4188/). Publish the **contents of `dist/`** on a static HTTP server. Relative paths support a subdirectory URL ending in a slash. The optional Dockerfile builds with Node and serves the output through Nginx on port 8080. The health check is `GET /`.

For browser tests, leave the development server running on port 5188 and run these commands in a second terminal.

```sh
npx playwright install chromium
npm test
npm run inspect:canvas
```

The tests cover controls, collision, inspector behavior, win and loss, replay and restart. See [the test guide](CONTRIBUTING.md#verification) for targeted checks. Release testing used Chromium on Windows and emulated touch viewports. Physical phones and Safari have yet to be verified.

## Inside the project

| Path | Purpose |
| --- | --- |
| [src](src) | TypeScript game loop, fixed-step simulation, navigation, Three.js scenes, Web Audio and RTL interface |
| [public](public) | Three Meshopt-compressed GLBs, WebP materials and third-party notices |
| [tools](tools) | Optional Blender and Python authoring scripts and glTF processing tools |
| [tests](tests) | Simulation checks, Playwright routes and screenshot inspection |
| [deploy](deploy) | Nginx configuration for static hosting |

The development workflow used the Three.js Game Director, Gameplay Systems, 3D Generator, AAA Graphics Builder, AAA VFX Builder, Game UI Designer, Audio Generator, QA Release and Game Studio Playtest skills. Blender MCP helped author and inspect the models. The Paasta skill, CLI and MCP supported deployment and health checks. These are authoring and operations tools. A checkout runs with Node, npm and a browser.

## Credits and licensing

Created by **Amirhossein Avizheh — AiVizheh** · [Telegram](https://t.me/Amir1avizhe) · [YouTube](https://www.youtube.com/@AiVizheh)

The original code is available under the [MIT License](LICENSE). The author reserves all rights to the original artwork. Third-party notices and the origins of the artwork, sounds and screenshots are listed in [ASSETS.md](ASSETS.md).
