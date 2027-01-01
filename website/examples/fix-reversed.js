const reverse = text => text.split(" ").reverse().join(" ");

const lines = [
  "دفع أحمد 50 دينارا يوم 2027/01/15.",
  "الهاتف 71 234 567 (من 9:00 إلى 16:00).",
  "نسخة Node.js المطلوبة هي 24.",
  "مرحبا بكم في مدرسة النور."
];
const code = (text, color) => ({ text, color, bold: true, fontSize: 18, alignment: "left" });

const doc = {
  content: [
    { text: "قبل وبعد", fontSize: 32, bold: true, margin: [0, 0, 0, 24] },
    code("text.split(\" \").reverse()", "#b3174f"),
    {
      margin: [0, 8, 0, 0],
      table: {
        widths: ["*"],
        heights: 34,
        body: lines.map(line => [{ text: reverse(line), fillColor: "#fbe3ea" }])
      },
      layout: "noBorders"
    },
    { ...code("text", "#0a6760"), margin: [0, 40, 0, 0] },
    {
      margin: [0, 8, 0, 0],
      table: {
        widths: ["*"],
        heights: 34,
        body: lines.map(line => [{ text: line, fillColor: "#dff1ee" }])
      },
      layout: "noBorders"
    }
  ],
  defaultStyle: { fontSize: 18 }
};
