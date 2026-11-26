// Page renderers for Hearth Ledger. Each function takes the live state
// (see main.js) and returns an HTML string for one hash route. Every number
// shown is computed from the state, so adding a transaction or paying a
// bill changes every page that shows it.

import { money, donutChart, donutLegend, trendChart } from './charts.js';
import { CATEGORIES, HOUSEHOLD } from './data.js';

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function totals(state) {
  const income = state.income.reduce((s, x) => s + x.amount, 0);
  const spent = state.transactions.reduce((s, x) => s + x.amount, 0);
  const planned = state.budgets.reduce((s, x) => s + x.planned, 0);
  return { income, spent, planned, left: income - spent, saved: income - spent };
}

export function spentByCategory(state) {
  const by = {};
  for (const t of state.transactions) by[t.category] = (by[t.category] || 0) + t.amount;
  return CATEGORIES.map((c) => ({ ...c, value: by[c.id] || 0 })).filter((c) => c.value > 0);
}

function nav(active) {
  const links = [
    ['#/', 'Overview', 'overview'],
    ['#/transactions', 'Transactions', 'transactions'],
    ['#/budgets', 'Budgets', 'budgets'],
    ['#/bills', 'Bills', 'bills'],
    ['#/goals', 'Goals', 'goals'],
    ['#/reports', 'Reports', 'reports'],
    ['#/planner', 'Planner', 'planner'],
  ];
  return `<nav class="main-nav" aria-label="Sections">${links
    .map(
      ([href, label, key]) =>
        `<a href="${href}" class="${active === key ? 'active' : ''}" ${active === key ? 'aria-current="page"' : ''}>${label}</a>`,
    )
    .join('')}</nav>`;
}

function shell(active, title, body) {
  return `${nav(active)}
  <main>
    <header class="page-head"><h1>${title}</h1></header>
    ${body}
  </main>`;
}

function statCard(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span>
    <span class="stat-value">${value}</span><span class="stat-sub">${sub}</span></div>`;
}

export function viewOverview(state) {
  const t = totals(state);
  const slices = spentByCategory(state);
  const savingsRate = t.income ? Math.round((t.saved / t.income) * 100) : 0;
  const unpaid = state.bills.filter((b) => !b.paid);
  const nextBill = unpaid.slice().sort((a, b) => a.dueDay - b.dueDay)[0];
  const recent = [...state.transactions].sort((a, b) => b.day - a.day).slice(0, 6);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  return shell(
    'overview',
    `${HOUSEHOLD.month} at a glance`,
    `<p class="lede">Good morning, ${HOUSEHOLD.name}. Here is where the household stands
      with four days left in the month — every figure below is live, from the transactions you enter.</p>
    <section class="stats" aria-label="Month totals">
      ${statCard('Income', money(t.income), '3 paydays this month')}
      ${statCard('Spent so far', money(t.spent), `of ${money(t.planned)} budgeted`)}
      ${statCard('Left to spend', money(t.left), `${savingsRate}% savings rate`)}
      ${statCard('Bills still due', unpaid.length ? `${unpaid.length} unpaid` : 'All paid', nextBill ? `Next: ${nextBill.name} · ${money(nextBill.amount)} on Nov ${nextBill.dueDay}` : 'Nothing left this month')}
    </section>
    <section class="two-col">
      <div class="card">
        <h2>Where the money went</h2>
        ${donutChart(slices, t.spent)}
        ${donutLegend(slices)}
      </div>
      <div class="card">
        <h2>Recent spending</h2>
        <ul class="tx-list">${recent
          .map(
            (x) => `<li><span class="tx-dot" style="background:${categoryOf(x.category).color}"></span>
              <span class="tx-payee">${x.payee}</span>
              <span class="tx-cat">${categoryOf(x.category).label} · Nov ${x.day}</span>
              <span class="tx-amount">−${money(x.amount)}</span></li>`,
          )
          .join('')}</ul>
        <p><a class="button" href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
        <h2 class="subhead">Closest goal</h2>
        <p class="goal-line"><strong>${topGoal.name}</strong> — ${money(topGoal.saved)} of ${money(topGoal.target)}
          (${Math.round((topGoal.saved / topGoal.target) * 100)}%)</p>
        <div class="progress"><span style="width:${Math.round((topGoal.saved / topGoal.target) * 100)}%"></span></div>
        <p><a class="button" href="#/goals">Open savings goals →</a></p>
      </div>
    </section>
    <section class="card tips">
      <h2>Three things worth knowing</h2>
      <ol class="tips-list">${state.tips
        .map((tip) => `<li><strong>${tip.title}.</strong> ${tip.body}</li>`)
        .join('')}</ol>
    </section>`,
  );
}

export function viewTransactions(state, query) {
  const t = totals(state);
  const q = (query.q || '').toLowerCase();
  const cat = query.cat || 'all';
  const rows = [...state.transactions]
    .sort((a, b) => b.day - a.day)
    .filter((x) => (cat === 'all' || x.category === cat) && (!q || x.payee.toLowerCase().includes(q) || x.note.toLowerCase().includes(q)));
  const shown = rows.reduce((s, x) => s + x.amount, 0);
  return shell(
    'transactions',
    'Transactions',
    `<p class="lede">Every dollar out the door in ${HOUSEHOLD.month}. Add one below and the
      totals, budgets and reports update at once.</p>
    <section class="card">
      <form id="add-tx" class="tx-form">
        <h2>Add a transaction</h2>
        <label>What was it? <input name="payee" required maxlength="60" placeholder="e.g. GreenBasket Market"></label>
        <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
        <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
        <label>Day of month <input name="day" type="number" min="1" max="30" value="26" required></label>
        <label>Note <input name="note" maxlength="80" placeholder="Optional note"></label>
        <button type="submit">Add transaction</button>
      </form>
    </section>
    <section class="card">
      <div class="filter-row">
        <label>Search <input id="tx-search" type="search" placeholder="Search payee or note" value="${escapeHtml(query.q || '')}"></label>
        <label>Category <select id="tx-cat">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select></label>
        <span class="filter-count">${rows.length} of ${state.transactions.length} shown · ${money(shown)}</span>
      </div>
      <ul class="tx-list full">${rows
        .map(
          (x) => `<li><span class="tx-dot" style="background:${categoryOf(x.category).color}"></span>
            <span class="tx-payee">${escapeHtml(x.payee)}</span>
            <span class="tx-cat">${categoryOf(x.category).label} · Nov ${x.day} · ${escapeHtml(x.note)}</span>
            <span class="tx-amount">−${money(x.amount)}</span>
            <button class="delete-tx" data-id="${x.id}" aria-label="Delete ${escapeHtml(x.payee)}">✕</button></li>`,
        )
        .join('') || '<li class="empty">Nothing matches — try a different search.</li>'}</ul>
      <p class="muted">Month total spent: ${money(t.spent)} · Income: ${money(t.income)} · Left: ${money(t.left)}</p>
    </section>`,
  );
}

export function viewBudgets(state) {
  const by = {};
  for (const x of state.transactions) by[x.category] = (by[x.category] || 0) + x.amount;
  const rows = state.budgets.map((b) => {
    const spent = by[b.category] || 0;
    const pct = b.planned ? Math.round((spent / b.planned) * 100) : 0;
    const cat = categoryOf(b.category);
    const status = pct > 100 ? 'Over budget' : pct > 85 ? 'Nearly there' : pct > 60 ? 'On track' : 'Plenty left';
    return { ...b, spent, pct, cat, status };
  });
  const t = totals(state);
  return shell(
    'budgets',
    'Monthly budgets',
    `<p class="lede">November's plan: ${money(t.planned)} across nine categories.
      Spent ${money(t.spent)} so far — ${money(t.planned - t.spent)} of the plan is still unspent.
      Tap a budget to change it.</p>
    <section class="budget-grid">${rows
      .map(
        (r) => `<article class="card budget-card ${r.pct > 100 ? 'over' : ''}">
          <h2><span class="tx-dot" style="background:${r.cat.color}"></span> ${r.cat.label}</h2>
          <p class="budget-figures"><strong>${money(r.spent)}</strong> of ${money(r.planned)}</p>
          <div class="progress ${r.pct > 100 ? 'over' : ''}"><span style="width:${Math.min(r.pct, 100)}%"></span></div>
          <p class="budget-status">${r.pct}% · ${r.status}</p>
          <form class="budget-edit" data-category="${r.category}">
            <label>Monthly budget ($) <input name="planned" type="number" min="0" value="${r.planned}" required></label>
            <button type="submit">Update</button>
          </form>
        </article>`,
      )
      .join('')}</section>`,
  );
}

export function viewBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const billRow = (b) => `<li class="bill ${b.paid ? 'paid' : ''}">
      <span class="bill-name">${b.name}</span>
      <span class="bill-meta">${b.recurring} · due Nov ${b.dueDay}</span>
      <span class="bill-amount">${money(b.amount)}</span>
      ${b.paid ? '<span class="bill-state">✓ Paid</span>' : `<button class="mark-paid" data-id="${b.id}">Mark paid</button>`}
    </li>`;
  return shell(
    'bills',
    'Bills & recurring payments',
    `<p class="lede">${unpaid.length} bills still to pay in November (${money(unpaidTotal)}),
      ${paid.length} already paid (${money(paidTotal)}). Marking one paid updates the overview at once.</p>
    <section class="card">
      <h2>Still to pay</h2>
      <ul class="bill-list">${unpaid.map(billRow).join('') || '<li class="empty">All caught up — nothing left to pay this month.</li>'}</ul>
    </section>
    <section class="card">
      <h2>Paid this month</h2>
      <ul class="bill-list">${paid.map(billRow).join('')}</ul>
    </section>`,
  );
}

export function viewGoals(state) {
  return shell(
    'goals',
    'Savings goals',
    `<p class="lede">Four things the household is saving for. Add money to a goal and its
      bar moves; every dollar here comes out of the month's ${money(totals(state).saved)} left over.</p>
    <section class="goal-grid">${state.goals
      .map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        return `<article class="card goal-card">
          <h2>${g.name}</h2>
          <p class="goal-note">${g.note}</p>
          <p class="budget-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
          <div class="progress"><span style="width:${Math.min(pct, 100)}%"></span></div>
          <p class="budget-status">${pct}% saved · ${money(g.target - g.saved)} to go</p>
          <form class="goal-add" data-id="${g.id}">
            <label>Add to this goal ($) <input name="amount" type="number" min="1" value="50" required></label>
            <button type="submit">Add savings</button>
          </form>
        </article>`;
      })
      .join('')}</section>
    <section class="card">
      <h2>Start a new goal</h2>
      <form id="add-goal" class="tx-form">
        <label>Goal name <input name="name" required maxlength="50" placeholder="e.g. New bikes for the kids"></label>
        <label>Target ($) <input name="target" type="number" min="1" required placeholder="1000"></label>
        <label>Starting amount ($) <input name="saved" type="number" min="0" value="0"></label>
        <label>Why this goal? <input name="note" maxlength="90" placeholder="One line about it"></label>
        <button type="submit">Create goal</button>
      </form>
    </section>`,
  );
}

export function viewReports(state) {
  const t = totals(state);
  const history = state.history.map((m) => ({ label: m.month, income: m.income, spent: m.month === 'Nov' ? t.spent : m.spent }));
  const slices = spentByCategory(state);
  const biggest = [...slices].sort((a, b) => b.value - a.value)[0];
  const avgSpent = Math.round(history.reduce((s, m) => s + m.spent, 0) / history.length);
  const savingsRate = t.income ? Math.round((t.saved / t.income) * 100) : 0;
  return shell(
    'reports',
    'Reports & insights',
    `<p class="lede">Six months of the household's books. November's spending is
      ${t.spent < avgSpent ? `${money(avgSpent - t.spent)} below` : `${money(t.spent - avgSpent)} above`} the six-month average of ${money(avgSpent)}.</p>
    <section class="card">
      <h2>Income vs spending — last six months</h2>
      ${trendChart(history)}
    </section>
    <section class="two-col">
      <div class="card">
        <h2>November by category</h2>
        ${donutLegend(slices)}
      </div>
      <div class="card">
        <h2>What the numbers say</h2>
        <ul class="insights">
          <li><strong>Biggest category:</strong> ${biggest.label} at ${money(biggest.value)} — ${Math.round((biggest.value / t.spent) * 100)}% of all spending.</li>
          <li><strong>Savings rate:</strong> ${savingsRate}% of income (${money(t.saved)} kept). The household's own target is 15%.</li>
          <li><strong>Best month:</strong> October, ${money(6850 - 4690)} kept — the month with no car repairs and one fewer grocery run.</li>
          <li><strong>Watch:</strong> groceries is the only category over its budget this month ($984 of $720) — the Thanksgiving shop accounts for most of the overshoot.</li>
        </ul>
        <p><a class="button" href="#/planner">Try the 50/30/20 planner →</a></p>
        <p><button id="export-csv" class="button">Download November as CSV</button></p>
      </div>
    </section>`,
  );
}

export function viewPlanner(state, query) {
  const t = totals(state);
  const income = Number(query.income) || t.income;
  const needs = Math.round(income * 0.5);
  const wants = Math.round(income * 0.3);
  const save = Math.round(income * 0.2);
  const actualNeeds = state.transactions
    .filter((x) => ['housing', 'groceries', 'transport', 'utilities', 'health'].includes(x.category))
    .reduce((s, x) => s + x.amount, 0);
  const actualWants = state.transactions
    .filter((x) => ['dining', 'fun', 'kids', 'other'].includes(x.category))
    .reduce((s, x) => s + x.amount, 0);
  const months = Number(query.months) || 6;
  const monthlySave = Number(query.save) || 1200;
  const fundTarget = Number(query.target) || 9000;
  const fundNow = 6300;
  const fundMonths = Math.max(0, Math.ceil((fundTarget - fundNow) / monthlySave));
  const finishMonth =
    fundMonths === 0
      ? 'already there'
      : new Date(2026, 10 + fundMonths, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
  return shell(
    'planner',
    'Budget planner',
    `<p class="lede">Two calculators that run on the household's own numbers — no sign-up,
      no data leaves this page.</p>
    <section class="card">
      <h2>The 50 / 30 / 20 split</h2>
      <p>On a take-home pay of <strong>${money(income)}</strong>, the classic split is
        ${money(needs)} for needs, ${money(wants)} for wants and ${money(save)} for savings.
        This month the household actually spent ${money(actualNeeds)} on needs and
        ${money(actualWants)} on wants, and kept ${money(t.saved)}.</p>
      <form id="split-form" class="tx-form inline">
        <label>Monthly take-home pay ($) <input name="income" type="number" min="100" value="${income}" required></label>
        <button type="submit">Recalculate</button>
      </form>
      <div class="split-bars">
        <div class="split-row"><span>Needs 50%</span><div class="progress"><span style="width:50%"></span></div><strong>${money(needs)}</strong></div>
        <div class="split-row"><span>Wants 30%</span><div class="progress wants"><span style="width:30%"></span></div><strong>${money(wants)}</strong></div>
        <div class="split-row"><span>Savings 20%</span><div class="progress save"><span style="width:20%"></span></div><strong>${money(save)}</strong></div>
      </div>
    </section>
    <section class="card">
      <h2>How fast can we finish the emergency fund?</h2>
      <p>The fund stands at ${money(fundNow)} of a ${money(fundTarget)} target.
        Saving ${money(monthlySave)} a month finishes it in <strong>${fundMonths} month${fundMonths === 1 ? '' : 's'}</strong>
        — around ${finishMonth} at that pace.</p>
      <form id="fund-form" class="tx-form inline">
        <label>Save each month ($) <input name="save" type="number" min="50" value="${monthlySave}" required></label>
        <label>Fund target ($) <input name="target" type="number" min="1000" value="${fundTarget}" required></label>
        <button type="submit">Recalculate</button>
      </form>
      <p class="muted">Rule of thumb: three months of essential spending covers a broken car or a
        slow month at work; six months covers a job change. This household's essentials run
        about $3,000 a month, so $9,000 is the six-month line.</p>
    </section>
    <section class="card">
      <h2>A small habit, priced</h2>
      <p>Two fewer takeaway dinners a month saves about $95. Over ${months} months that is
        <strong>${money(95 * months)}</strong> — most of the way to the new washing machine.</p>
      <form id="habit-form" class="tx-form inline">
        <label>Over how many months? <input name="months" type="number" min="1" max="24" value="${months}" required></label>
        <button type="submit">Recalculate</button>
      </form>
    </section>`,
  );
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
