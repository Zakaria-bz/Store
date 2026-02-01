import { db } from "./firebase.js";
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const productsContainer = document.getElementById("products-container");
const categoriesList = document.getElementById("categories-list");
const favItems = document.getElementById("fav-items");
const favToggle = document.getElementById("fav-toggle");
const favDropdown = document.getElementById("fav-dropdown");
const searchInput = document.querySelector(".search-input");
const searchBtn = document.querySelector(".search-btn");
const images = document.querySelectorAll(".images-box img");
const nextBtn = document.querySelector(".next");
const prevBtn = document.querySelector(".prev");
const dots = document.querySelectorAll(".dot");

const productsCol = collection(db, "products");
const categoriesCol = collection(db, "categories");

let productsData = [];
let current = 0;
let sliderInterval;

// ===== Products =====
onSnapshot(productsCol, snapshot => {
    productsData = [];
    if (productsContainer) productsContainer.innerHTML = "";
    snapshot.docs.forEach(doc => {
        const p = { id: doc.id, ...doc.data() };
        productsData.push(p);
    });
    renderProducts(productsData);
    renderFavDropdown();
});

// ===== Categories =====
onSnapshot(categoriesCol, snapshot => {
    if (!categoriesList) return;
    categoriesList.innerHTML = "";
    snapshot.docs.forEach(doc => {
        const cat = doc.data();
        const btn = document.createElement("button");
        btn.className = "category-btn";
        btn.textContent = cat.name;
        btn.addEventListener("click", () => {
            const filtered = productsData.filter(p => p.category === cat.name);
            renderProducts(filtered);
        });
        categoriesList.appendChild(btn);
    });
});

// ===== Favorites =====
function getFavorites() { return JSON.parse(localStorage.getItem("favorites")) || []; }
function saveFavorites(list) { localStorage.setItem("favorites", JSON.stringify(list)); }
function updateFavCount() { const badge = document.getElementById("fav-count"); if (badge) badge.textContent = getFavorites().length; }

document.addEventListener("click", e => {
    const btn = e.target.closest(".heart");
    if (!btn) return;
    e.stopPropagation();
    const id = btn.dataset.id;
    let favs = getFavorites();
    const icon = btn.querySelector("i");
    if (favs.includes(id)) { favs = favs.filter(f => f !== id); icon.style.color = "#ccc"; }
    else { favs.push(id); icon.style.color = "red"; }
    saveFavorites(favs);
    updateFavCount();
    renderFavDropdown();
});

function removeFromFavorites(id) {
    let favs = getFavorites().filter(f => f !== id);
    saveFavorites(favs);
    updateFavCount();
    renderFavDropdown();
}

function renderFavDropdown() {
    if (!favItems) return;
    const favs = getFavorites();
    favItems.innerHTML = "";
    if (!favs.length) { favItems.innerHTML = "<p class='empty'>لا توجد منتجات</p>"; return; }
    favs.forEach(id => {
        const p = productsData.find(x => x.id === id);
        if (!p) return;
        const div = document.createElement("div");
        div.className = "fav-item";
        div.innerHTML = `
            <img src="${p.image}">
            <div class="info">
                <h5>${p.title}</h5>
                <span class="price">${p.price} ${p.currency || ""}</span>
                <div class="fav-actions">
                    <a href="products.html?id=${p.id}" class="desc-btn">التفاصيل</a>
                    <button class="remove-fav" data-id="${p.id}">❌</button>
                </div>
            </div>
        `;
        div.querySelector(".remove-fav").onclick = e => { e.stopPropagation(); removeFromFavorites(p.id); };
        favItems.appendChild(div);
    });
}

if (favToggle && favDropdown) {
    favToggle.addEventListener("click", e => { e.stopPropagation(); favDropdown.classList.toggle("open"); renderFavDropdown(); });
    document.addEventListener("click", e => { if (!favDropdown.contains(e.target) && !favToggle.contains(e.target)) favDropdown.classList.remove("open"); });
}

// ===== Slider =====
images.forEach((img, i) => { img.style.opacity = i === 0 ? 1 : 0; img.style.transition = "opacity 1s ease"; });
function showImage(index) { images.forEach((img, i) => img.style.opacity = i === index ? 1 : 0); dots.forEach((dot, i) => dot.classList.toggle("active", i === index)); current = index; }
function nextImage() { showImage((current + 1) % images.length); }
function prevImage() { showImage((current - 1 + images.length) % images.length); }
function resetInterval() { clearInterval(sliderInterval); sliderInterval = setInterval(nextImage, 8000); }
nextBtn?.addEventListener("click", () => { nextImage(); resetInterval(); });
prevBtn?.addEventListener("click", () => { prevImage(); resetInterval(); });
dots.forEach((dot, i) => { dot.addEventListener("click", () => { showImage(i); resetInterval(); }); });
sliderInterval = setInterval(nextImage, 8000);

// ===== Search =====
function filterProducts() {
    const q = searchInput.value.toLowerCase().trim();
    const filtered = productsData.filter(p => p.title.toLowerCase().includes(q));
    renderProducts(filtered);
}
searchBtn?.addEventListener("click", filterProducts);
searchInput?.addEventListener("keyup", e => { if (e.key === "Enter") filterProducts(); });

// ===== Render Products =====
function renderProducts(list) {
    if (!productsContainer) return;
    productsContainer.innerHTML = "";
    if (!list.length) { productsContainer.innerHTML = "<p>لا توجد منتجات</p>"; return; }
    const favs = getFavorites();
    list.forEach(p => {
        const isFav = favs.includes(p.id);
        const div = document.createElement("div");
        div.className = "product";
        div.innerHTML = `
            <button class="heart" data-id="${p.id}">
                <i class="fa fa-heart" style="color:${isFav ? "red" : "#ccc"}"></i>
            </button>
            <img src="${p.image}" alt="${p.title}">
            <h4>${p.title}</h4>
            <div class="product-footer">
                <p class="pric">${p.price} ${p.currency || ""}</p>
                <a href="products.html?id=${p.id}" class="product-btn">التفاصيل</a>
            </div>
        `;
        productsContainer.appendChild(div);
    });
}

// ===== Init =====
updateFavCount();
renderFavDropdown();
