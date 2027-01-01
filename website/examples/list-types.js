const items = ["الأول", "الثاني", "الثالث"];
const types = ["decimal", "arabic-alpha", "arabic-abjad", "upper-roman", "lower-alpha"];

const doc = {
  content: types.map(type => ({
    columns: [
      { width: 90, text: type, color: "#55606c" },
      { type, ol: [...items] }
    ],
    margin: [0, 0, 0, 6]
  }))
};
