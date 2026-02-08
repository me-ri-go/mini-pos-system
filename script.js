// ---------- 商品マスター ----------
let productMaster = JSON.parse(localStorage.getItem("productMaster") || "{}");

// ---------- 初期表示 ----------
window.addEventListener("load", () => {
  loadData();
  updateAllSelectOptions();
});

// ---------- 商品マスター登録 ----------
function addMasterProduct() {
  const name = document.getElementById("newProductName").value.trim();
  const price = Number(document.getElementById("newProductPrice").value);

  if (!name || price <= 0) {
    alert("商品名と単価を正しく入力してください");
    return;
  }

  productMaster[name] = price;
  localStorage.setItem("productMaster", JSON.stringify(productMaster));

  updateAllSelectOptions();

  document.getElementById("newProductName").value = "";
  document.getElementById("newProductPrice").value = "";
}

// ---------- 行追加 ----------
function addRow(data = { product: "", price: 0, qty: 0 }) {
  const tbody = document.querySelector("#productTable tbody");
  const row = document.createElement("tr");

  row.innerHTML = `
    <td>
      <select class="product-select" onchange="setPrice(this)">
        <option value="">選択</option>
      </select>
    </td>
    <td><input type="number" value="${data.price}" min="0" onchange="updateTotal(this)"></td>
    <td>
      <button onclick="changeQty(this, -1)">−</button>
      <input type="number" value="${data.qty}" min="0" onchange="updateTotal(this)">
      <button onclick="changeQty(this, 1)">＋</button>
    </td>
    <td class="subtotal">0</td>
    <td><button onclick="deleteRow(this)">削除</button></td>
  `;

  tbody.appendChild(row);
  updateAllSelectOptions();

  if (data.product) {
    const select = row.querySelector("select");
    select.value = data.product;
    setPrice(select);
  }
}

// ---------- 商品選択で単価反映 ----------
function setPrice(select) {
  const row = select.closest("tr");
  const priceInput = row.children[1].querySelector("input");

  priceInput.value = productMaster[select.value] || 0;
  updateTotal(priceInput);
}

// ---------- 小計・合計 ----------
function updateTotal(input) {
  const row = input.closest("tr");
  const price = Number(row.children[1].querySelector("input").value);
  const qty = Number(row.children[2].querySelector("input").value);
  const subtotal = price * qty;

  row.querySelector(".subtotal").textContent = subtotal;

  updateGrandTotal();
  saveData();
}

function updateGrandTotal() {
  let total = 0;
  document.querySelectorAll(".subtotal").forEach(cell => {
    total += Number(cell.textContent);
  });

  const taxRate = Number(document.getElementById("taxRate").value) / 100;
  const tax = Math.floor(total * taxRate);

  document.getElementById("grandTotal").textContent = total + tax;
}

// ---------- 数量変更 ----------
function changeQty(btn, delta) {
  const input = btn.parentElement.querySelector("input");
  input.value = Math.max(0, Number(input.value) + delta);
  updateTotal(input);
}

// ---------- 行削除 ----------
function deleteRow(btn) {
  btn.closest("tr").remove();
  updateGrandTotal();
  saveData();
}

// ---------- セレクト更新 ----------
function updateAllSelectOptions() {
  document.querySelectorAll(".product-select").forEach(select => {
    const current = select.value;
    select.innerHTML =
      `<option value="">選択</option>` +
      Object.keys(productMaster)
        .map(p => `<option value="${p}">${p}</option>`)
        .join("");
    select.value = current;
  });
}

// ---------- 保存・復元 ----------
function saveData() {
  const rows = [];
  document.querySelectorAll("#productTable tbody tr").forEach(row => {
    rows.push({
      product: row.querySelector("select").value,
      price: row.children[1].querySelector("input").value,
      qty: row.children[2].querySelector("input").value
    });
  });
  localStorage.setItem("rows", JSON.stringify(rows));
}

function loadData() {
  const rows = JSON.parse(localStorage.getItem("rows") || "[]");
  rows.forEach(r => addRow(r));
}