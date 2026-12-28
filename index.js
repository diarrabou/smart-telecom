const products = [
    {
        id: 1,
        name: "Smartphone Android 128 Go",
        category: "Telephones",
        price: 89000,
        icon: "PH",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=85",
        description: "Grand ecran, double SIM, batterie longue duree et stockage 128 Go."
    },
    {
        id: 2,
        name: "iPhone reconditionne",
        category: "Telephones",
        price: 165000,
        icon: "IP",
        image: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=85",
        description: "Telephone verifie, debloque tout operateur et pret a utiliser."
    },
    {
        id: 3,
        name: "Chargeur rapide USB-C",
        category: "Accessoires",
        price: 8500,
        icon: "CH",
        image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=85",
        description: "Charge rapide compatible avec la plupart des smartphones recents."
    },
    {
        id: 4,
        name: "Ecouteurs Bluetooth",
        category: "Accessoires",
        price: 14500,
        icon: "BT",
        image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=85",
        description: "Son clair, boitier compact et autonomie adaptee au quotidien."
    },
    {
        id: 5,
        name: "Coque antichoc",
        category: "Accessoires",
        price: 5000,
        icon: "CK",
        image: "https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=800&q=85",
        description: "Protection solide contre les chocs, rayures et petites chutes."
    },
    {
        id: 6,
        name: "Remplacement ecran",
        category: "Reparation",
        price: 30000,
        icon: "RP",
        image: "https://images.unsplash.com/photo-1580983218765-f663bec07b37?auto=format&fit=crop&w=800&q=85",
        description: "Diagnostic inclus, pose propre et test complet apres reparation."
    },
    {
        id: 7,
        name: "Forfait internet 30 jours",
        category: "Forfaits",
        price: 10000,
        icon: "4G",
        image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?auto=format&fit=crop&w=800&q=85",
        description: "Pack internet mensuel pour rester connecte sans depenser trop."
    },
    {
        id: 8,
        name: "Power bank 20 000 mAh",
        category: "Accessoires",
        price: 18000,
        icon: "PB",
        image: "images/16images.jpg",
        description: "Batterie externe puissante pour charger votre telephone partout."
    }
];

const productGrid = document.querySelector("#productGrid");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const categoryButtons = document.querySelectorAll(".categoryBtn");
const cartBtn = document.querySelector("#cartBtn");
const cartDrawer = document.querySelector("#cartDrawer");
const closeCartBtn = document.querySelector("#closeCartBtn");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutBtn = document.querySelector("#checkoutBtn");
const menuBtn = document.querySelector("#menuBtn");
const mainNav = document.querySelector("#mainNav");
const menuOverlay = document.querySelector("#menuOverlay");
const themeBtn = document.querySelector("#themeBtn");
const contactForm = document.querySelector("#contactForm");

const cart = new Map();
let activeCategory = "Tous";

const formatPrice = (price) => `${price.toLocaleString("fr-FR")} FCFA`;

function saveCart() {
    const data = [...cart.entries()].map(([id, item]) => [id, item.quantity]);
    localStorage.setItem("smartTelecomCart", JSON.stringify(data));
}

function loadCart() {
    const storedCart = JSON.parse(localStorage.getItem("smartTelecomCart") || "[]");

    storedCart.forEach(([id, quantity]) => {
        const product = products.find((item) => item.id === Number(id));

        if (product && quantity > 0) {
            cart.set(product.id, { product, quantity });
        }
    });
}

function renderProducts() {
    if (!productGrid) return;

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const visibleProducts = products.filter((product) => {
        const matchesCategory = activeCategory === "Tous" || product.category === activeCategory;
        const matchesSearch = `${product.name} ${product.category} ${product.description}`
            .toLowerCase()
            .includes(query);

        return matchesCategory && matchesSearch;
    });

    productGrid.innerHTML = visibleProducts.map((product) => `
        <article class="productCard">
            <div class="productVisual">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <span aria-hidden="true">${product.icon}</span>
            </div>
            <div class="productBody">
                <div class="productMeta">
                    <span>${product.category}</span>
                    <span>Disponible</span>
                </div>
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="priceRow">
                    <span class="price">${formatPrice(product.price)}</span>
                    <button class="addToCart" type="button" data-id="${product.id}">Ajouter</button>
                </div>
            </div>
        </article>
    `).join("");

    if (emptyState) {
        emptyState.hidden = visibleProducts.length > 0;
    }
}

function addToCart(productId) {
    const product = products.find((item) => item.id === productId);

    if (!product) return;

    const quantity = cart.get(productId)?.quantity || 0;

    cart.set(productId, {
        product,
        quantity: quantity + 1
    });

    saveCart();
    renderCart();
    cartDrawer?.classList.add("open");
}

function updateCartQuantity(productId, change) {
    const item = cart.get(productId);

    if (!item) return;

    const nextQuantity = item.quantity + change;

    if (nextQuantity <= 0) {
        cart.delete(productId);
    } else {
        cart.set(productId, {
            ...item,
            quantity: nextQuantity
        });
    }

    saveCart();
    renderCart();
}

function renderCart() {
    if (!cartItems || !cartCount || !cartTotal) return;

    const items = [...cart.values()];
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatPrice(totalPrice);

    if (items.length === 0) {
        cartItems.innerHTML = `<p class="emptyState">Votre panier est vide.</p>`;
        return;
    }

    cartItems.innerHTML = items.map(({ product, quantity }) => `
        <div class="cartItem">
            <span class="cartItemIcon">${product.icon}</span>
            <div>
                <h3>${product.name}</h3>
                <p>${formatPrice(product.price)} x ${quantity}</p>
            </div>
            <div class="cartQty">
                <button type="button" data-action="decrease" data-id="${product.id}">-</button>
                <strong>${quantity}</strong>
                <button type="button" data-action="increase" data-id="${product.id}">+</button>
            </div>
        </div>
    `).join("");
}

function closeMenu() {
    mainNav?.classList.remove("open");
    menuOverlay?.classList.remove("open");
}

productGrid?.addEventListener("click", (event) => {
    const button = event.target.closest(".addToCart");

    if (button) {
        addToCart(Number(button.dataset.id));
    }
});

cartItems?.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) return;

    const change = button.dataset.action === "increase" ? 1 : -1;
    updateCartQuantity(Number(button.dataset.id), change);
});

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        categoryButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        activeCategory = button.dataset.category;
        renderProducts();
    });
});

searchInput?.addEventListener("input", renderProducts);

cartBtn?.addEventListener("click", () => {
    cartDrawer?.classList.add("open");
});

closeCartBtn?.addEventListener("click", () => {
    cartDrawer?.classList.remove("open");
});

checkoutBtn?.addEventListener("click", () => {
    if (cart.size === 0) {
        alert("Votre panier est vide.");
        return;
    }

    const order = [...cart.values()]
        .map(({ product, quantity }) => `${quantity} x ${product.name}`)
        .join(", ");

    alert(`Commande Smart-Telecom preparee : ${order}`);
});

menuBtn?.addEventListener("click", () => {
    mainNav?.classList.toggle("open");
    menuOverlay?.classList.toggle("open");
});

menuOverlay?.addEventListener("click", closeMenu);

mainNav?.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
        closeMenu();
    }
});

themeBtn?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("smartTelecomTheme", document.body.classList.contains("dark") ? "dark" : "light");
    themeBtn.textContent = document.body.classList.contains("dark") ? "Mode clair" : "Mode sombre";
});

contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    alert("Merci ! Smart-Telecom a bien recu votre message.");
    contactForm.reset();
});

loadCart();

if (localStorage.getItem("smartTelecomTheme") === "dark") {
    document.body.classList.add("dark");
    if (themeBtn) themeBtn.textContent = "Mode clair";
}

document.querySelectorAll(".hero, .quickCard, .pageHero, .shopTools, .catalog, .services, .contact, #mainFooter")
    .forEach((element) => element.classList.add("reveal"));

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

renderProducts();
renderCart();
