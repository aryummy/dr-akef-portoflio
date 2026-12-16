# Dr. Reza Akef portfolio

Home page for Dr. Reza Akef: physician, educator and speaker. This is a plain static site. There is no build step and no framework.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The page markup and copy |
| `css/site.css` | All styles |
| `js/main.js` | Loader, 3D cast, scroll motion, inline video |
| `assets/img/` | Photos, cutouts and video poster frames |
| `assets/video/` | The seven videos that play on the page |
| `assets/model/` | The 3D head mesh and its surface detail map |

## Run it locally

Serve the folder with any static server, then open the address it prints.

```
python3 -m http.server 8000
```

Opening `index.html` straight from disk will not load the 3D head, because browsers block the model request on `file://`.

## Deploy

The current site is on Cloudflare Pages. To deploy this one there, connect the repository and leave the build command empty with the output directory set to the repository root. Any static host works the same way.

## How the page behaves

- A loader counts up while the 3D head downloads.
- The hero pins while you scroll. The bust turns to profile and a scan line wipes it into a contour map.
- The cursor is a lens over the bust that shows contour levels under the surface.
- Sections change colour through nine "level" bars that thicken as you scroll.
- Videos play in place. Starting one pauses the others. The featured YouTube episode swaps its still for the player on click.
- If WebGL is not available, a still render of the bust is shown instead.
- People who ask their system for reduced motion get the page without the loader or scroll effects.

## Still to fill in

- **Enquiry contact.** The contact section shows `[ENQUIRY EMAIL OR WHATSAPP]`.
- **LVL wording.** The LVL copy was written from the captions in Dr. Akef's three videos. He should confirm it, including that the letters stand for Ligaments, Volume, Lift.
- **LVL app.** The page says details will be added.
- **Inner pages.** Only the home page exists. About, LVL, Media and Events link to sections of this page.

## Credits and sources

- 3D head: scan by Lee Perry-Smith (Infinite Realities), CC BY 3.0, taken from the three.js examples. The licence requires the credit that appears in the page footer.
- Photos and videos: taken from the previous site, dr-reza-akef.pages.dev. The photos are at their original resolution. The videos are 480 pixels wide at source.
- Typefaces: Archivo and Newsreader, loaded from Google Fonts.
