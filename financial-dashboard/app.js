window.onload = function () {

let transactions = JSON.parse(localStorage.getItem("data")) || [
  { id: 1, date: "2026-04-01", amount: 5000, category: "salary", type: "income", description: "Salary" },
  { id: 2, date: "2026-04-02", amount: 300, category: "food", type: "expense", description: "Lunch" },
  { id: 3, date: "2026-04-03", amount: 1500, category: "freelance", type: "income", description: "Project" }
];

let role = "viewer";
let lineChart, pieChart;

const table = document.getElementById("transactionTable");
const search = document.getElementById("search");
const filterType = document.getElementById("filterType");
const roleSwitcher = document.getElementById("roleSwitcher");
const darkToggle = document.getElementById("darkToggle");

function save() {
  localStorage.setItem("data", JSON.stringify(transactions));
}

function renderSummary() {
  let income = 0, expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  document.getElementById("balanceCard").innerText = `Balance: ₹${income - expense}`;
  document.getElementById("incomeCard").innerText = `Income: ₹${income}`;
  document.getElementById("expenseCard").innerText = `Expense: ₹${expense}`;
}

function renderTable() {
  table.innerHTML = "";

  let filtered = transactions.filter(t =>
    (filterType.value === "all" || t.type === filterType.value) &&
    t.description.toLowerCase().includes(search.value.toLowerCase())
  );

  if (filtered.length === 0) {
    table.innerHTML = `<tr><td colspan="6">No data found 🚫</td></tr>`;
    return;
  }

  filtered.forEach(t => {
    table.innerHTML += `
      <tr>
        <td>${t.date}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td>₹${t.amount}</td>
        <td>${t.type}</td>
        <td>${role === "admin" ? `<button onclick="deleteTx(${t.id})">Delete</button>` : ""}</td>
      </tr>
    `;
  });
}

window.deleteTx = function(id) {
  transactions = transactions.filter(t => t.id !== id);
  save();
  renderAll();
}

function renderInsights() {
  let spend = {};

  transactions.forEach(t => {
    if (t.type === "expense") {
      spend[t.category] = (spend[t.category] || 0) + t.amount;
    }
  });

  let highest = Object.entries(spend).sort((a,b)=>b[1]-a[1])[0];

  document.getElementById("insights").innerHTML = `
    <h3>📊 Insights</h3>
    <p>Highest Spending: ${highest ? highest[0] : "N/A"}</p>
    <p>Total Transactions: ${transactions.length}</p>
  `;
}

// CHARTS
function renderLineChart() {
  const canvas = document.getElementById("lineChart");
  if (!canvas) return;

  let dates = [], balances = [], balance = 0;

  transactions.sort((a,b)=>new Date(a.date)-new Date(b.date)).forEach(t => {
    balance += t.type === "income" ? t.amount : -t.amount;
    dates.push(t.date);
    balances.push(balance);
  });

  if (lineChart) lineChart.destroy();

  lineChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: dates,
      datasets: [{
        label: "Balance Trend",
        data: balances,
        borderWidth: 3
      }]
    },
    options: { maintainAspectRatio: false }
  });
}

function renderPieChart() {
  const canvas = document.getElementById("pieChart");
  if (!canvas) return;

  let data = {};

  transactions.forEach(t => {
    if (t.type === "expense") {
      data[t.category] = (data[t.category] || 0) + t.amount;
    }
  });

  if (pieChart) pieChart.destroy();

  pieChart = new Chart(canvas, {
    type: "pie",
    data: {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data),
        backgroundColor: ["#ff6384","#36a2eb","#ffce56","#4bc0c0","#9966ff"]
      }]
    },
    options: { maintainAspectRatio: false }
  });
}

// EVENTS
roleSwitcher.onchange = e => { role = e.target.value; renderAll(); };
search.oninput = renderTable;
filterType.onchange = renderTable;
darkToggle.onclick = () => document.body.classList.toggle("dark");

// MAIN
function renderAll() {
  renderSummary();
  renderTable();
  renderInsights();
  renderLineChart();
  renderPieChart();
}

renderAll();

};