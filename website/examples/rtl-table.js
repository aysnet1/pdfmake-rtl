const doc = {
  content: [
    {
      table: {
        headerRows: 1,
        widths: ["*", "auto", "auto"],
        body: [
          ["المنتج", "الكمية", "السعر"],
          ["دفتر 96 صفحة", 3, "4,500"],
          ["قلم أزرق", 10, "0,800"],
          ["Calculator FX-92", 1, "62,000"],
          [{ text: "المجموع (دينار)", colSpan: 2, bold: true }, "", "83,500"]
        ]
      },
      layout: "lightHorizontalLines"
    }
  ]
};
