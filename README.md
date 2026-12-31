# S.R. Thermal Solution homepage

Next.js (App Router), TypeScript, Tailwind CSS and Motion.

```
npm install
npm run dev        # http://localhost:3000 (add "-- -p 3100" for another port)
npm run build      # production build
npm start          # serve the production build
npm run typecheck
```

## Where things are

- `lib/content/en.ts`: all English text
- `lib/content/company.ts`: phone numbers, emails, address and client logos
- `lib/content/index.ts`: the list of finished languages
- `lib/suggest.ts`: the furnace suggestion table used by "Built for your load"
- `components/sections/`: one file per homepage section
- `components/ui/`: furnace door, quote link, mobile bar
- `public/images/`: images used on the site
- `reference/`: screenshots of the old site and the untouched hero photos

## Colours

All colours are tokens at the top of `app/globals.css`. Tailwind's own palette is switched off, so only these tokens work.

## Common changes

- **Social links:** add `{ label, href }` entries to `company.social` in `lib/content/company.ts`. They appear in the footer.
- **New client logo:** put the file in `public/images/clients/` and add a line to `clients`.
- **New language:** copy `lib/content/en.ts`, translate it, and register it in `lib/content/index.ts`. The pages show English until a language route and switcher are added.
- **Quote form:** it opens the visitor's email app or WhatsApp with a ready-written message. Nothing is stored on the site.

See `IMAGES-TO-REPLACE.md` for images that need originals.
