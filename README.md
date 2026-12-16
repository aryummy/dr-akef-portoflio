# Dr. Reza Akef portfolio

Home page for Dr. Reza Akef: physician, educator and speaker. This is a plain static site. There is no build step and no framework.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The page markup and copy |
| `css/site.css` | All styles |
| `js/main.js` | Loader, scroll motion, inline video |
| `assets/img/` | Photos, cutouts and video poster frames |
| `assets/video/` | The six videos that play on the page |

## Run it locally

Serve the folder with any static server, then open the address it prints.

```
python3 -m http.server 8000
```

## Deploy

The current site is on Cloudflare Pages. To deploy this one there, connect the repository and leave the build command empty with the output directory set to the repository root. Any static host works the same way.

## How the page behaves

- A loader counts up while the hero portrait loads, then the signature in the top left writes itself in.
- The LVL section is four full-height sheets that stack as you scroll: the mark, then Ligaments, Volume and Lift. Each layer's film fills half its sheet and plays in place.
- At rest each film is cropped from the top so its burned-in captions stay out of the still. Playing shows the whole frame.
- Sections change colour through nine "level" bars that thicken as you scroll.
- Videos play in place. Starting one pauses the others. The featured YouTube episode and the four congress films swap their stills for the YouTube player on click.
- People who ask their system for reduced motion get the page without the loader or scroll effects.

## Still to fill in

- **Enquiry contact.** The contact section shows `[ENQUIRY EMAIL OR WHATSAPP]`.
- **LVL wording.** The LVL copy was written from the captions in Dr. Akef's three videos. He should confirm it, including that the letters stand for Ligaments, Volume, Lift.
- **LVL textbooks.** Each layer is paired with one CBAM textbook (Facial Anatomy, Dermal Fillers, Thread Lift). The pairing is a guess and needs his confirmation.
- **Congress date.** The page says Vancouver, May 15 and 16, 2027. The CBAM Congress site now lists Vancouver in June 2027.
- **LVL app.** The page says details will be added.
- **Inner pages.** Only the home page exists. About, LVL, Media and Events link to sections of this page.

## Credits and sources

- Hero portrait: Dr. Akef's speaker photo from cbamcongress.com.
- Book covers: CBAM Aesthetic Mastery Series, from online.cbamedicine.com.
- Congress film stills: thumbnails of the videos on the Canadian Aesthetics Congress YouTube channel.
- Photos and videos: taken from the previous site, dr-reza-akef.pages.dev. The photos are at their original resolution. The videos are 480 pixels wide at source.
- Typefaces: Archivo, Newsreader and Mr De Haviland (the signature), loaded from Google Fonts.
