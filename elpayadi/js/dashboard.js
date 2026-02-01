import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { app } from "./firebase.js";

const auth = getAuth(app);

onAuthStateChanged(auth, user => {
    if (!user || user.email !== "admin@example.com") {
        alert("غير مصرح بالدخول!");
        window.location.href = "login.html";
    }
});

import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    deleteDoc,
    updateDoc,
    doc,
    onSnapshot,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

addDoc(collection(db, "___test_connection"), {
    ok: true,
    time: Date.now()
})
    .then(() => console.log("🔥 Firestore CONNECTED"))
    .catch(err => {
        console.error("❌ Firestore ERROR:", err);
        alert(err.message);
    });

/* ================== References ================== */
const productsCol = collection(db, "products");
const categoriesCol = collection(db, "categories");

const productsList = document.getElementById("products-list");
const productsCountEl = document.getElementById("products-count");
const categoriesList = document.getElementById("categories-list");
const categoriesCountEl = document.getElementById("categories-count");

const productForm = document.getElementById("add-product-form");
const productTitle = document.getElementById("product-title");
const productPrice = document.getElementById("product-price");
const productCurrency = document.getElementById("product-currency");
const productCategory = document.getElementById("product-category");
const productDesc = document.getElementById("product-desc");
const productImageUrl = document.getElementById("product-image-url");
const productImageFile = document.getElementById("product-image-file");

const categoryInput = document.getElementById("new-category");
const addCategoryBtn = document.getElementById("add-category-btn");

const logoutBtn = document.getElementById("logout-btn"); // زر تسجيل الخروج

/* ================== Modals ================== */
const editModal = document.getElementById("edit-product-modal");
const editForm = document.getElementById("edit-product-form");
const editTitle = document.getElementById("edit-title");
const editPrice = document.getElementById("edit-price");
const editCurrency = document.getElementById("edit-currency");
const editCategory = document.getElementById("edit-category");
const editDesc = document.getElementById("edit-desc");
const editImageUrl = document.getElementById("edit-image-url");
const editImageFile = document.getElementById("edit-image-file");
const editImagePreview = document.getElementById("edit-image-preview");
const editClose = document.getElementById("close-edit");

const deleteCatModal = document.getElementById("delete-category-modal");
const deleteCatMsg = document.getElementById("delete-cat-msg");
const cancelDelete = document.getElementById("cancel-delete");
const confirmDelete = document.getElementById("confirm-delete");

/* ================== State ================== */
let editingId = null;
let deletingCategory = null;

function openDeleteCategory(catId) {
    deletingCategory = catId;
    deleteCatModal.style.display = "flex";
}

confirmDelete.onclick = confirmDeleteCategory; // ربط زر التأكيد بالحذف

/* ================== Utilities ================== */
function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });
}

/* ================== Render ================== */
function renderCategories(categories) {
    categoriesList.innerHTML = "";
    productCategory.innerHTML = "";
    editCategory.innerHTML = "";

    if (!categories.length) {
        categoriesList.innerHTML = "<p>لا توجد فئات</p>";
        productCategory.innerHTML = "<option value=''>اختر فئة</option>";
        categoriesCountEl.textContent = 0;
        return;
    }

    categories.forEach((cat) => {
        productCategory.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
        editCategory.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;

        const div = document.createElement("div");
        div.className = "category-item";
        div.innerHTML = `<span>${cat.name}</span><button class="del-cat-btn">❌</button>`;
        div.querySelector("button").onclick = () => openDeleteCategory(cat.id);
        categoriesList.appendChild(div);
    });

    categoriesCountEl.textContent = categories.length;
}

function renderProducts(products) {
    productsList.innerHTML = "";
    if (!products.length) {
        productsList.innerHTML = "<p>لا توجد منتجات</p>";
        productsCountEl.textContent = 0;
        return;
    }

    products.forEach((p, index) => {
        const div = document.createElement("div");
        div.className = "product-card";
        div.innerHTML = `
      <img src="${p.image}">
      <h4>${p.title}</h4>
      <p>${p.price} ${p.currency || ""}</p>
      <p>الفئة: ${p.category}</p>
      <div class="actions">
        <button class="edit-btn">تعديل</button>
        <button class="delete-btn">حذف</button>
      </div>
    `;
        div.querySelector(".edit-btn").onclick = () => openEditModal(p.id, p);
        div.querySelector(".delete-btn").onclick = () => deleteProduct(p.id);

        productsList.appendChild(div);
    });

    productsCountEl.textContent = products.length;
}

/* ================== Firebase Live Sync ================== */

onSnapshot(productsCol, (snapshot) => {
    const products = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
    }));
    renderProducts(products);
});

onSnapshot(categoriesCol, (snapshot) => {
    const categories = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
    }));
    renderCategories(categories);
});

/* ================== CRUD ================== */
addCategoryBtn.onclick = async () => {
    const name = categoryInput.value.trim();
    if (!name) return;

    const snap = await getDocs(categoriesCol);
    const exists = snap.docs.some(docu => docu.data().name === name);
    if (exists) return alert("هذه الفئة موجودة بالفعل");

    await addDoc(categoriesCol, { name });

    categoryInput.value = "";
};

// حذف فئة
async function confirmDeleteCategory() {
    if (!deletingCategory) return;

    const catDocRef = doc(db, "categories", deletingCategory);
    const catSnap = await getDoc(catDocRef);
    if (!catSnap.exists()) return;

    const catName = catSnap.data().name;

    const qProd = query(productsCol, where("category", "==", catName));
    const snapProd = await getDocs(qProd);
    for (const p of snapProd.docs) {
        await deleteDoc(doc(db, "products", p.id));
    }

    await deleteDoc(catDocRef);

    deleteCatModal.style.display = "none";
    deletingCategory = null;
}

// إضافة منتج جديد
productForm.onsubmit = async (e) => {
    e.preventDefault();

    try {
        // ===== الصورة =====
        let image = productImageUrl.value.trim();
        if (productImageFile.files[0]) {
            // تحويل الصورة إلى Base64
            image = await toBase64(productImageFile.files[0]);

            // تأكد ألا يتجاوز حجم الصورة 1MB
            const fileSizeMB = productImageFile.files[0].size / 1024 / 1024;
            if (fileSizeMB > 1) {
                alert("الصورة كبيرة جدًا! يجب أن تكون أقل من 1MB");
                return;
            }
        }

        // ===== المنتج =====
        const product = {
            title: productTitle.value.trim(),
            price: Number(productPrice.value.trim()), // سعر كرقم
            currency: productCurrency.value || "",
            category: productCategory.value,
            desc: productDesc.value.trim() || "",
            image: image || "https://via.placeholder.com/300",
            createdAt: Date.now(),
        };

        // ===== تحقق من القيم =====
        if (!product.title || !product.price || !product.category) {
            alert("يرجى ملء الحقول الأساسية: العنوان، السعر، الفئة");
            return;
        }

        // ===== إضافة للـ Firestore =====
        await addDoc(productsCol, product);

        productForm.reset();
        console.log("✅ Product added to Firestore");
        alert("تمت إضافة المنتج بنجاح!");

    } catch (err) {
        console.error("❌ Firestore add error:", err);
        alert("فشل إضافة المنتج — راجع Console لمعرفة التفاصيل");
    }
};

// تعديل منتج
function openEditModal(id, prod) {
    editingId = id;
    editTitle.value = prod.title;
    editPrice.value = prod.price;
    editCurrency.value = prod.currency;
    editCategory.value = prod.category;
    editDesc.value = prod.desc;
    editImageUrl.value = prod.image;
    editImagePreview.innerHTML = `<img src="${prod.image}">`;
    editModal.style.display = "flex";
}

editImageFile.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const base64 = await toBase64(file);
    editImagePreview.innerHTML = `<img src="${base64}">`;
    editImageUrl.value = base64;
};

editForm.onsubmit = async (e) => {
    e.preventDefault();
    const image = editImageUrl.value.trim();
    await updateDoc(doc(db, "products", editingId), {
        title: editTitle.value,
        price: editPrice.value,
        currency: editCurrency.value,
        category: editCategory.value,
        desc: editDesc.value,
        image,
    });
    editModal.style.display = "none";
};

// حذف منتج
async function deleteProduct(id) {
    if (!confirm("هل تريد حذف هذا المنتج؟")) return;
    await deleteDoc(doc(db, "products", id));
}

/* ================== Close Modals ================== */
editClose.onclick = () => (editModal.style.display = "none");
window.onclick = (e) => {
    if (e.target === editModal) editModal.style.display = "none";
    if (e.target === deleteCatModal) deleteCatModal.style.display = "none";
};

/* ================== Logout ================== */
logoutBtn?.addEventListener("click", async () => {
    await auth.signOut();
    window.location.href = "login.html";
});