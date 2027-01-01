# Documentation website

Source of https://aysnet1.github.io/pdfmake-rtl/. It is not part of the npm package.

```bash
npm ci --ignore-scripts
node website/build.mjs            # the site, in website/dist
node website/build.mjs --single   # one HTML file with all pages
node website/build.mjs --single=tables   # one HTML file with the home page and the named pages
```

- `pages/*.md`: one file for each page. `::: example name` shows an example with its picture and the live editor. `focus:` in it lists the words of the code to mark. `group:` is the heading in the contents.
- `examples/*.js`: the code of the examples. It has to define `doc`.
- `assets/preview.js`: draws the pages of a PDF as SVG, for the pictures and for the editor.

The pictures, `sitemap.xml`, `llms.txt`, `llms-full.txt` and a Markdown copy of each page are created by the build. An example that fails stops it.

`.github/workflows/website.yml` publishes the site after a release.
