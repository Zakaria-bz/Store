export let productsData = JSON.parse(localStorage.getItem("productsData")) || [
    { id: 1, title: "كتاب إلكتروني يعلمك كسب المال", price: "120$", image: "img/imgs/ChatGPT Image Jan 24, 2026, 01_43_04 PM.png", category: "كتب", desc: "هذا الكتاب يعلمك طرق حقيقية لكسب المال من الإنترنت مع أمثلة عملية." },
    { id: 2, title: "دورة Front-End من الصفر", price: "80$", image: "img/imgs/ChatGPT Image Jan 29, 2026, 02_22_08 PM.png", category: "دورات", desc: "دورة كاملة لتعلم HTML و CSS و JavaScript خطوة بخطوة." }
];

export function saveProducts(data) {
    productsData = data;
    localStorage.setItem("productsData", JSON.stringify(productsData));
}
