const doc = {
  rtl: true,
  content: [
    { text: "Invoice 2027-014", fontSize: 28, bold: true },
    { text: "Paid on 2027/01/15", color: "#596070" },
    { text: "To: Annour School, Tunis", margin: [0, 24, 0, 16] },
    {
      table: {
        headerRows: 1,
        widths: ["*", 70, 90],
        heights: 26,
        body: [
          ["Item", "Count", "Price"],
          ["Notebook, 96 pages", 30, "4,500"],
          ["Blue pen", 60, "0,800"],
          ["Calculator FX-92", 15, "62,000"],
          ["Paper A4, 500 sheets", 10, "16,500"],
          [{ text: "Total", colSpan: 2, bold: true }, "", { text: "1 278,000", bold: true }]
        ]
      },
      layout: "lightHorizontalLines"
    },
    { text: "How to pay", fontSize: 18, bold: true, margin: [0, 32, 0, 8] },
    { ul: ["By bank transfer, within 30 days", "In cash, at the office"] },
    {
      rtl: false,
      margin: [0, 24, 0, 0],
      table: {
        widths: [90, "*"],
        heights: 26,
        body: [
          ["Bank", "Example Bank"],
          ["IBAN", "TN59 0000 0000 0000 0000 0000"],
          ["Reference", "2027-014"]
        ]
      }
    }
  ],
  defaultStyle: { fontSize: 14 }
};
