# Follow the line

**Live site:** https://sri-sai-sujith.vercel.app

A portfolio for Y Sri Sai Sujith. A line-following robot writes “sujith” in black tape, then follows the line past a 3D model of each project as you scroll. Visitors can also drive it themselves.

The robot is modelled on AutoStrider, the Arduino line follower Sujith’s team built.

Built with Next.js 16, React 19, TypeScript and Three.js. Every model is made in code, so there are no 3D files to download.

## Run it

```bash
npm install
npm run dev
```

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run test:site
npm run test:contact
```

## Where things are

| Path | Contents |
|---|---|
| `app/data/projects.ts`, `app/data/profile.ts` | All project and résumé content |
| `app/world/path.ts` | The name, the route and where each project sits |
| `app/world/robot.ts`, `app/world/props.ts` | The robot and the project models |
| `app/world/world.ts` | Camera, movement, driving and collisions |
| `app/components/Track/controls.tsx` | Controls that act on the models |
| `app/resume/page.tsx` | Printable résumé |

Project claims were checked against repository source and git history on 31 December 2026. Leave out any number without a committed source.

The arrival check and SQL guard use the rules from their projects. The balance and the radio cities are illustrations, and the page says so.

## Accessibility

The pause button, or the system’s reduced-motion setting, stops all animation. Without 3D support, the page shows a flat drawing of the name and all the text. Drive mode works with a keyboard or touch, and Escape leaves it.

## Contact delivery

Without credentials, the form opens a prefilled draft in the visitor’s email app. To send from the site, set `RESEND_API_KEY` and `CONTACT_FROM` (a sender address verified in Resend) in `.env.local` or your hosting settings.
