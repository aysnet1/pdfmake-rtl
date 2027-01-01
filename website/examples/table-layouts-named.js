const body = [["الاسم", "القسم"], ["أحمد", "خامسة أ"], ["سارة", "خامسة ب"]];
const show = layout => ({
  stack: [
    { text: layout, alignment: "left", color: "#55606c", margin: [0, 8, 0, 2] },
    { layout, table: { headerRows: 1, widths: ["*", "*"], body: body.map(row => [...row]) } }
  ]
});

const doc = {
  content: ["noBorders", "headerLineOnly", "lightHorizontalLines"].map(show)
};
