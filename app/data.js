// Seed data for Hearth Ledger: one household's November 2026 books.
// All figures are the household's own sample month. The app keeps its live
// state in localStorage (key "hearth-ledger-v1") and falls back to this
// seed whenever nothing is saved yet, so every page always has real
// figures in place and a reset returns to the same month.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: ['Mara', 'Jon', 'Lena (9)', 'Theo (6)'],
  month: 'November 2026',
  currency: 'USD',
};

export const INCOME = [
  { id: 'inc-1', source: 'Mara — salary (Nov 15)', amount: 3850, day: 15, note: 'Take-home pay, teaching' },
  { id: 'inc-2', source: 'Jon — salary (Nov 15)', amount: 2650, day: 15, note: 'Take-home pay, clinic' },
  { id: 'inc-3', source: 'Jon — weekend shifts', amount: 350, day: 22, note: 'Two Saturday shifts' },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f5d50', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#7a9b3f', icon: '◍' },
  { id: 'transport', label: 'Transport', color: '#4a7fa5', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#c98a2b', icon: '⚡' },
  { id: 'dining', label: 'Dining out', color: '#b4552d', icon: '🍽' },
  { id: 'kids', label: 'Kids', color: '#8a6fb8', icon: '✿' },
  { id: 'health', label: 'Health', color: '#3f8f7b', icon: '+' },
  { id: 'fun', label: 'Fun & treats', color: '#d97a9b', icon: '♪' },
  { id: 'other', label: 'Everything else', color: '#8a8a7a', icon: '•' },
];

export const BUDGETS = [
  { category: 'housing', planned: 1850 },
  { category: 'groceries', planned: 720 },
  { category: 'transport', planned: 380 },
  { category: 'utilities', planned: 240 },
  { category: 'dining', planned: 310 },
  { category: 'kids', planned: 420 },
  { category: 'health', planned: 180 },
  { category: 'fun', planned: 200 },
  { category: 'other', planned: 150 },
];

export const TRANSACTIONS = [
  { id: 't-01', day: 1, payee: 'Maple Court Rent', category: 'housing', amount: 1850, note: 'Monthly rent, due the 1st' },
  { id: 't-02', day: 1, payee: 'City Power & Light', category: 'utilities', amount: 96, note: 'Electric bill' },
  { id: 't-03', day: 2, payee: 'GreenBasket Market', category: 'groceries', amount: 148, note: 'Weekly shop' },
  { id: 't-04', day: 3, payee: 'Sunrise Bakery', category: 'dining', amount: 24, note: 'Sunday breakfast out' },
  { id: 't-05', day: 4, payee: 'Metro Transit Pass', category: 'transport', amount: 120, note: 'Two monthly passes' },
  { id: 't-06', day: 5, payee: 'Kids Swim Club', category: 'kids', amount: 85, note: 'Lena + Theo, November' },
  { id: 't-07', day: 6, payee: 'GreenBasket Market', category: 'groceries', amount: 132, note: 'Weekly shop' },
  { id: 't-08', day: 7, payee: 'Corner Pharmacy', category: 'health', amount: 42, note: 'Allergy medicine' },
  { id: 't-09', day: 8, payee: 'Fuel — Route 9 Station', category: 'transport', amount: 54, note: 'One tank' },
  { id: 't-10', day: 9, payee: 'GreenBasket Market', category: 'groceries', amount: 121, note: 'Weekly shop' },
  { id: 't-11', day: 10, payee: 'Pasta House', category: 'dining', amount: 58, note: 'Family dinner out' },
  { id: 't-12', day: 11, payee: 'Water & Sewer', category: 'utilities', amount: 61, note: 'Monthly bill' },
  { id: 't-13', day: 12, payee: 'School Lunch Fund', category: 'kids', amount: 64, note: 'November lunches' },
  { id: 't-14', day: 13, payee: 'GreenBasket Market', category: 'groceries', amount: 139, note: 'Weekly shop + pantry' },
  { id: 't-15', day: 14, payee: 'Cinema — Family Night', category: 'fun', amount: 46, note: 'Two adults, two kids' },
  { id: 't-16', day: 15, payee: 'Internet — NorthLink', category: 'utilities', amount: 59, note: 'Monthly broadband' },
  { id: 't-17', day: 16, payee: 'Fuel — Route 9 Station', category: 'transport', amount: 48, note: 'One tank' },
  { id: 't-18', day: 17, payee: 'GreenBasket Market', category: 'groceries', amount: 126, note: 'Weekly shop' },
  { id: 't-19', day: 18, payee: 'Dentist — Theo checkup', category: 'health', amount: 75, note: 'Copay' },
  { id: 't-20', day: 19, payee: 'Bookshop — Lena', category: 'kids', amount: 32, note: 'Three chapter books' },
  { id: 't-21', day: 20, payee: 'GreenBasket Market', category: 'groceries', amount: 118, note: 'Weekly shop' },
  { id: 't-22', day: 21, payee: 'Taco Stand', category: 'dining', amount: 41, note: 'Saturday lunch' },
  { id: 't-23', day: 22, payee: 'Car Service — Oil & Tires', category: 'transport', amount: 132, note: 'Winter check' },
  { id: 't-24', day: 23, payee: 'GreenBasket Market', category: 'groceries', amount: 104, note: 'Weekly shop' },
  { id: 't-25', day: 24, payee: 'Streaming — Family Plan', category: 'fun', amount: 18, note: 'Monthly' },
  { id: 't-26', day: 25, payee: 'Pharmacy — Vitamins', category: 'health', amount: 28, note: 'Monthly refill' },
  { id: 't-27', day: 26, payee: 'Thanksgiving Groceries', category: 'groceries', amount: 96, note: 'Holiday table' },
];

export const BILLS = [
  { id: 'b-1', name: 'Rent — Maple Court', amount: 1850, dueDay: 1, paid: true, recurring: 'Monthly' },
  { id: 'b-2', name: 'City Power & Light', amount: 96, dueDay: 3, paid: true, recurring: 'Monthly' },
  { id: 'b-3', name: 'Internet — NorthLink', amount: 59, dueDay: 15, paid: true, recurring: 'Monthly' },
  { id: 'b-4', name: 'Water & Sewer', amount: 61, dueDay: 11, paid: true, recurring: 'Monthly' },
  { id: 'b-5', name: 'Car Insurance', amount: 142, dueDay: 28, paid: false, recurring: 'Monthly' },
  { id: 'b-6', name: 'Kids Swim Club', amount: 85, dueDay: 6, paid: true, recurring: 'Monthly' },
  { id: 'b-7', name: 'Streaming — Family Plan', amount: 18, dueDay: 25, paid: true, recurring: 'Monthly' },
  { id: 'b-8', name: 'Phone — Two Lines', amount: 74, dueDay: 27, paid: false, recurring: 'Monthly' },
];

export const GOALS = [
  { id: 'g-1', name: 'Emergency fund', target: 9000, saved: 6300, note: 'Six months of essentials, nearly there' },
  { id: 'g-2', name: 'Summer road trip', target: 1800, saved: 940, note: 'Two weeks by the coast in July' },
  { id: 'g-3', name: 'New washing machine', target: 650, saved: 410, note: 'The old one rattles on spin cycle' },
  { id: 'g-4', name: 'Lena’s college starter', target: 5000, saved: 1250, note: 'A little each month adds up' },
];

// Six months of totals, for the trend chart on the Reports page.
export const MONTHLY_HISTORY = [
  { month: 'Jun', income: 6720, spent: 4810 },
  { month: 'Jul', income: 6850, spent: 5230 },
  { month: 'Aug', income: 6790, spent: 4980 },
  { month: 'Sep', income: 6850, spent: 5120 },
  { month: 'Oct', income: 6850, spent: 4690 },
  { month: 'Nov', income: 6850, spent: 0 }, // filled in live from transactions
];

export const TIPS = [
  { title: 'Groceries ran over', body: 'Groceries are $264 over the $720 plan — the Thanksgiving shop did it. Next month, either raise the plan to $850 or keep the holiday shop in its own line so the weekly number stays honest.' },
  { title: 'Dining is well under', body: 'Dining out is at 40% of its $310 budget with four days left. The household cooked at home most weekends; that alone kept about $180 in the month.' },
  { title: 'The emergency fund is close', body: 'At $6,300 of $9,000, two more months at the current savings rate finishes the fund — then that $1,200 a month can go to the road trip.' },
];
