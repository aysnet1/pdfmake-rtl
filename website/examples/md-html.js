pdfmake.use(html());

const doc = {
  content: [
    {
      html: `
<h2 style="text-align: center">بطاقة متابعة</h2>
<table style="width: 100%; text-align: center">
  <tr><th rowspan="2">التلميذ</th><th colspan="2">الأعداد</th></tr>
  <tr><th>قبل</th><th>بعد</th></tr>
  <tr><td>أحمد</td><td>11,5</td><td>15</td></tr>
  <tr><td>زيد</td><td colspan="2" style="background: #ffe0b2">غائب</td></tr>
</table>
<ol style="list-style-type: arabic-alpha">
  <li>قراءة النص <u>مرتين</u></li>
  <li>كتابة العملية</li>
</ol>`
    }
  ]
};
