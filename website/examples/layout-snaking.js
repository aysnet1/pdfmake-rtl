const text = "يمتلئ العمود الأول على اليمين، ثم ينتقل النص إلى العمود الثاني على اليسار، كما في الجريدة. ";

const doc = {
  pageSize: { width: 320, height: 190 },
  content: [
    { text: "عمودان", fontSize: 16, bold: true, margin: [0, 0, 0, 6] },
    {
      snakingColumns: true,
      columnGap: 16,
      columns: [
        { width: "*", text: text.repeat(3) },
        { width: "*", text: "" }
      ]
    }
  ]
};
