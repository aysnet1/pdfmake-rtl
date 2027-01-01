---
slug: datatables-arabic-pdf
number: 13
group: Use it with
nav: DataTables
title: DataTables PDF export in Arabic, right to left
heading: DataTables export in Arabic
description: Export a DataTables table to PDF with joined Arabic letters and columns from right to left. Replace pdfmake with pdfmake-rtl, with no code to reverse text.
---
The PDF button of DataTables uses the global `pdfMake`. Load pdfmake-rtl in its place: letters are joined and the first column is on the right.

```html
<script src="https://unpkg.com/pdfmake-rtl@3/build/pdfmake.min.js"></script>
<script src="https://unpkg.com/pdfmake-rtl@3/build/fonts/Cairo.js"></script>

<script>
  new DataTable("#marks", {
    layout: {
      topStart: {
        buttons: [{
          extend: "pdfHtml5",
          customize: doc => {
            doc.defaultStyle.font = "Cairo";
          }
        }]
      }
    }
  });
</script>
```

Remove code in `customize` that reverses words, cells or columns. Tried with DataTables 3.1 and Buttons.
