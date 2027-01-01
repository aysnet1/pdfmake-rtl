const doc = {
  content: [
    {
      table: {
        headerRows: 1,
        widths: ["*", "auto"],
        body: [
          [{ text: "المصاريف", color: "white" }, { text: "المبلغ", color: "white" }],
          ["كراء القاعة", "350,000"],
          ["طباعة", "42,500"],
          ["نقل", "80,000"]
        ]
      },
      layout: {
        fillColor: row => (row === 0 ? "#1d4a8c" : row % 2 ? "#f3f6f8" : null),
        hLineWidth: () => 0,
        vLineWidth: () => 0,
        paddingTop: () => 5,
        paddingBottom: () => 5
      }
    }
  ]
};
