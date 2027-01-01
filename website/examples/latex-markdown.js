pdfmake.use(markdown());
pdfmake.use(latex());

const doc = {
  content: [
    {
      markdown: `
## جمع الكسور

نجمع البسطين إذا كان المقام نفسه: $\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$.

$$\\frac{a}{c} + \\frac{b}{c} = \\frac{a + b}{c}$$
`
    }
  ]
};
