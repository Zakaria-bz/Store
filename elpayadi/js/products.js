import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ===== Favorites =====
function getFavorites() { return JSON.parse(localStorage.getItem("favorites")) || []; }
function saveFavorites(list) { localStorage.setItem("favorites", JSON.stringify(list)); }
function updateFavCount() {
    const badge = document.getElementById("fav-count");
    if (badge) badge.textContent = getFavorites().length;
}

const favItems = document.getElementById("fav-items");
function renderFavDropdown(productsList) {
    if (!favItems) return;
    const favs = getFavorites();
    favItems.innerHTML = "";

    if (!favs.length) {
        favItems.innerHTML = "<p class='empty'>لا توجد منتجات</p>";
        return;
    }

    favs.forEach(id => {
        const p = productsList.find(x => x.id === id);
        if (!p) return;

        const div = document.createElement("div");
        div.className = "fav-item";

        div.innerHTML = `
            <img src="${p.image}" alt="${p.title}">
            <div class="info">
                <h5>${p.title}</h5>
                <span class="price">${p.price}$</span>
                <div class="fav-actions">
                    <a class="desc-btn" href="products.html?id=${p.id}">التفاصيل</a>
                    <button class="remove-fav" data-id="${p.id}">❌</button>
                </div>
            </div>
        `;

        div.querySelector(".desc-btn").addEventListener("click", e => e.stopPropagation());
        div.querySelector(".remove-fav").addEventListener("click", e => {
            e.stopPropagation();
            toggleFavorite(p.id);
        });

        favItems.appendChild(div);
    });
}

function toggleFavorite(productId) {
    let favs = getFavorites();
    if (favs.includes(productId)) {
        favs = favs.filter(f => f !== productId);
    } else {
        favs.push(productId);
    }
    saveFavorites(favs);
    updateFavCount();
    renderFavDropdown(allProducts);

    // تحديث زر المفضلة في صفحة التفاصيل إذا موجود
    const favBtn = document.getElementById("fav-btn");
    if (favBtn) {
        favBtn.textContent = favs.includes(productId)
            ? "حذف من المفضلة ❌"
            : "إضافة للمفضلة ❤️";
    }
}

// ===== Load Products from Firestore =====
let allProducts = [];

async function loadAllProducts() {
    const snapshot = await getDocs(collection(db, "products"));
    allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return allProducts;
}

// ===== Load Product Details =====
async function loadProductDetails() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");
    if (!productId) return;

    if (!allProducts.length) await loadAllProducts();
    const product = allProducts.find(p => p.id === productId || p.id === Number(productId));
    const container = document.getElementById("product-details");

    if (!product) {
        container.innerHTML = "<p>المنتج غير موجود ❌</p>";
        return;
    }

    const isFav = getFavorites().includes(product.id);

    container.innerHTML = `
        <img src="${product.image}" alt="${product.title}">
        <div>
          <h2>${product.title}</h2>
          <p class="price">${product.price}</p>
          <p class="desc">${product.desc || ""}</p>
          <div class="actions">
             <button class="fav" id="fav-btn">
                 <i class="fa fa-heart"></i> 
                 ${isFav ? "حذف من المفضلة ❌" : "إضافة للمفضلة ❤️"}
             </button>
             <button class="back" onclick="history.back()">⬅ الرجوع</button>
          </div>
        </div>
    `;

    const favBtn = document.getElementById("fav-btn");
    if (favBtn) {
        favBtn.addEventListener("click", () => toggleFavorite(product.id));
    }

    loadRelatedProducts(product.category, product.id);
}

// ===== Related Products =====
async function loadRelatedProducts(category, excludeId) {
    const relatedTrack = document.getElementById("related-track");
    if (!relatedTrack) return;

    if (!allProducts.length) await loadAllProducts();
    const relatedProducts = allProducts.filter(p => p.category === category && p.id != excludeId);

    relatedTrack.innerHTML = "";
    relatedProducts.forEach(item => {
        const div = document.createElement("div");
        div.className = "related-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.title}">
            <h4>${item.title}</h4>
        `;
        div.addEventListener("click", () => window.location.href = `products.html?id=${item.id}`);
        relatedTrack.appendChild(div);
    });
}

// ===== Favorites Dropdown Toggle =====
const favToggle = document.getElementById("fav-toggle");
const favDropdown = document.getElementById("fav-dropdown");

if (favToggle && favDropdown) {
    favToggle.addEventListener("click", e => {
        e.stopPropagation();
        favDropdown.classList.toggle("open");
        renderFavDropdown(allProducts);
    });

    document.addEventListener("click", e => {
        if (!favDropdown.contains(e.target) && !favToggle.contains(e.target)) {
            favDropdown.classList.remove("open");
        }
    });
}

// ===== Init =====
(async () => {
    await loadAllProducts();
    await loadProductDetails();
    updateFavCount();
    renderFavDropdown(allProducts);
})();