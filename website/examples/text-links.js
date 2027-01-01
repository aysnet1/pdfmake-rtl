const doc = {
  content: [
    {
      text: "موقع المكتبة على GitHub",
      link: "https://github.com/aysnet1/pdfmake-rtl",
      color: "#1d4a8c",
      decoration: "underline"
    },
    {
      text: "إلى الملحق",
      linkToDestination: "annex",
      color: "#1d4a8c",
      margin: [0, 8]
    },
    { text: "الملحق", id: "annex", fontSize: 16, bold: true },
    { text: ["الملحق في الصفحة ", { pageReference: "annex" }] }
  ]
};
