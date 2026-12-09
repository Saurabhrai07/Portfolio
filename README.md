# Portfolio

Live at https://saurabhrai07.github.io/Portfolio/

I work in SAP Security at Cognizant. This is the page I point people to when
they ask what I actually do: role design, access provisioning, authorization
fixes, SOX controls, that sort of thing. It was easier to build once than to
attach a PDF to every email.

## How it is put together

Plain HTML, CSS and JavaScript. No React, no Tailwind, no build step. I wanted
to be able to open a file, change a line, and reload the page.

- `index.html` has the content
- `styles.css` has the styling
- `script.js` handles the interactive parts
- `build-single-file.js` is optional and inlines the CSS and JS into one file

I kept it dependency-free on purpose. Fewer things to break, and it loads fast
on a phone.

## Things worth clicking

Ctrl+K opens a command palette for jumping between sections, copying my email
or switching between dark and light.

The skills section filters as you type. There is also a searchable list of the
T-codes and tables I use daily, and clicking a row copies it.

The rest is small stuff: scroll progress at the top, a word that rotates in the
headline, a bit of tilt on the cards.

## Editing it

Content is in `index.html`. The colors are CSS variables at the top of
`styles.css`, so changing `--accent` and `--accent-2` is enough to give the
whole site a different look.

If you change the CSS or JS and want the single-file version too:

    node build-single-file.js

## Running it locally

Double-click `index.html`, or if you prefer a local server:

    python -m http.server 8000

Then open http://localhost:8000.

## Hosting

GitHub Pages, serving the `main` branch directly. There is nothing to build on
their side. Any static host would work the same way.

## Resume

Not in this repo. Email me and I will send it over.
