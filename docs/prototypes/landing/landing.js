// These shared examples are read-only. No session or business data is loaded.
const cash = {
  icon: 'money',
  en: ['Cash difference', '৳200 short', 'Shift C-12 · Nadia counted ৳18,300 against an expected ৳18,500. Rahim has checked the receipts. The cause is still under review.'],
  bn: ['নগদে অমিল', '২০০ টাকা কম', 'শিফট C-12 · হিসাব অনুযায়ী ১৮,৫০০ টাকা থাকার কথা। নাদিয়া গুনে পেয়েছেন ১৮,৩০০ টাকা। রহিম রসিদ মিলিয়েছেন। অমিলের কারণ এখনও খতিয়ে দেখা হচ্ছে।']
};
const stock = {
  icon: 'box',
  en: ['Low stock', '3 items', 'Count SC-08 · Three items are below the branch reorder level. Rahim assigned a shelf check to Farhana before placing an order.'],
  bn: ['মজুত কম', '৩টি পণ্য', 'গণনা SC-08 · তিনটি পণ্যের মজুত শাখার নির্ধারিত সীমার নিচে। নতুন অর্ডারের আগে রহিম ফারহানাকে তাকের পণ্য গুনে দেখতে বলেছেন।']
};
const request = {
  icon: 'file',
  en: ['Expense request', '৳1,250', 'Request EX-24 · Rahim attached a receipt for shelf repairs. A different authorized person must review the request. No payment has been made.'],
  bn: ['খরচের আবেদন', '১,২৫০ টাকা', 'আবেদন EX-24 · রহিম তাক মেরামতের রসিদ দিয়েছেন। অনুমতি আছে এমন অন্য একজনকে আবেদনটি যাচাই করতে হবে। এখনও টাকা দেওয়া হয়নি।']
};
const expiry = {
  icon: 'calendar',
  en: ['Expiry review', '2 batches', 'Check EX-09 · Two batches fall within the next 30 days. Farhana will verify the dates and quantities on the shelf.'],
  bn: ['মেয়াদ যাচাই', '২টি ব্যাচ', 'যাচাই EX-09 · দুটি ব্যাচের মেয়াদ আগামী ৩০ দিনের মধ্যে শেষ হবে। ফারহানা তাকের পণ্যগুলোর তারিখ ও পরিমাণ মিলিয়ে দেখবেন।']
};
const roles = {
  owner: {
    en: ['See what needs a decision.', 'Check sales, follow up on a cash difference or see who requested an expense. Open a row to see the record behind it.'],
    bn: ['কোন কাজে সিদ্ধান্ত দরকার?', 'বিক্রি, নগদ টাকার অমিল বা খরচের আবেদন দেখুন। বিস্তারিত জানতে একটি সারি খুলুন।'],
    records: [{
      icon: 'chart',
      en: ['Net sales', '৳42,850', 'Daily sales report · ৳44,100 in posted sales after discounts, less ৳1,250 in returns. This includes cash and digital sales across all shifts.'],
      bn: ['নিট বিক্রি', '৪২,৮৫০ টাকা', 'দৈনিক প্রতিবেদন · ছাড়ের পর বিক্রি ৪৪,১০০ টাকা। ফেরত ১,২৫০ টাকা। এখানে সব শিফটের নগদ ও ডিজিটাল বিক্রি ধরা হয়েছে।']
    }, cash, stock, request]
  },
  manager: {
    en: ['Plan the next handover.', 'Review the till with the outgoing cashier, assign a shelf count and check which batches need attention.'],
    bn: ['শিফট বদলের প্রস্তুতি নিন।', 'ক্যাশিয়ারের সঙ্গে হিসাব মেলান, মজুত গণনার দায়িত্ব দিন এবং কোন ব্যাচ যাচাই করা দরকার দেখুন।'],
    records: [cash, stock, expiry]
  },
  pharmacist: {
    en: ['Know what to check next.', 'Review the verification queue and check batch dates without exposing patient information in the demo.'],
    bn: ['পরের কাজটি দেখুন।', 'যাচাইয়ের অপেক্ষায় থাকা কাজ ও ব্যাচের মেয়াদ দেখুন। এই ডেমোতে রোগীর কোনো তথ্য নেই।'],
    records: [{
      icon: 'file',
      en: ['Verification queue', '2 waiting', 'Tickets V-17 and V-18 · Both need a qualified reviewer. The cashier cannot complete these sales while the checks are pending.'],
      bn: ['যাচাইয়ের তালিকা', '২টি বাকি', 'টিকিট V-17 ও V-18 · দুটি ক্ষেত্রেই যোগ্য ব্যক্তির যাচাই প্রয়োজন। যাচাই শেষ না হওয়া পর্যন্ত ক্যাশিয়ার বিক্রি সম্পন্ন করতে পারবেন না।']
    }, expiry, stock]
  },
  cashier: {
    en: ['Hand over your shift.', 'Review your own receipts and the count you submitted. A separate reviewer checks the drawer balance.'],
    bn: ['শিফট বুঝিয়ে দিন।', 'নিজের রসিদ ও জমা দেওয়া নগদ টাকার হিসাব দেখুন। অন্য একজন ড্রয়ারের হিসাব যাচাই করবেন।'],
    records: [{
      icon: 'clock',
      en: ['My shift', 'Submitted', 'Shift C-12 · Nadia submitted the closing count at 5:30 pm. The drawer is awaiting independent review.'],
      bn: ['আমার শিফট', 'জমা হয়েছে', 'শিফট C-12 · নাদিয়া বিকেল ৫:৩০টায় নগদ গণনার ফল জমা দিয়েছেন। অন্য একজনের যাচাই বাকি।']
    }, {
      icon: 'file',
      en: ['My receipts', '34 sales', 'Shift C-12 · 26 cash sales and 8 digital sales. The most recent receipt is R-034.'],
      bn: ['আমার রসিদ', '৩৪টি বিক্রি', 'শিফট C-12 · ২৬টি নগদ ও ৮টি ডিজিটাল বিক্রি। সর্বশেষ রসিদ R-034।']
    }, {
      icon: 'money',
      en: ['My closing count', '৳18,300', 'Count CC-12 · Nadia recorded this amount before seeing any expected balance. The submitted count stays on record.'],
      bn: ['আমার নগদ গণনা', '১৮,৩০০ টাকা', 'গণনা CC-12 · নাদিয়া সিস্টেমের হিসাব দেখার আগেই এই পরিমাণ লিখেছেন। জমা দেওয়া হিসাব সংরক্ষিত থাকে।']
    }]
  }
};

const icons = { money: '\uf0d6', box: '\uf1b2', file: '\uf0f6', calendar: '\uf133', chart: '\uf201', clock: '\uf017' };
const byId = id => document.getElementById(id);
const buttons = document.querySelectorAll('[data-role]');
const translations = Array.from(document.querySelectorAll('[data-bn]'), element => ({
  element, en: element.textContent, bn: element.dataset.bn
}));
let language = 'en';
let selected = 'owner';

function showRole(role) {
  const openRows = role === selected ? Array.from(byId('examples').children, row => row.open) : [];
  selected = role;
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.role === role));
  const { records, [language]: [title, description] } = roles[role];
  byId('role-heading').textContent = title;
  byId('role-description').textContent = description;
  const signInUrl = '../shared/index.html?role=' + role;
  byId('workspace').href = '../shared/workspace.html#' + role;
  byId('access').href = signInUrl;
  document.querySelector('.signin').href = signInUrl;
  byId('examples').replaceChildren(...records.map((record, index) => {
    const row = document.createElement('details');
    const summary = document.createElement('summary');
    const icon = document.createElement('i');
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = icons[record.icon];
    const [label, value, detail] = record[language];
    const amount = document.createElement('b');
    amount.textContent = value;
    const note = document.createElement('p');
    note.textContent = detail;
    summary.append(icon, label, amount);
    row.append(summary, note);
    row.open = Boolean(openRows[index]);
    return row;
  }));
}

for (const button of buttons) button.addEventListener('click', () => showRole(button.dataset.role));
byId('language').addEventListener('click', () => {
  language = language === 'en' ? 'bn' : 'en';
  const bangla = language === 'bn';
  document.documentElement.lang = language;
  document.title = bangla ? 'সেবানীড় · ফার্মেসি পরিচালনার ডেমো' : 'Sebanir · Pharmacy operations preview';
  for (const item of translations) item.element.textContent = item[language];
  const label = byId('language').querySelector('span');
  label.lang = bangla ? 'en' : 'bn';
  label.textContent = bangla ? 'English' : 'বাংলা';
  byId('menu').setAttribute('aria-label', bangla ? 'মেনু' : 'Menu');
  document.querySelector('.roles').setAttribute('aria-label', bangla ? 'ভূমিকা বেছে নিন' : 'Preview by role');
  showRole(selected);
});

const menu = byId('menu');
const nav = byId('navigation');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  setMenu(opening);
  if (opening) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
showRole(selected);
