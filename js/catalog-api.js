"use strict";

const DATA_URL = "data/products.json";

const catalogStatus = document.querySelector("#catalog-status");
const produkGrid = document.querySelector("#produk-dinamis");
const produkRingkasan = document.querySelector("#produk-ringkasan");
const produkUnggulan = document.querySelector("#produk-unggulan");
const tombolFilter = document.querySelectorAll("[data-filter]");

let products = [];
let activeCategory = "Semua";

function formatRupiah(value) {
  return `Rp${new Intl.NumberFormat("id-ID").format(value)}`;
}

function getStockStatus(stock) {
  if (stock === 0) {
    return {
      label: "Habis",
      className: "empty"
    };
  }

  if (stock <= 5) {
    return {
      label: `Stok terbatas (${stock})`,
      className: "warning"
    };
  }

  return {
    label: "Tersedia",
    className: "tersedia"
  };
}

function setStatus(state, message) {
  catalogStatus.className = "catalog-status";

  if (state) {
    catalogStatus.classList.add(state);
  }

  catalogStatus.textContent = message;
}

function isValidProduct(product) {
  return (
    product !== null &&
    typeof product === "object" &&
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.category === "string" &&
    typeof product.price === "number" &&
    Number.isFinite(product.price) &&
    typeof product.stock === "number" &&
    Number.isInteger(product.stock) &&
    product.stock >= 0 &&
    typeof product.featured === "boolean" &&
    typeof product.description === "string"
  );
}

function createProductCard(product) {
  const stockStatus = getStockStatus(product.stock);

  const card = document.createElement("article");

  card.className = "js-product-card";

  if (product.featured) {
    card.classList.add("is-unggulan");
  }

  const category = document.createElement("p");
  category.className = "js-product-kategori";
  category.textContent = product.category;

  const title = document.createElement("h3");
  title.textContent = product.name;

  const description = document.createElement("p");
  description.className = "js-product-deskripsi";
  description.textContent = product.description;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = formatRupiah(product.price);

  const stock = document.createElement("span");
  stock.className = `stock-badge ${stockStatus.className}`;
  stock.textContent = stockStatus.label;

  const featured = document.createElement("p");
  featured.className = "js-product-unggulan";
  featured.textContent = product.featured
    ? "Produk unggulan"
    : "Produk reguler";

  const action = document.createElement("p");
  action.className = "js-product-aksi";
  action.textContent = product.stock > 0
    ? "Siap dipesan"
    : "Hubungi admin";

  card.append(
    category,
    title,
    description,
    price,
    stock,
    featured,
    action
  );

  return card;
}

function createEmptyState() {
  const empty = document.createElement("p");

  empty.className = "empty-state";

  if (products.length === 0) {
    empty.textContent =
      "Belum ada produk yang tersedia.";
  } else {
    empty.textContent =
      `Belum ada produk pada kategori ${activeCategory}.`;
  }

  return empty;
}

function updateCatalogInfo(items) {
  produkRingkasan.textContent =
    `${items.length} dari ${products.length} produk ditampilkan.`;

  const featuredProducts = products.filter(
    (product) => product.featured
  );

  produkUnggulan.textContent =
    featuredProducts.length > 0
      ? `Produk unggulan: ${featuredProducts
        .map((product) => product.name)
        .join(", ")}`
      : "Belum ada produk unggulan.";
}

function renderProducts(items) {
  produkGrid.replaceChildren();

  updateCatalogInfo(items);

  if (items.length === 0) {
    produkGrid.append(createEmptyState());

    if (products.length === 0) {
      setStatus(
        "success",
        "Request berhasil, tetapi data produk kosong."
      );
    } else {
      setStatus(
        "success",
        `Tidak ada produk pada kategori ${activeCategory}.`
      );
    }

    return;
  }

  items.forEach((product) => {
    produkGrid.append(createProductCard(product));
  });

  setStatus(
    "success",
    `${items.length} produk berhasil ditampilkan.`
  );
}

function applyFilter(category) {
  activeCategory = category;

  const filteredProducts =
    category === "Semua"
      ? products
      : products.filter(
        (product) => product.category === category
      );

  renderProducts(filteredProducts);
}

async function loadProducts() {
  try {
    setStatus("loading", "Memuat data produk...");
    produkGrid.setAttribute("aria-busy", "true");
    const response = await fetch(DATA_URL);

    if (!response.ok) {
      throw new Error(`HTTP status ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || !data.every(isValidProduct)) {
      throw new Error("Format JSON produk tidak valid.");
    }

    products = data;
    console.table(products);
    applyFilter(activeCategory);
  } catch (error) {
    produkGrid.replaceChildren();
    
    produkRingkasan.textContent =
      "Data katalog belum dapat ditampilkan.";
    produkUnggulan.textContent =
      "Informasi produk unggulan belum tersedia.";

    setStatus("error", `Gagal memuat produk: ${error.message}`);

    console.error(
      "Gagal memuat katalog produk:",
      error
    );

  } finally {
    produkGrid.setAttribute("aria-busy", "false");
  }
}


function initFilters() {
  tombolFilter.forEach((button) => {
    button.addEventListener("click", (event) => {
      const selectedButton = event.currentTarget;

      const category =
        selectedButton.dataset.filter ?? "Semua";

      tombolFilter.forEach((item) => {
        item.classList.remove("is-active");

        item.setAttribute(
          "aria-pressed",
          "false"
        );
      });

      selectedButton.classList.add("is-active");

      selectedButton.setAttribute(
        "aria-pressed",
        "true"
      );

      applyFilter(category);
    });
  });
}

if (
  !catalogStatus ||
  !produkGrid ||
  !produkRingkasan ||
  !produkUnggulan
) {
  console.error(
    "Elemen katalog P13 tidak lengkap. Periksa produk.html."
  );
} else {
  initFilters();
  loadProducts();
}