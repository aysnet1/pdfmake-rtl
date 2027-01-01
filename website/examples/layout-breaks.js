const doc = {
  pageSize: { width: 320, height: 130 },
  content: [
    "الصفحة الأولى",
    { text: "الصفحة الثانية", pageBreak: "before" },
    {
      unbreakable: true,
      margin: [0, 30, 0, 0],
      stack: ["لا يُقسم هذا الجزء", "بين صفحتين", "حتى إن بقي مكان", "في آخر الصفحة"]
    }
  ]
};
