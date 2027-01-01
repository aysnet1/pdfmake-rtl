const doc = {
  rtl: true,
  content: [
    { text: "Invoice 2027-014", fontSize: 18, bold: true },
    "Paid on 2027/01/15",
    {
      margin: [0, 10],
      table: {
        body: [
          ["Item", "Price"],
          ["Notebook", "4,500"]
        ]
      }
    },
    {
      rtl: false,
      table: {
        body: [
          ["Bank", "Example Bank"],
          ["IBAN", "TN59 0000 0000"]
        ]
      }
    }
  ]
};
