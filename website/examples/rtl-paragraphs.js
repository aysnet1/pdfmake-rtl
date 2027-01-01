const title = text => ({ text, fontSize: 22, bold: true, color: "#2a55c9", margin: [0, 26, 0, 6] });

const doc = {
  content: [
    title("مكتبة المدينة"),
    "تفتح المكتبة أبوابها من الاثنين إلى السبت، من 9:00 إلى 18:00. يمكنكم استعارة 3 كتب لمدة 15 يوما، وقراءة المجلات في القاعة الكبرى.",

    title("کتابخانه شهر"),
    "کتابخانه از دوشنبه تا شنبه، از ساعت ۹ تا ۱۸ باز است. می‌توانید ۳ کتاب را به مدت ۱۵ روز امانت بگیرید و مجله‌ها را در سالن بزرگ بخوانید.",

    title("شہر کی لائبریری"),
    "لائبریری پیر سے ہفتہ تک صبح 9 بجے سے شام 6 بجے تک کھلی رہتی ہے۔ آپ 3 کتابیں 15 دن کے لیے لے جا سکتے ہیں اور بڑے ہال میں رسالے پڑھ سکتے ہیں۔",

    title("City library"),
    "The library is open from Monday to Saturday, from 9:00 to 18:00. You can borrow 3 books for 15 days and read the magazines in the main hall."
  ],
  defaultStyle: { fontSize: 15 }
};
