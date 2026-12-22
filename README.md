# Better NASA Image Library

Search NASA's image library and ESA/Hubble's images together, and filter by minimum resolution, aspect ratio, shape, tags and year, or show only one source, only photos or only renders and graphics.

**Site:** https://joey-yyy.github.io/better-nasa-gallery/

The page is a single file, `index.html`, with no build step or dependencies. GitHub Pages serves it straight from the `main` branch.

Download counts come from a small Cloudflare Worker in `counter/`. It stores an image ID and a number, nothing about visitors. To update it, run `npx wrangler deploy` in that folder.

`esahubble/images.json` lists the images from [ESA/Hubble](https://esahubble.org/images/). When it's over a week old, the site also checks ESA/Hubble's feed for newer ones. To rebuild it, run `node esahubble/build.mjs` (at least once a year, as the check only covers the newest 100).

Images and data come from the [NASA Image and Video Library](https://images.nasa.gov) and [ESA/Hubble](https://esahubble.org). ESA/Hubble's images and texts are used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with the full credit shown with each image. This is an unofficial project, not affiliated with or endorsed by NASA or ESA.

The link preview (`preview-sombrero.jpg`) uses [heic2506a](https://esahubble.org/images/heic2506a/), the Sombrero Galaxy seen by Hubble, cropped and darkened with text added. Credit: ESA/Hubble & NASA, K. Noll ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
