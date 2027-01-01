const doc = {
  pageSize: { width: 320, height: 130 },
  content: [
    {
      text: "الباب الأول",
      id: "part1",
      outline: true,
      outlineExpanded: true,
      fontSize: 16
    },
    { text: "الدرس 1", outline: true, outlineParentId: "part1" },
    {
      text: "الدرس 2",
      outline: true,
      outlineParentId: "part1",
      outlineText: "الجمع (درس 2)"
    }
  ]
};
