const profile = {
  client: 'Peace Etim',
  netMonthlyIncome: 790000,
  payFrequency: 'Bi-weekly',
  biWeeklyPay: 395000,
  loanAmount: 5800000,
  annualInterestRate: 0.18,
  tenorMonths: 36,
  monthlyLoanPayment: 210000,
};

const monthlyBudget = [
  { category: 'Loan Repayment', amount: 210000 },
  { category: 'Feeding', amount: 150000 },
  { category: 'Fueling / Transport', amount: 70000 },
  { category: 'Black Tax', amount: 50000 },
  { category: 'Skincare & Hair', amount: 40000 },
  { category: 'Savings (Cash Buffer)', amount: 80000 },
  { category: 'Investments', amount: 120000 },
  { category: 'Miscellaneous', amount: 70000 },
];

const investmentSplit = [
  { asset: 'Fixed Income / MMF', amount: 50000, purpose: 'Capital preservation' },
  { asset: 'Equities / ETFs', amount: 40000, purpose: 'Long-term growth' },
  { asset: 'FX / Dollar Assets', amount: 20000, purpose: 'Naira hedge' },
  { asset: 'High-Risk (Crypto/Alt)', amount: 10000, purpose: 'Optional upside (capped)' },
];

const governanceRules = [
  'Loan payment is fully automated immediately after salary hits.',
  'Savings and investments are auto-funded before discretionary spending.',
  'Lifestyle spend cannot increase until emergency fund is complete and loan balance is below 50%.',
  'Black tax is acknowledged but hard-capped at ₦50,000 monthly.',
  'Any monthly surplus is routed to early loan prepayment or investments.',
];

const fmtCurrency = (num) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(num);

const fmtPercent = (num) => `${(num * 100).toFixed(1)}%`;

function buildSnapshotCards() {
  const monthlyRate = profile.annualInterestRate / 12;
  const cards = [
    ['Net Monthly Income', fmtCurrency(profile.netMonthlyIncome)],
    ['Monthly Loan Payment', fmtCurrency(profile.monthlyLoanPayment)],
    ['Disposable After Loan', fmtCurrency(profile.netMonthlyIncome - profile.monthlyLoanPayment)],
    ['Monthly Loan Rate', fmtPercent(monthlyRate)],
  ];

  const root = document.getElementById('snapshotCards');
  cards.forEach(([label, value]) => {
    const el = document.createElement('article');
    el.className = 'kpi';
    el.innerHTML = `<span class="kpi__label">${label}</span><span class="kpi__value">${value}</span>`;
    root.appendChild(el);
  });
}

function buildBudgetTable() {
  const tbody = document.querySelector('#budgetTable tbody');
  const total = monthlyBudget.reduce((sum, row) => sum + row.amount, 0);

  monthlyBudget.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.category}</td>
      <td>${fmtCurrency(row.amount)}</td>
      <td>${fmtPercent(row.amount / profile.netMonthlyIncome)}</td>
    `;
    tbody.appendChild(tr);
  });

  const totalTr = document.createElement('tr');
  totalTr.innerHTML = `
      <td><strong>Total</strong></td>
      <td><strong>${fmtCurrency(total)}</strong></td>
      <td><strong>${fmtPercent(total / profile.netMonthlyIncome)}</strong></td>
    `;
  tbody.appendChild(totalTr);

  const statusEl = document.getElementById('budgetStatus');
  if (total === profile.netMonthlyIncome) {
    statusEl.className = 'status good';
    statusEl.textContent = 'Budget check passed: allocations exactly match net monthly income.';
  } else {
    statusEl.className = 'status bad';
    statusEl.textContent = `Budget mismatch: ${fmtCurrency(total - profile.netMonthlyIncome)} variance detected.`;
  }
}

function buildInvestmentTable() {
  const tbody = document.querySelector('#investmentTable tbody');
  investmentSplit.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${row.asset}</td><td>${fmtCurrency(row.amount)}</td><td>${row.purpose}</td>`;
    tbody.appendChild(tr);
  });
}

function buildLists() {
  const biWeeklyItems = [
    `${fmtCurrency(profile.biWeeklyPay)} salary inflow lands in income account.`,
    `${fmtCurrency(profile.monthlyLoanPayment / 2)} auto-escrowed for loan (50% of monthly obligation).`,
    `${fmtCurrency(100000)} auto-moved to savings + investment buckets (50% of monthly funding target).`,
    'Residual cash remains in spending wallet under category limits.',
  ];

  const biWeeklyRoot = document.getElementById('biWeeklyList');
  biWeeklyItems.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    biWeeklyRoot.appendChild(li);
  });

  const governanceRoot = document.getElementById('governanceList');
  governanceRules.forEach((rule) => {
    const li = document.createElement('li');
    li.textContent = rule;
    governanceRoot.appendChild(li);
  });
}

function buildLoanSchedule() {
  const monthlyRate = profile.annualInterestRate / 12;
  const tableBody = document.querySelector('#loanTable tbody');
  let opening = profile.loanAmount;

  const schedule = [];

  for (let month = 1; month <= profile.tenorMonths; month += 1) {
    const interest = opening * monthlyRate;
    const principal = profile.monthlyLoanPayment - interest;
    const closing = Math.max(0, opening - principal);

    schedule.push({ month, opening, interest, principal, payment: profile.monthlyLoanPayment, closing });

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${month}</td>
      <td>${fmtCurrency(opening)}</td>
      <td>${fmtCurrency(interest)}</td>
      <td>${fmtCurrency(principal)}</td>
      <td>${fmtCurrency(profile.monthlyLoanPayment)}</td>
      <td>${fmtCurrency(closing)}</td>
    `;
    tableBody.appendChild(tr);

    opening = closing;
  }

  return schedule;
}

function buildProjections(schedule) {
  const savingsMonthly = 80000;
  const investMonthly = 120000;
  const endLoan = schedule[schedule.length - 1].closing;
  const savings36 = savingsMonthly * profile.tenorMonths;
  const invest36 = investMonthly * profile.tenorMonths;

  const metrics = [
    ['Loan Status at Month 36', fmtCurrency(endLoan)],
    ['Savings After 36 Months', fmtCurrency(savings36)],
    ['Investments After 36 Months', fmtCurrency(invest36)],
    ['Total Capital Built', fmtCurrency(savings36 + invest36)],
  ];

  const root = document.getElementById('projectionMetrics');
  metrics.forEach(([label, value]) => {
    const div = document.createElement('div');
    div.className = 'metric';
    div.innerHTML = `${label}<strong>${value}</strong>`;
    root.appendChild(div);
  });

  drawGrowthChart(profile.tenorMonths, savingsMonthly, investMonthly);
}

function drawGrowthChart(months, savingsMonthly, investMonthly) {
  const canvas = document.getElementById('growthChart');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const pad = 42;

  ctx.clearRect(0, 0, w, h);

  const savingsSeries = [];
  const investSeries = [];
  for (let i = 1; i <= months; i += 1) {
    savingsSeries.push(i * savingsMonthly);
    investSeries.push(i * investMonthly);
  }

  const maxValue = Math.max(...investSeries) * 1.1;

  const x = (i) => pad + (i / (months - 1)) * (w - pad * 2);
  const y = (value) => h - pad - (value / maxValue) * (h - pad * 2);

  ctx.strokeStyle = '#2b4477';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad, pad / 2);
  ctx.lineTo(pad, h - pad);
  ctx.lineTo(w - pad / 2, h - pad);
  ctx.stroke();

  function plot(series, color, label) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    series.forEach((v, i) => {
      const px = x(i);
      const py = y(v);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(label, w - 160, y(series[months - 1]) - 8);
  }

  plot(savingsSeries, '#53d3ff', 'Savings');
  plot(investSeries, '#39d98a', 'Investments');

  ctx.fillStyle = '#a8b5d9';
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText('Month 1', pad, h - 16);
  ctx.fillText(`Month ${months}`, w - 88, h - 16);
}

(function init() {
  buildSnapshotCards();
  buildBudgetTable();
  buildInvestmentTable();
  buildLists();
  const loanSchedule = buildLoanSchedule();
  buildProjections(loanSchedule);
})();
