/* =========================================
   Q CEL15 STORE — app.js
   ========================================= */

// ===================== CONFIGURAÇÃO ADMIN =====================
// ⚠️ MUDE AQUI O SEU UTILIZADOR E PALAVRA-PASSE DE ADMINISTRADOR
const ADMIN_CREDENTIALS = {
  username: "QUIMCELINO",
  password: "quimcelino"
};

// ===================== ESTADO =====================
let isAdmin = false;
let editingProductId = null;

// ===================== PRODUTOS (dados iniciais) =====================
let products = JSON.parse(localStorage.getItem("qcel15_products")) || [
  {
    id: 1,
    nome: "Huawei PSmart 2021",
    categoria: "telemóveis",
    preco: 3500,
    precoOld: 5500,
    descricao: "Ecrã Super AMOLED 6.5\", 4GB RAM, 128GB armazenamento,bateria 5000mAh.",
    emoji: "📱",
    stock: "disponivel"
  },
  {
    id: 2,
    nome: "iPhone 13 (Recondicionado)",
    categoria: "telemóveis",
    preco: 38000,
    precoOld: 45000,
    descricao: "iPhone 13 em excelente estado. Ecrã OLED 6.1\", chip A15 Bionic, câmara dupla 12MP, bateria 3227mAh.",
    emoji: "🍎",
    stock: "disponivel"
  },
  {
    id: 3,
    nome: "Auriculares Bluetooth TWS",
    categoria: "acessórios",
    preco: 600,
    precoOld: 800,
    descricao: "Auriculares sem fios com cancelamento de ruído, bateria de 30h, resistente a água IPX5.",
    emoji: "🎧",
    stock: "disponivel"
  },
  {
    id: 4,
    nome: "Carregador Rápido 65W",
    categoria: "acessórios",
    preco: 950,
    precoOld: null,
    descricao: "Carregador rápido 65W com cabo USB-C. Compatível com a maioria dos smartphones Android.",
    emoji: "⚡",
    stock: "disponivel"
  },
  {
    id: 5,
    nome: "Roupas",
    categoria: "Roupas",
    preco: 18500,
    precoOld: 22000,
    descricao: "Ecrã LCD 10.5\", 3GB RAM, 32GB armazenamento, bateria 7040mAh. Perfeito para trabalho e lazer.",
    emoji: "👚",
    stock: "encomenda"
  },
  {
    id: 6,
    nome: "Power Bank 20000mAh",
    categoria: "outros",
    preco: 2200,
    precoOld: 3000,
    descricao: "Bateria portátil com 20000mAh, 2 portas USB + 1 USB-C, suporte a carga rápida 22.5W.",
    emoji: "🔋",
    stock: "disponivel"
  },
  {
    id: 7,
    nome: "Câmara de Segurança WiFi",
    categoria: "outros",
    preco: 3500,
    precoOld: null,
    descricao: "Câmara IP 1080p, visão nocturna, detecção de movimento, acesso remoto via app.",
    emoji: "📷",
    stock: "esgotado"
  },
  {
    id: 8,
    nome: "Capa Protectora Universal",
    categoria: "acessórios",
    preco: 350,
    precoOld: 500,
    descricao: "Capa anti-choque para vários modelos. Material silicone premium. Disponível em várias cores.",
    emoji: "🛡️",
    stock: "disponivel"
  }
];

// ===================== NAVEGAÇÃO =====================
function showPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById("page-" + page).classList.add("active");

  document.querySelectorAll(".nav-link[data-page]").forEach(l => l.classList.remove("active"));
  const link = document.querySelector(`.nav-link[data-page="${page}"]`);
  if (link) link.classList.add("active");

  if (page === "produtos") renderProducts("todos");
  closeMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===================== MENU MOBILE =====================
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}
function closeMenu() {
  document.getElementById("navLinks").classList.remove("open");
}

// ===================== NAVBAR SCROLL =====================
window.addEventListener("scroll", () => {
  const nb = document.getElementById("navbar");
  nb.classList.toggle("scrolled", window.scrollY > 20);
});

// ===================== LOGIN =====================
function openLogin() {
  if (isAdmin) { showPage("produtos"); return; }
  document.getElementById("loginModal").classList.add("open");
  closeMenu();
}
function closeLogin() {
  document.getElementById("loginModal").classList.remove("open");
  document.getElementById("loginError").classList.remove("visible");
  document.getElementById("adminUser").value = "";
  document.getElementById("adminPass").value = "";
}
function closeLoginOutside(e) {
  if (e.target === document.getElementById("loginModal")) closeLogin();
}

function doLogin() {
  const u = document.getElementById("adminUser").value.trim();
  const p = document.getElementById("adminPass").value;
  if (u === ADMIN_CREDENTIALS.username && p === ADMIN_CREDENTIALS.password) {
    isAdmin = true;
    closeLogin();
    showPage("produtos");
    document.getElementById("adminToolbar").classList.add("visible");
    showToast("✅ Bem-vindo, Administrador!", "success");
  } else {
    document.getElementById("loginError").classList.add("visible");
    document.getElementById("adminPass").value = "";
  }
}

function logout() {
  isAdmin = false;
  document.getElementById("adminToolbar").classList.remove("visible");
  renderProducts("todos");
  showToast("Sessão terminada.", "");
}

function togglePass() {
  const inp = document.getElementById("adminPass");
  const icon = document.getElementById("eyeIcon");
  if (inp.type === "password") {
    inp.type = "text";
    icon.className = "fa fa-eye-slash";
  } else {
    inp.type = "password";
    icon.className = "fa fa-eye";
  }
}

// ===================== PRODUTOS — RENDERIZAÇÃO =====================
let currentFilter = "todos";

function filterProducts(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderProducts(cat);
}

function renderProducts(cat) {
  const grid = document.getElementById("productsGrid");
  const filtered = cat === "todos" ? products : products.filter(p => p.categoria === cat);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <i class="fa fa-box-open"></i>
        <p>Nenhum artigo encontrado nesta categoria.</p>
        ${isAdmin ? `<button class="btn-primary" style="margin-top:1.5rem" onclick="openAddProduct()"><i class="fa fa-plus"></i> Adicionar Artigo</button>` : ""}
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => productCard(p)).join("");
}

function productCard(p) {
  const badgeClass = { disponivel: "badge-disponivel", esgotado: "badge-esgotado", encomenda: "badge-encomenda" }[p.stock];
  const badgeText  = { disponivel: "✅ Disponível", esgotado: "❌ Esgotado", encomenda: "📦 Por Encomenda" }[p.stock];
  const oldPrice   = p.precoOld ? `<span class="product-price-old">${formatMZN(p.precoOld)}</span>` : "";
  const adminBtns  = isAdmin
    ? `<button class="btn-edit-prod" onclick="event.stopPropagation(); openEditProduct(${p.id})"><i class="fa fa-pen"></i></button>
       <button class="btn-delete-prod" onclick="event.stopPropagation(); deleteProduct(${p.id})"><i class="fa fa-trash"></i></button>`
    : "";

  return `
    <div class="product-card" onclick="openDetail(${p.id})">
      <span class="product-badge ${badgeClass}">${badgeText}</span>
      <div class="product-img">${p.emoji}</div>
      <div class="product-body">
        <div class="product-category">${p.categoria}</div>
        <div class="product-name">${p.nome}</div>
        <div class="product-desc">${p.descricao}</div>
        <div class="product-price-row">
          <span class="product-price">${formatMZN(p.preco)}</span>
          ${oldPrice}
        </div>
        <div class="product-actions">
          <button class="btn-detail" onclick="event.stopPropagation(); openDetail(${p.id})">Ver Detalhes</button>
          ${adminBtns}
        </div>
      </div>
    </div>`;
}

// ===================== DETALHE PRODUTO =====================
function openDetail(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const oldPriceHTML = p.precoOld ? `<div class="detail-old">Antes: ${formatMZN(p.precoOld)}</div>` : "";
  const badgeClass   = { disponivel: "badge-disponivel", esgotado: "badge-esgotado", encomenda: "badge-encomenda" }[p.stock];
  const badgeText    = { disponivel: "✅ Disponível em Stock", esgotado: "❌ Esgotado", encomenda: "📦 Disponível por Encomenda" }[p.stock];

  document.getElementById("detailContent").innerHTML = `
    <div class="detail-emoji">${p.emoji}</div>
    <div class="detail-cat">${p.categoria}</div>
    <div class="detail-name">${p.nome}</div>
    <div class="detail-price">${formatMZN(p.preco)}</div>
    ${oldPriceHTML}
    <div class="detail-stock"><span class="product-badge ${badgeClass}">${badgeText}</span></div>
    <p class="detail-desc">${p.descricao}</p>
    <button class="btn-primary detail-order" onclick="orderProduct('${p.nome}')">
      <i class="fa fa-cart-shopping"></i> Encomendar via WhatsApp
    </button>
  `;
  document.getElementById("detailModal").classList.add("open");
}

function closeDetailModal()   { document.getElementById("detailModal").classList.remove("open"); }
function closeDetailOutside(e){ if (e.target === document.getElementById("detailModal")) closeDetailModal(); }

function orderProduct(nome) {
  const num = "258840000000"; // ← Coloque aqui o seu número WhatsApp (sem espaços, com código do país)
  const msg = encodeURIComponent(`Olá! Tenho interesse no produto: *${nome}*. Qual é a disponibilidade?`);
  window.open(`https://wa.me/${num}?text=${msg}`, "_blank");
}

// ===================== ADD / EDIT PRODUTO =====================
function openAddProduct() {
  if (!isAdmin) return;
  editingProductId = null;
  document.getElementById("productModalTitle").textContent = "Adicionar Artigo";
  clearProductForm();
  document.getElementById("productModal").classList.add("open");
}

function openEditProduct(id) {
  if (!isAdmin) return;
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingProductId = id;
  document.getElementById("productModalTitle").textContent = "Editar Artigo";
  document.getElementById("pNome").value      = p.nome;
  document.getElementById("pCategoria").value = p.categoria;
  document.getElementById("pPreco").value     = p.preco;
  document.getElementById("pPrecoOld").value  = p.precoOld || "";
  document.getElementById("pDesc").value      = p.descricao;
  document.getElementById("pEmoji").value     = p.emoji;
  document.getElementById("pStock").value     = p.stock;
  document.getElementById("productModal").classList.add("open");
}

function closeProductModal()    { document.getElementById("productModal").classList.remove("open"); clearProductForm(); }
function closeProductOutside(e) { if (e.target === document.getElementById("productModal")) closeProductModal(); }

function clearProductForm() {
  ["pNome","pPreco","pPrecoOld","pDesc","pEmoji"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("pCategoria").value = "telemóveis";
  document.getElementById("pStock").value     = "disponivel";
}

function saveProduct() {
  const nome     = document.getElementById("pNome").value.trim();
  const preco    = parseFloat(document.getElementById("pPreco").value);
  const precoOld = parseFloat(document.getElementById("pPrecoOld").value) || null;
  const descricao= document.getElementById("pDesc").value.trim();
  const emoji    = document.getElementById("pEmoji").value.trim() || "📦";
  const categoria= document.getElementById("pCategoria").value;
  const stock    = document.getElementById("pStock").value;

  if (!nome || isNaN(preco) || preco <= 0) {
    showToast("⚠️ Preencha o nome e o preço correctamente.", "error");
    return;
  }

  if (editingProductId !== null) {
    const idx = products.findIndex(p => p.id === editingProductId);
    if (idx !== -1) {
      products[idx] = { ...products[idx], nome, categoria, preco, precoOld, descricao, emoji, stock };
      showToast("✅ Artigo actualizado com sucesso!", "success");
    }
  } else {
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    products.push({ id: newId, nome, categoria, preco, precoOld, descricao, emoji, stock });
    showToast("✅ Artigo adicionado com sucesso!", "success");
  }

  saveProducts();
  closeProductModal();
  renderProducts(currentFilter);
}

function deleteProduct(id) {
  if (!isAdmin) return;
  if (!confirm("Tem a certeza que quer apagar este artigo?")) return;
  products = products.filter(p => p.id !== id);
  saveProducts();
  renderProducts(currentFilter);
  showToast("🗑️ Artigo eliminado.", "");
}

function saveProducts() {
  localStorage.setItem("qcel15_products", JSON.stringify(products));
}

// ===================== UTILITÁRIOS =====================
function formatMZN(n) {
  return "MZN " + Number(n).toLocaleString("pt-MZ");
}

function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show" + (type ? " " + type : "");
  setTimeout(() => { t.className = "toast"; }, 3200);
}

// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", () => {
  showPage("home");
});
