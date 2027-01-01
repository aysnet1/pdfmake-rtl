const reverse = text => text.split(" ").reverse().join(" ");

const doc = {
  content: [
    { text: "text.split(\" \").reverse()", color: "#a0184a" },
    reverse("دفع أحمد 50 دينار"),
    { text: "text", color: "#1d4a8c", margin: [0, 10, 0, 0] },
    "دفع أحمد 50 دينار"
  ],
  defaultStyle: { fontSize: 14 }
};
