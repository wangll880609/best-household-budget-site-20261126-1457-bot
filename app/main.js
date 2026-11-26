// Hearth Ledger's entry point: state, hash routing and every control.
// The site is one page with seven hash routes (#/, #/transactions,
// #/budgets, #/bills, #/goals, #/reports, #/planner). State lives in
// localStorage under "hearth-ledger-v1" when the browser allows it and in
// memory otherwise, so the site works the same on a hosted page that
// blocks cookies. Nothing is ever sent anywhere: there is no fetch, no
// form post, no third party.

import { INCOME, BUDGETS, TRANSACTIONS, BILLS, GOALS, MONTHLY_HISTORY, TIPS } from './data.js';
import {
  viewOverview,
  viewTransactions,
  viewBudgets,
  viewBills,
  viewGoals,
  viewReports,
  viewPlanner,
} from './views.js';

const STORE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    income: INCOME.map((x) => ({ ...x })),
    budgets: BUDGETS.map((x) => ({ ...x })),
    transactions: TRANSACTIONS.map((x) => ({ ...x })),
    bills: BILLS.map((x) => ({ ...x })),
    goals: GOALS.map((x) => ({ ...x })),
    history: MONTHLY_HISTORY.map((x) => ({ ...x })),
    tips: TIPS.map((x) => ({ ...x })),
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.transactions) && Array.isArray(saved.budgets)) return saved;
    }
  } catch {
    // Storage unavailable (private mode, hosting sandbox): memory only.
  }
  return seedState();
}

function saveState(state) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Memory only — the page still works for this visit.
  }
}

const state = loadState();
const app = document.getElementById('app');

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, queryString] = raw.split('?');
  const query = {};
  if (queryString) {
    for (const pair of queryString.split('&')) {
      const [k, v] = pair.split('=');
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    }
  }
  return { path: path || '', query };
}

function render() {
  const { path, query } = parseHash();
  let html;
  if (path === '' || path === 'overview') html = viewOverview(state);
  else if (path === 'transactions') html = viewTransactions(state, query);
  else if (path === 'budgets') html = viewBudgets(state);
  else if (path === 'bills') html = viewBills(state);
  else if (path === 'goals') html = viewGoals(state);
  else if (path === 'reports') html = viewReports(state);
  else if (path === 'planner') html = viewPlanner(state, query);
  else
    html = `<nav class="main-nav" aria-label="Sections"><a href="#/">Overview</a></nav>
      <main><header class="page-head"><h1>That page is not in the house</h1></header>
      <p class="lede">There is no “${path}” here. <a href="#/">Back to the overview →</a></p></main>`;
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
  // Typing in the transaction search re-renders the list on every keystroke;
  // put the caret back where it was so typing is not interrupted.
  if ((path === 'transactions' || path === '') && query.q) {
    const search = document.getElementById('tx-search');
    if (search) {
      search.focus();
      search.setSelectionRange(search.value.length, search.value.length);
    }
  }
}

// --- Controls: one delegated listener for the whole app. ---

function rerenderWith(queryPatch) {
  const { path, query } = parseHash();
  const next = { ...query, ...queryPatch };
  const qs = Object.entries(next)
    .filter(([, v]) => v !== '' && v !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
  window.location.hash = '#/' + path + (qs ? '?' + qs : '');
}

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'add-tx') {
    const amount = Number(data.get('amount'));
    const day = Number(data.get('day'));
    if (!amount || amount <= 0 || !day || day < 1 || day > 30) return;
    state.transactions.push({
      id: 't-' + Date.now(),
      day,
      payee: String(data.get('payee') || 'Untitled').trim() || 'Untitled',
      category: String(data.get('category') || 'other'),
      amount: Math.round(amount * 100) / 100,
      note: String(data.get('note') || '').trim(),
    });
    saveState(state);
    render();
  } else if (form.id === 'add-goal') {
    const target = Number(data.get('target'));
    if (!target || target <= 0) return;
    state.goals.push({
      id: 'g-' + Date.now(),
      name: String(data.get('name') || 'New goal').trim() || 'New goal',
      target,
      saved: Math.max(0, Number(data.get('saved')) || 0),
      note: String(data.get('note') || '').trim() || 'A new thing to save for',
    });
    saveState(state);
    render();
  } else if (form.classList.contains('budget-edit')) {
    const planned = Number(data.get('planned'));
    if (planned < 0 || Number.isNaN(planned)) return;
    const row = state.budgets.find((b) => b.category === form.dataset.category);
    if (row) row.planned = planned;
    saveState(state);
    render();
  } else if (form.classList.contains('goal-add')) {
    const amount = Number(data.get('amount'));
    if (!amount || amount <= 0) return;
    const goal = state.goals.find((g) => g.id === form.dataset.id);
    if (goal) goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    saveState(state);
    render();
  } else if (form.id === 'split-form') {
    rerenderWith({ income: String(Number(data.get('income')) || '') });
  } else if (form.id === 'fund-form') {
    rerenderWith({
      save: String(Number(data.get('save')) || ''),
      target: String(Number(data.get('target')) || ''),
    });
  } else if (form.id === 'habit-form') {
    rerenderWith({ months: String(Number(data.get('months')) || '') });
  }
});

app.addEventListener('click', (event) => {
  const target = event.target;
  if (target.classList.contains('delete-tx')) {
    state.transactions = state.transactions.filter((x) => x.id !== target.dataset.id);
    saveState(state);
    render();
  } else if (target.classList.contains('mark-paid')) {
    const bill = state.bills.find((b) => b.id === target.dataset.id);
    if (bill) bill.paid = true;
    saveState(state);
    render();
  } else if (target.id === 'export-csv') {
    const lines = [['Day', 'Payee', 'Category', 'Amount', 'Note']];
    for (const x of [...state.transactions].sort((a, b) => a.day - b.day)) {
      lines.push([x.day, x.payee, x.category, x.amount.toFixed(2), x.note]);
    }
    const csv = lines.map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hearth-ledger-november-2026.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    rerenderWith({ q: event.target.value });
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'tx-cat') {
    rerenderWith({ cat: event.target.value });
  }
});

window.addEventListener('hashchange', render);
render();
