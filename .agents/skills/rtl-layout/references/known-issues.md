# Known RTL issues

Confirmed by running version 2.1.2 on 31 December 2026. Search for the function name, line numbers move.

| Issue | Cause |
| --- | --- |
| `٢٠٢٦` is drawn as `٦٢٠٢`, and the digits of `بـ50` as `05` | `fontkit` reverses the glyphs of an Arabic inline. `adjustRTLInlines()` does not split digits from letters, and `RTL_CHARS` counts Arabic digits as letters |
| No space after a number: `1250 دينار` is drawn as `1250دينار` | step 0 of `adjustRTLInlines()` splits the trailing space only from inlines with letters |
| A document that starts with a `section` throws `Cannot read properties of null (reading 'pageSize')` | `LayoutBuilder.processNode()` lost the `getCurrentPage() !== null` check that pdfmake 0.3.4 has |
| The second PDF from the same definition has its table columns flipped | `processRTLTable()` reverses `table.body` in place without checking `table._rtl` |
| `{ rtl: true, stack: [{ table }] }` keeps the columns in the original order | reversed by `processRTLElement()` and again by the automatic detection in `preprocessNode()` |
| `rtl: true` on the document changes only the default font | `Printer` passes `docDefinition.content` to the layout, so `preprocessDocument()` never sees `rtl` |
| One Arabic word reverses a whole English line | `Line.isRTL()` is true if any inline is RTL. The direction belongs to the paragraph |
| Lines of one mixed paragraph get different directions | same cause, the direction is decided for each line |
| `alignment: 'left'` is ignored for Arabic text | `alignLine()` treats an explicit `left` as the default |
| Emoji sequences and Hindi are treated as RTL | `RTL_CHARS` has the zero width joiners `\u200C-\u200D` |
| Arabic in the header, or in `text: [{ text }]`, is drawn as empty boxes | `_containsRTLContent()` checks neither, so the default font is Roboto |
| `rtl: false` does not stop the reversal of a table | `preprocessNode()` tests `!node.rtl` |
| `{ rtl: true, ol: ['one'] }` puts the number on the left and the text on the right | `DocMeasure` reads `node.rtl`, `LayoutBuilder.processList()` does not |
| Wrapped lines end a space width outside the right margin | the trailing space moves to the left of the line, but `getWidth()` does not count it |
| Hebrew is not supported, although `package.json` says so | no Hebrew range in `rtlUtils.js`, and Cairo has no Hebrew letters |
