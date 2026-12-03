const API_URL = "http://localhost:3000/productos";

// Elementos del DOM
const loginSection = document.getElementById("login-section");
const appSection = document.getElementById("app-section");
const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");
const welcomeUser = document.getElementById("welcome-user");
const logoutButton = document.getElementById("logout-button");

const btnOpenForm = document.getElementById("btn-open-form");
const crudPanel = document.getElementById("crud-panel");
const formTitle = document.getElementById("form-title");
const productForm = document.getElementById("product-form");
const crudError = document.getElementById("crud-error");
const btnCancelForm = document.getElementById("btn-cancel-form");
const productsGrid = document.getElementById("products-grid");

// 1. MANEJO DE LOGIN
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();

  if (!user || !pass) {
    mostrarErrorLogin("Epic sadface: Usuario y contraseña requeridos");
    return;
  }

  if (user === "locked_out_user") {
    mostrarErrorLogin("Epic sadface: Este usuario ha sido bloqueado.");
    return;
  }

  if (user === "standard_user" && pass === "secret_sauce") {
    loginError.classList.add("hidden");
    sessionStorage.setItem("qa_user", user);
    iniciarApp(user);
  } else {
    mostrarErrorLogin("Epic sadface: Usuario o contraseña incorrectos.");
  }
});

function mostrarErrorLogin(mensaje) {
  loginError.textContent = mensaje;
  loginError.classList.remove("hidden");
}

function iniciarApp(user) {
  loginSection.classList.add("hidden");
  appSection.classList.remove("hidden");
  welcomeUser.textContent = `Hola, ${user}`;
  cargarProductos();
}

logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem("qa_user");
  appSection.classList.add("hidden");
  loginSection.classList.remove("hidden");
  loginForm.reset();
});

// Mantener sesión si recarga
const savedUser = sessionStorage.getItem("qa_user");
if (savedUser) {
  iniciarApp(savedUser);
}

// 2. CRUD DE PRODUCTOS (CONECTADO A API REST)
async function cargarProductos() {
  try {
    const res = await fetch(API_URL);
    const productos = await res.json();
    renderProductos(productos);
  } catch (err) {
    productsGrid.innerHTML = `<p style="color:red;">No se pudo conectar con la API (${API_URL}). Asegúrate de iniciar JSON Server.</p>`;
  }
}

function renderProductos(productos) {
  productsGrid.innerHTML = "";
  productos.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <h3 class="product-title">${p.nombre}</h3>
        <p class="product-desc">${p.descripcion || "Sin descripción"}</p>
      </div>
      <div>
        <div class="product-meta">
          <span class="product-price">$${Number(p.precio).toFixed(2)}</span>
          <span>Stock: ${p.stock}</span>
        </div>
        <div class="product-actions">
          <button class="btn-secondary btn-edit" data-id="${p.id}">Editar</button>
          <button class="btn-danger btn-delete" data-id="${p.id}">Eliminar</button>
        </div>
      </div>
    `;
    productsGrid.appendChild(card);
  });

  // Eventos Editar y Eliminar
  document.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => prepararEdicion(btn.dataset.id));
  });

  document.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => eliminarProducto(btn.dataset.id));
  });
}

btnOpenForm.addEventListener("click", () => {
  productForm.reset();
  document.getElementById("prod-id").value = "";
  formTitle.textContent = "Registrar Producto";
  crudError.classList.add("hidden");
  crudPanel.classList.remove("hidden");
});

btnCancelForm.addEventListener("click", () => {
  crudPanel.classList.add("hidden");
});

// Crear (POST) o Actualizar (PUT)
productForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("prod-id").value;
  const nombre = document.getElementById("prod-nombre").value.trim();
  const precio = parseFloat(document.getElementById("prod-precio").value);
  const stock = parseInt(document.getElementById("prod-stock").value, 10);
  const descripcion = document.getElementById("prod-desc").value.trim();

  // Validaciones de límites
  if (!nombre || isNaN(precio) || isNaN(stock)) {
    mostrarErrorCrud("Nombre, precio y stock son obligatorios.");
    return;
  }
  if (precio <= 0 || precio > 10000) {
    mostrarErrorCrud("El precio debe estar entre 0.01 y 10000.");
    return;
  }
  if (stock < 0 || stock > 500) {
    mostrarErrorCrud("El stock debe estar entre 0 y 500.");
    return;
  }

  crudError.classList.add("hidden");
  const payload = { nombre, precio, stock, descripcion };

  if (id) {
    // PUT
    await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload })
    });
  } else {
    // POST
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  }

  crudPanel.classList.add("hidden");
  cargarProductos();
});

async function prepararEdicion(id) {
  const res = await fetch(`${API_URL}/${id}`);
  const p = await res.json();
  document.getElementById("prod-id").value = p.id;
  document.getElementById("prod-nombre").value = p.nombre;
  document.getElementById("prod-precio").value = p.precio;
  document.getElementById("prod-stock").value = p.stock;
  document.getElementById("prod-desc").value = p.descripcion || "";
  formTitle.textContent = `Editar Producto #${p.id}`;
  crudError.classList.add("hidden");
  crudPanel.classList.remove("hidden");
}

async function eliminarProducto(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  cargarProductos();
}

function mostrarErrorCrud(msg) {
  crudError.textContent = msg;
  crudError.classList.remove("hidden");
}
