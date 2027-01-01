pdfmake.use(markdown({
  color: "#1d7a46",
  styles: {
    h1: { fontSize: 22, alignment: "center" },
    th: { fillColor: "#e3f1e8", color: "black" }
  }
}));

const doc = {
  content: [
    {
      markdown: `
# برنامج الأسبوع

| اليوم | الدرس |
| --- | --- |
| الاثنين | الجمع |
| الثلاثاء | الطرح |
`
    }
  ]
};
