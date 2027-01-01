const check = `<svg viewBox="0 0 10 10">
  <circle cx="5" cy="5" r="5" fill="#1d7a46"/>
  <path d="M2.5 5.2 4.4 7 7.6 3.4" fill="none" stroke="#fff"/>
</svg>`;

const doc = {
  content: [
    { svg: check, width: 40 },
    {
      margin: [0, 10, 0, 0],
      fontSize: 14,
      text: [
        "تمّ ",
        { svg: check, width: 1, height: 1, descent: 0.2, unit: "em" },
        " تحضير الدرس"
      ]
    }
  ]
};
