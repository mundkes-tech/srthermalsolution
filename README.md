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

- `lib/content.ts`: all text, products, clients, news and contact details
- `components/sections/`: one file per homepage section
- `components/ui/`: furnace door, quote link, mobile bar
- `public/images/`: images used on the site
- `reference/`: screenshots of the old site and the untouched hero photos

## Colours

All colours are tokens at the top of `app/globals.css`. Tailwind's own palette is switched off, so only these tokens work.

## Common changes

- **Social links:** add `{ label, href }` entries to `company.social` in `lib/content.ts`. They appear in the footer.
- **New client logo:** put the file in `public/images/clients/` and add a line to `clients`.
- **Quote form:** it opens WhatsApp with a ready-written message. Nothing is stored on the site.

See `IMAGES-TO-REPLACE.md` for images that need originals.
