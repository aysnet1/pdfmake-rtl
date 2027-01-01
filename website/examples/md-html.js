pdfmake.use(html());

const doc = {
  content: [
    {
      html: `
<h1 style="text-align: center">بطاقة متابعة</h1>
<p>التلميذ: <b>زيد المرزوقي</b>، القسم: خامسة أ، التاريخ: 2027/01/15</p>

<table style="width: 100%; text-align: center">
  <tr style="background: #e3e8f5">
    <th rowspan="2">المادة</th><th colspan="2">الأعداد</th><th rowspan="2">الملاحظة</th>
  </tr>
  <tr style="background: #e3e8f5"><th>قبل</th><th>بعد</th></tr>
  <tr><td>القراءة</td><td>11,5</td><td>15</td><td>تحسّن كبير</td></tr>
  <tr><td>الحساب</td><td>13</td><td>14,25</td><td>يواصل</td></tr>
  <tr><td>الهندسة</td><td colspan="2" style="background: #ffe0b2">غائب</td><td>يعيد الفرض</td></tr>
  <tr><td>الفرنسية</td><td>10</td><td>12,5</td><td>يقرأ أكثر</td></tr>
</table>

<h2>خطة الدعم</h2>
<ol style="list-style-type: arabic-alpha">
  <li>قراءة النص <u>مرتين</u> في البيت</li>
  <li>كتابة العملية قبل الحساب
    <ul><li>الجمع والطرح</li><li>القسمة على 10 و 100</li></ul>
  </li>
  <li>مراجعة الدرس مع <span style="color: #b3174f">صديق من القسم</span></li>
</ol>

<blockquote>زيد تلميذ مجتهد، ويحتاج إلى الثقة في نفسه.</blockquote>
<p style="text-align: left">إمضاء الولي</p>`
    }
  ],
  defaultStyle: { fontSize: 14 }
};
