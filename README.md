# Better NASA Image Library

Search NASA's image library and filter by minimum resolution, aspect ratio, shape, tags and year, or show only photos or only renders and graphics.

**Site:** https://joey-yyy.github.io/better-nasa-gallery/

It's a single file, `index.html`, with no build step or dependencies. GitHub Pages serves it straight from the `main` branch.

Download counts come from a small Cloudflare Worker in `counter/`. It stores an image ID and a number, nothing about visitors. To update it, run `npx wrangler deploy` in that folder.

Images and data come from the [NASA Image and Video Library](https://images.nasa.gov). This is an unofficial project, not affiliated with or endorsed by NASA.

The link preview (`preview.jpg`) uses [PIA14417](https://images.nasa.gov/details/PIA14417), the Dumbbell Nebula seen by the Spitzer Space Telescope. Credit: NASA/JPL-Caltech/Harvard-Smithsonian CfA.
