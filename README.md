# Sujith’s portfolio

An interactive portfolio for Y Sri Sai Sujith. Aegis, a 3D robot, throws an object at the section you choose and opens it.

Built with Next.js 16, React 19, TypeScript, Three.js and Tailwind CSS.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a production build, use `npm run build` and `npm run start`.

## Checks

```bash
npx tsc --noEmit
npm run lint
npm run test:site
npm run test:contact
```

`test:site` covers the demo logic, the answers Aegis gives and links between projects. `test:contact` covers the contact API and never sends email.

## Content

| File | Contents |
|---|---|
| `app/data/projects.ts` | Case studies |
| `app/data/profile.ts` | Résumé, education, skills and certificates |
| `app/data/activity.ts` | Monthly commit counts and the date they were counted |
| `app/data/contact.ts` | Public email address |

Project claims were checked against repository source and git history on 31 December 2026. When adding one, link the file that supports it, say who did the work and leave out any number without a committed source.

The résumé view leaves out the phone number. The original PDF stays outside the repository.

## Demos

| Demo | Based on |
|---|---|
| Arrival check | `ArrivalMonitor` in orbit-edge-x |
| SQL guard | The query pattern in nyc-taxi-insight-agent |
| Line follower | The decision table in the AutoStrider sketch, with simulated movement |

Ask Aegis matches questions to facts in the data files. It does not use a language model.

## Navigation

Projects, Resume, About Me and Contact open from the main screen. Use All modules, Ctrl+K, Cmd+K or / to search every section and project. Escape closes the current dialog. The pause button, or the system’s reduced-motion setting, stops the animation.

## Contact delivery

Without credentials, the form opens a prefilled draft in the visitor’s email app. To send from the site, set these server-only variables in `.env.local` or your hosting settings:

- `RESEND_API_KEY`: your Resend API key
- `CONTACT_FROM`: a sender address verified in Resend

Messages always go to the address in `app/data/contact.ts`. A confirmation means that Resend accepted the message. The limit of five messages a minute applies to each server instance.
