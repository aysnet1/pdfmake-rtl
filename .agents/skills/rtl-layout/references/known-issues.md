# Known RTL limits

| Limit | Cause |
| --- | --- |
| `rtl` on the document changes only the default font | `Printer` passes `docDefinition.content` to the layout, so the preprocessor never sees it |
| Order of mixed Arabic text and numbers inside of an SVG image | `src/3rd-party/svg-to-pdfkit` draws text on its own and does not use `src/bidi.js`. Put the text over the image, or write it in visual order |
| `columns` keep their order, also with `rtl: true` | only columns of tables are reversed |
| Hebrew needs a font | direction works, but neither Roboto nor Cairo has Hebrew letters. Register a font and set it in `defaultStyle` |
| Emoji are drawn as boxes | the bundled fonts have no emoji |
| Kashida is not used for `justify` | only spaces are stretched |
| Space of a mixed document without `font` in `defaultStyle`: Arabic lines are higher than Latin ones | Cairo and Roboto have different line heights. Set `defaultStyle: { font: 'Cairo' }` |
