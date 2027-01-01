# Fonts

Two fonts are included. Cairo is used for Arabic, Persian and Urdu text, and has Latin letters too. Roboto is used for everything else.

```js
pdfmake.addFonts(require("pdfmake-rtl/fonts/Cairo"));
pdfmake.addFonts(require("pdfmake-rtl/fonts/Roboto"));
```

| Browser file | Fonts | Size |
| --- | --- | --- |
| `build/fonts/Cairo.js` | Cairo | 916 KB |
| `build/vfs_fonts.js` | Cairo, Roboto and the other fonts of the examples | 2.2 MB |

## Your own font

One line is enough to add a font. The second parameter is a URL, a path of a file (Node.js), binary data (`Buffer`, `Uint8Array` or `ArrayBuffer`), or an object with one of these for each style:

```js
pdfmake.addFont("Amiri", "https://example.com/fonts/Amiri-Regular.ttf");
pdfmake.addFont("Amiri", {
	normal: "fonts/Amiri-Regular.ttf",
	bold: "fonts/Amiri-Bold.ttf",
});

var dd = { content: [{ text: "مرحباً", font: "Amiri" }] };
```

The styles are `normal`, `bold`, `italics` and `bolditalics`. A missing style uses the closest one, so bold text does not fail when only `normal` is defined.

## Font for Arabic text

Arabic, Persian and Urdu text without a font of its own uses Cairo. To use your font instead, everywhere, add `arabic: true`:

```js
pdfmake.addFont("Amiri", "fonts/Amiri-Regular.ttf", { arabic: true });
pdfmake.setArabicFont("Amiri"); // the same for a font which is already defined, null for Cairo again
```

## Browser

In a browser use `pdfMake` instead of `pdfmake`. For a file selected by the user:

```js
pdfMake.addFont("MyFont", await file.arrayBuffer(), { arabic: true });
```

## Good to know

`addFonts()` and `setFonts()` of pdfmake work as before, and the [access policies](../SECURITY.md) apply to fonts too. A font needs Arabic letters to show Arabic text.
