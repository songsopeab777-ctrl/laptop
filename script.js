// ================== SLIDE ==================
let index = 0;
const radios = document.querySelectorAll('input[name="slide"]');

function autoSlide() {
  radios[index].checked = true;
  index++;
  if (index >= radios.length) index = 0;
}
setInterval(autoSlide, 2500);

// <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<


/* Helper */
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

/* Elements */
const searchBox = $("#searchBox");
const popup = $("#popup");
const popupBody = $("#popup-body");
const closePopup = $("#closePopup");
const cartIcon = $(".cart");
const container = $(".Container");

/* CART */
const CART_KEY = "my_shop_cart_v1";
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartBadge();
  renderCartPanel();
}

function renderCartBadge() {
  let badge = $(".cart-badge", cartIcon);
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "cart-badge";
    cartIcon.appendChild(badge);
  }
  badge.textContent = cart.length;
  badge.style.display = cart.length ? "inline-block" : "none";
}

let cartPanel = document.createElement("div");
cartPanel.className = "cart-panel";
cartPanel.innerHTML = `
    <div class="cart-list"></div>
    <div style="border-top:1px solid #ddd;margin-top:10px;padding-top:10px">
        <strong>Total: </strong><span class="cart-total">$0.00</span>
    </div>
`;
cartIcon.appendChild(cartPanel);

function renderCartPanel() {
  const list = cartPanel.querySelector(".cart-list");
  list.innerHTML = "";
  if (!cart.length) {
    list.innerHTML = "<p>No items</p>";
  }
  cart.forEach((it, i) => {
    list.innerHTML += `
      <div class="cart-item">
        <img src="${it.image}" width="50">
        <span>${it.title}</span>
        <span>${formatPrice(it.price)}</span>
        <span class="remove" data-i="${i}" style="cursor:pointer;color:red">✕</span>
      </div>
    `;
  });

  cartPanel.querySelector(".cart-total").textContent = formatPrice(
    cart.reduce((sum, it) => sum + it.price, 0)
  );
}

function formatPrice(n) {
  n = Number(String(n).replace(/[^0-9.]/g, "")) || 0;
  return "$" + n.toLocaleString();
}

function addToCart(item) {
  cart.push(item);
  saveCart();
  animateCart();
}

function animateCart() {
  cartIcon.animate(
    [
      { transform: "translateY(0)" },
      { transform: "translateY(-10px)" },
      { transform: "translateY(0)" },
    ],
    { duration: 300 }
  );
}

/* ===============  A. WISHLIST (❤️)  =============== */
let wishlist = JSON.parse(localStorage.getItem("my_wishlist_v1") || "[]");

function saveWishlist() {
  localStorage.setItem("my_wishlist_v1", JSON.stringify(wishlist));
}

function toggleWishlist(item) {
  let exist = wishlist.find((p) => p.title === item.title);
  if (exist) {
    wishlist = wishlist.filter((p) => p.title !== item.title);
    alert("Removed from wishlist!");
  } else {
    wishlist.push(item);
    alert("Added to wishlist!");
  }
  saveWishlist();
}

/* ===============  B. COMPARE (📊)  =============== */
let compare = JSON.parse(localStorage.getItem("my_compare_v1") || "[]");

function saveCompare() {
  localStorage.setItem("my_compare_v1", JSON.stringify(compare));
}

function addToCompare(item) {
  if (compare.find((p) => p.title === item.title)) {
    alert("Already in compare list!");
    return;
  }
  compare.push(item);
  saveCompare();
  alert("Added to compare list!");
}

/* ===============  C. QUICK VIEW (👁)  =============== */
function openQuickView(item) {
  popup.dataset.title = item.title;
  popup.dataset.image = item.image;
  popup.dataset.price = item.price;
  popup.dataset.spec = item.spec;

  popupBody.innerHTML = `
      <img src="${item.image}" width="100">
      <h3>${item.title}</h3>
      <p>${formatPrice(item.price)}</p>
      <p>${item.spec}</p>
      <div class="popup-buttons">
        <button id="popupBuyBtn" class="buy">Buy Now</button>
      </div>
  `;

  popup.style.display = "flex";
}

/* BOX + POPUP + ICON EVENTS */
let boxes = $$(".box");

boxes.forEach((box) => {

  /* PRODUCT DATA */
  const title = box.querySelector(".Product p")?.textContent || "";
  const img = box.querySelector("img")?.src || "";
  const price = Number((box.querySelector(".price span")?.textContent || "").replace(/\D/g, ""));
  const spec = box.querySelector(".spec")?.textContent || "";

  const product = { title, image: img, price, spec };

  /* A ❤️ Wishlist */
 /* A ❤️ Wishlist */
/* A ❤️ Wishlist (outline ↔ solid) */
const heart = box.querySelector(".fa-heart");
if (heart) {
  heart.addEventListener("click", (e) => {
    e.stopPropagation();

    // Toggle outline ↔ solid
    heart.classList.toggle("fa-regular");
    heart.classList.toggle("fa-solid");

    // Toggle color
    heart.classList.toggle("active");
  });
}


  /* B 📊 Compare */
  const chart = box.querySelector(".fa-chart-simple");
  if (chart) {
    chart.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCompare(product);
    });
  }

  /* C 👁 Quick View */
  const eye = box.querySelector(".fa-eye");
  if (eye) {
    eye.addEventListener("click", (e) => {
      e.stopPropagation();
      openQuickView(product);
    });
  }

  /* CLICK BOX → VIEW POPUP */
  box.addEventListener("click", (e) => {
    if (e.target.closest(".btn-cart")) return;

    openQuickView(product);
  });

  /* ADD TO CART BUTTON */
  const btn = box.querySelector(".add.cart");
  if (btn) {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(product);
    });
  }
});

/* Popup buttons */
popupBody.addEventListener("click", (e) => {

  // BUY NOW
  if (e.target.id === "popupBuyBtn") {
    const item = {
      title: popup.dataset.title,
      image: popup.dataset.image,
      price: Number(popup.dataset.price.replace(/\D/g, "")),
      spec: popup.dataset.spec,
    };

    addToCart(item);
    popup.style.display = "none";
  }
});

/* Popup close */
closePopup.onclick = () => (popup.style.display = "none");
popup.onclick = (e) => e.target === popup && (popup.style.display = "none");

/* Cart toggle */
cartIcon.onclick = (e) => {
  e.stopPropagation();
  cartPanel.style.display =
    cartPanel.style.display === "block" ? "none" : "block";
};

document.onclick = () => (cartPanel.style.display = "none");

/* Remove from cart */
/* Remove from cart */
cartPanel.addEventListener("click", (e) => {

  if (e.target.classList.contains("remove")) {

    e.stopPropagation(); // ← IMPORTANT: កុំឲទៅដល់ document.onclick

    cart.splice(Number(e.target.dataset.i), 1);
    saveCart();

    // បើ cart អស់ទាំងស្រុង
    if (cart.length === 0) {
      setTimeout(() => {
        cartPanel.style.display = "none";
        
      }, 200);
    }
  }
});

/* SEARCH */
if (searchBox) {
  searchBox.addEventListener("input", (e) => {
    let q = e.target.value.toLowerCase();
    boxes.forEach((box) => {
      let t = box.textContent.toLowerCase();
      box.classList.toggle("hidden", !t.includes(q));
    });
  });
}

/* INIT */
saveCart();

