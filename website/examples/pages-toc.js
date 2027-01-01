const title = text => ({ text, tocItem: true, fontSize: 15, bold: true });

const doc = {
  pageSize: { width: 320, height: 170 },
  content: [
    { toc: { title: { text: "الفهرس", fontSize: 18, bold: true } } },
    { ...title("المقدمة"), pageBreak: "before" },
    { ...title("الجمع والطرح"), pageBreak: "before" },
    title("التمارين")
  ]
};
