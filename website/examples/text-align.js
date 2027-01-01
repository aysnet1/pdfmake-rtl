const line = "تُطبع هذه الفقرة على أكثر من سطر حتى يظهر الفرق بين طرق المحاذاة في الصفحة.";

const doc = {
  content: [
    { text: line, alignment: "right" },
    { text: line, alignment: "center", margin: [0, 10] },
    { text: line, alignment: "justify", lineHeight: 1.6, lineHeightMode: "css" }
  ]
};
