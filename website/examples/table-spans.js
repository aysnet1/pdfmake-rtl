const head = text => ({ text, bold: true, alignment: "center" });

const doc = {
  content: [
    {
      table: {
        headerRows: 2,
        widths: ["*", "auto", "auto", "auto"],
        body: [
          [
            { ...head("المادة"), rowSpan: 2 },
            { ...head("الأعداد"), colSpan: 2 },
            "",
            { ...head("المعدل"), rowSpan: 2 }
          ],
          ["", head("فرض 1"), head("فرض 2"), ""],
          ["الرياضيات", "14", "16", "15"],
          ["العربية", "17", "18", "17,5"]
        ]
      }
    }
  ]
};
