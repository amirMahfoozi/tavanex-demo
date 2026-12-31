'use strict';
const app = document.querySelector('#app'),
  modal = document.querySelector('#modal');
let storage;
try {
  storage = localStorage;
} catch {}
const store = new Tavanex.Store(storage);
let s = store.state;
let filters = {
  search: '',
  vram: 0,
  mode: 'All',
  sort: 'recommended',
  workload: '',
  budget: 0
};
let compare = new Set(),
  tab = 'Overview',
  menu = false,
  toastTimer;
const fa = {
  'Overview': 'نمای کلی',
  'Marketplace': 'بازار پردازش',
  'Projects': 'پروژه‌ها',
  'Project Studio': 'استودیوی پروژه',
  'Provider Console': 'پنل ارائه‌دهنده',
  'Agent Hub': 'مرکز عامل‌ها',
  'Billing': 'امور مالی',
  'Organization': 'سازمان',
  'Notifications': 'اعلان‌ها',
  'Settings': 'تنظیمات',
  'Developer guides': 'راهنمای توسعه',
  'Support': 'پشتیبانی',
  'Workspace': 'فضای کاری',
  'Compute': 'پردازش',
  'Manage': 'مدیریت',
  'Resources': 'منابع',
  'New project': 'پروژه جدید',
  'Explore GPUs': 'مشاهده GPUها',
  'Open project': 'باز کردن پروژه',
  'Book GPU': 'رزرو GPU',
  'Offer details': 'جزئیات پیشنهاد',
  'Active compute': 'پردازش فعال',
  'Renamed project': 'نام پروژه',
  'Files & data': 'فایل‌ها و داده‌ها',
  'Environment': 'محیط اجرا',
  'Experiments': 'آزمایش‌ها',
  'Artifacts': 'خروجی‌ها',
  'Agents': 'عامل‌ها',
  'Release compute': 'آزادسازی پردازش',
  'Run experiment': 'اجرای آزمایش',
  'Connect hardware': 'اتصال سخت‌افزار',
  'New agent': 'عامل جدید',
  'Search GPU or provider': 'جستجوی GPU یا ارائه‌دهنده',
  'Start demo': 'شروع نمایش',
  'Public website': 'وب‌سایت',
  'Demo mode': 'حالت نمایشی',
  'Reset demo': 'بازنشانی نمایش',
  'Cancel': 'لغو',
  'Close': 'بستن',
  'Confirm': 'تأیید',
  'Save': 'ذخیره',
  'Project name': 'نام پروژه',
  'Description': 'توضیحات',
  'Create project': 'ایجاد پروژه',
  'Upload file': 'بارگذاری فایل',
  'Import Git': 'وارد کردن Git',
  'Available': 'در دسترس',
  'Unavailable': 'غیردر دسترس',
  'Guaranteed': 'تضمینی',
  'Interruptible': 'وقفه‌پذیر',
  'Active': 'فعال',
  'Scheduled': 'زمان‌بندی شده',
  'Provisioning': 'در حال آماده‌سازی',
  'Completed': 'تکمیل شده',
  'Running': 'در حال اجرا',
  'Released': 'آزاد شده',
  'Failed': 'ناموفق',
  'Budget': 'بودجه',
  'Theme': 'پوسته',
  'Language': 'زبان',
  'Light': 'روشن',
  'Dark': 'تیره',
  'Consumer': 'مصرف‌کننده',
  'Provider': 'ارائه‌دهنده',
  'Agent': 'عامل',
  'Account': 'حساب کاربری',
  'Personal workspace': 'فضای کاری شخصی',
  'Learn more': 'اطلاعات بیشتر',
  'Compare': 'مقایسه',
  'Details': 'جزئیات',
  'Storage': 'ذخیره‌سازی',
  'Download': 'دریافت',
  'Toman': 'تومان',
  'per hour': 'هر ساعت',
  'No active compute': 'پردازش فعالی وجود ندارد',
  'Help & support': 'راهنما و پشتیبانی'
};
Object.assign(fa, {
  'Active agents': 'عامل‌های فعال',
  'Pending approvals': 'درخواست‌های تأیید',
  'Agent spend': 'هزینه عامل‌ها',
  'Connected agents': 'عامل‌های متصل',
  'Approval requests': 'درخواست‌های تأیید',
  'Agent activity': 'فعالیت عامل‌ها',
  'Integration setup': 'راه‌اندازی یکپارچه‌سازی',
  'Scoped demonstration grants': 'مجوزهای محدود نمایشی',
  'User authorization required': 'نیازمند تأیید کاربر',
  'Authorized demo amounts': 'مبالغ مجاز نمایشی',
  'Authorize external agents to act on a project with explicit scopes, expiry and spending boundaries.': 'به عامل‌های خارجی مجوز پروژه با دامنه دسترسی، مدت اعتبار و سقف هزینه مشخص بدهید.',
  'Each grant is restricted to selected operations and one project.': 'هر مجوز به عملیات انتخابی و یک پروژه محدود است.',
  'No agents connected': 'هیچ عاملی متصل نیست',
  'Create a scoped agent grant to operate this workspace.': 'برای این فضای کاری مجوز محدود ایجاد کنید.',
  'Authorize or deny spending outside an existing grant.': 'هزینه خارج از مجوز موجود را تأیید یا رد کنید.',
  'No approval requests': 'درخواستی برای تأیید وجود ندارد',
  'Agent requests outside limits appear here.': 'درخواست‌های خارج از سقف مجاز در اینجا نمایش داده می‌شوند.',
  'Audit trail of demonstration operations.': 'سوابق عملیات نمایشی',
  'Agent operations': 'عملیات عامل',
  'Revoke access': 'لغو دسترسی',
  'Authorized amount': 'مبلغ مجاز',
  'Agent name': 'نام عامل',
  'Authorized project': 'پروژه مجاز',
  'Spending limit (toman)': 'سقف هزینه (تومان)',
  'Authorization (days)': 'اعتبار (روز)',
  'Authorization mode': 'روش مجوز',
  'Permission scopes': 'دامنه دسترسی',
  'Create grant': 'ایجاد مجوز',
  'Approval': 'تأیید دستی',
  'Budget autonomy': 'خودمختاری با بودجه',
  'Approve': 'تأیید',
  'Deny': 'رد',
  'Active compute': 'پردازش فعال',
  'Available budget': 'بودجه آزاد',
  'Compute reservations': 'رزروهای پردازش',
  'Recent activity': 'فعالیت اخیر',
  'Persistent workspaces': 'فضاهای کاری ماندگار',
  'Reservations in this browser': 'رزروها در این مرورگر',
  'Illustrative organization funds': 'موجودی نمایشی سازمان',
  'Submitted demonstration jobs': 'کارهای نمایشی ثبت‌شده',
  'Your projects, compute and experiments in one place.': 'پروژه‌ها، پردازش و آزمایش‌ها در یک مکان.',
  'View all': 'مشاهده همه',
  'Start from a persistent, empty workspace.': 'با یک فضای کاری خالی و ماندگار شروع کنید.',
  'Workload recommendation': 'پیشنهاد بر اساس کار',
  'Search GPU or provider': 'جستجوی GPU یا ارائه‌دهنده',
  'Minimum VRAM': 'حداقل حافظه GPU',
  'Rental terms': 'شرایط اجاره',
  'Sort by': 'مرتب‌سازی',
  'Any memory': 'هر ظرفیت حافظه',
  'Recommended': 'پیشنهادی',
  'Lowest price': 'کمترین قیمت',
  'Highest memory': 'بیشترین حافظه',
  'All': 'همه',
  'GPU memory': 'حافظه GPU',
  'Rental type': 'نوع اجاره',
  'Reliability (demo)': 'قابلیت اطمینان (نمایشی)',
  'Example listings · availability checked when booking': 'فهرست نمونه · بررسی ظرفیت هنگام رزرو',
  'Reserve': 'رزرو',
  'Duration (hours)': 'مدت (ساعت)',
  'Start': 'شروع',
  'Estimated authorization': 'برآورد مجوز هزینه',
  'Confirm reservation': 'تأیید رزرو',
  'Attach compute': 'اتصال پردازش',
  'View compute': 'مشاهده پردازش',
  'Edit project': 'ویرایش پروژه',
  'Workspace ready': 'فضای کاری آماده',
  'Detached': 'بدون اتصال',
  'Project lifecycle': 'چرخه عمر پروژه',
  'Recent project files': 'فایل‌های اخیر پروژه',
  'Temporary compute reservation': 'رزرو موقت پردازش',
  'Connected resource': 'منبع متصل',
  'Rental estimate': 'برآورد اجاره',
  'Ends': 'پایان',
  'Extend rental': 'تمدید اجاره',
  'Execution access': 'دسترسی اجرایی',
  'Open': 'باز کردن',
  'No experiments': 'آزمایشی وجود ندارد',
  'Experiment name': 'نام آزمایش',
  'Submit job': 'ارسال کار',
  'Logs': 'گزارش اجرا',
  'Retry': 'تلاش مجدد',
  'View artifacts': 'مشاهده خروجی‌ها',
  'Progress': 'پیشرفت',
  'Resume': 'ادامه از نقطه بازیابی',
  'Upload file': 'بارگذاری فایل',
  'Choose a text file': 'انتخاب فایل متنی',
  'File type': 'نوع فایل',
  'Name': 'نام',
  'Type': 'نوع',
  'Size': 'حجم',
  'Actions': 'عملیات',
  'Project': 'پروژه',
  'Status': 'وضعیت',
  'Repository URL': 'نشانی مخزن',
  'Branch': 'شاخه',
  'Import reference': 'وارد کردن مرجع',
  'Prepared environment': 'محیط آماده',
  'Published resources': 'منابع منتشرشده',
  'Connected hardware': 'سخت‌افزارهای متصل',
  'Active rentals': 'اجاره‌های فعال',
  'Provider earnings': 'درآمد ارائه‌دهنده',
  'Hardware inventory': 'موجودی سخت‌افزار',
  'Connect your first GPU': 'اولین GPU خود را متصل کنید',
  'No rentals': 'اجاره‌ای وجود ندارد',
  'Provider analytics': 'تحلیل ارائه‌دهنده',
  'Rentals & calendar': 'اجاره‌ها و تقویم',
  'Provider name': 'نام ارائه‌دهنده',
  'GPU model': 'مدل GPU',
  'GPU count': 'تعداد GPU',
  'CPU cores': 'هسته‌های CPU',
  'Hourly price (toman)': 'قیمت ساعتی (تومان)',
  'Publish demo resource': 'انتشار منبع نمایشی',
  'Availability': 'دسترس‌پذیری',
  'Edit price': 'ویرایش قیمت',
  'Publication': 'انتشار',
  'Published': 'منتشرشده',
  'Unpublished': 'منتشرنشده',
  'Internal use starts': 'شروع استفاده داخلی',
  'Internal use ends': 'پایان استفاده داخلی',
  'Organization budget': 'بودجه سازمان',
  'Reserved': 'رزروشده',
  'Metered usage': 'مصرف محاسبه‌شده',
  'Rental receipts': 'رسیدهای اجاره',
  'No receipts yet': 'هنوز رسیدی وجود ندارد',
  'Export receipts': 'دریافت رسیدها',
  'Edit budget': 'ویرایش بودجه',
  'Settlement & adjustments': 'تسویه و تعدیلات',
  'Provider net': 'خالص ارائه‌دهنده',
  'Commission': 'کارمزد',
  'Minutes': 'دقیقه',
  'Amount': 'مبلغ',
  'Date': 'تاریخ',
  'Illustrative': 'نمایشی',
  'Organization name': 'نام سازمان',
  'Members': 'اعضا',
  'Add demo member': 'افزودن عضو نمایشی',
  'Role': 'نقش',
  'Edit organization': 'ویرایش سازمان',
  'Owner': 'مالک',
  'Activity history': 'سوابق فعالیت',
  'Notifications': 'اعلان‌ها',
  'Security': 'امنیت',
  'Appearance': 'ظاهر',
  'Demo data': 'داده‌های نمایشی',
  'New support ticket': 'درخواست پشتیبانی جدید',
  'Support requests': 'درخواست‌های پشتیبانی',
  'Subject': 'موضوع',
  'Category': 'دسته',
  'Submit demo request': 'ثبت درخواست نمایشی',
  'No files yet': 'هنوز فایلی وجود ندارد',
  'No activity': 'فعالیتی وجود ندارد',
  'No matching GPUs': 'GPU مطابق یافت نشد',
  'Clear filters': 'پاک کردن فیلترها',
  'Clear': 'پاک کردن',
  'Find matches': 'یافتن گزینه‌ها',
  'Workload': 'نوع کار',
  'Maximum hourly budget (toman)': 'حداکثر بودجه ساعتی (تومان)',
  'Project Studio': 'استودیوی پروژه',
  'A browser-local interactive experience.': 'تجربه تعاملی در مرورگر شما.',
  'Private compute architecture': 'معماری پردازش خصوصی',
  'Agent integration': 'یکپارچه‌سازی عامل',
  'Trust & performance': 'اعتماد و کارایی',
  'Public demo': 'نمایش عمومی',
  'No active compute': 'پردازش فعالی وجود ندارد',
  'Development guides': 'راهنمای توسعه',
  'Connect authorized capacity, choose when to share it, and track demo rentals.': 'ظرفیت مجاز را متصل کنید، زمان اشتراک را انتخاب کنید و اجاره‌های نمایشی را پیگیری کنید.',
  'Demo budget, usage receipts, commissions and settlement status.': 'بودجه، رسید مصرف، کارمزد و وضعیت تسویه نمایشی.',
  'Shared workspace, member roles and authorized budget.': 'فضای کاری مشترک، نقش اعضا و بودجه مجاز.',
  'Control the local demonstration interface and reset sample data.': 'رابط نمایش محلی و بازنشانی داده‌ها را مدیریت کنید.',
  'Your local audit trail and important events.': 'سوابق محلی و رخدادهای مهم شما.',
  'Provider inventory and rental records': 'موجودی و سوابق اجاره ارائه‌دهنده',
  'No actual settlement': 'بدون تسویه واقعی'
});

function localize(root) {
  if (s.lang !== 'fa') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.nodeValue.trim();
    if (fa[text] && !node.parentElement?.closest('pre,textarea,code')) node.nodeValue = node.nodeValue.replace(text, fa[text]);
  }
}
const tr = x => s.lang === 'fa' ? (fa[x] || x) : x,
  dual = (en, pe) => s.lang === 'fa' ? pe : en;
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
} [c]));
const num = x => Math.round(x).toLocaleString(s.lang === 'fa' ? 'fa-IR' : 'en-US'),
  money = x => `${num(x)} ${tr('Toman')}`,
  date = x => new Date(x).toLocaleString(s.lang === 'fa' ? 'fa-IR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }),
  now = () => Date.now();
const icons = {
  home: '<path d="M3 11 12 3l9 8v9H4v-9M9 20v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  folder: '<path d="M3 6h7l2 2h9v12H3z"/>',
  gpu: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="9" cy="12" r="3"/><circle cx="16" cy="12" r="2"/><path d="M5 18v2m3-2v2m3-2v2m10-9h2"/>',
  agent: '<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4M2 12v4m20-4v4M9 12h.1m6 0h.1M9 16h6"/>',
  wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18M16 13h5v4h-5a2 2 0 0 1 0-4Z"/>',
  users: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',
  bell: '<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 21h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3 1 3h4l1-3 3 2-1 3 2 3 3 1-1 4-3-1-2 2 1 3-3 2-2-3h-3l-2 3-3-2 1-3-2-2-3 1-1-4 3-1 2-3-1-3z"/>',
  book: '<path d="M4 3h14a2 2 0 0 1 2 2v15H6a3 3 0 0 1 0-6h14M6 3a2 2 0 0 0-2 2v12"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3h.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h5m-9 5h4m-4 4h4"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  shield: '<path d="M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6zM8 12l3 3 5-6"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  download: '<path d="M12 4v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon: '<path d="M20 14A9 9 0 0 1 10 4a9 9 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  link: '<path d="M10 14 14 10m-5 6-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m3 1 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>',
  power: '<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',
  chart: '<path d="M4 20h17M6 16v-5m5 5V6m5 10V9m5 7V3"/>'
};
const ico = name => `<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">${icons[name]||icons.grid}</svg></span>`;
const btn = (label, action, cls = '', icon = '', data = '') => `<button type="button" class="btn ${cls}" data-action="${esc(action)}" ${!label?'aria-label="'+esc(action)+'"':''} ${data}>${icon?ico(icon):''}${esc(tr(label))}</button>`;
const link = (label, route, cls = '', icon = '') => `<a class="btn ${cls}" href="#${esc(route)}" ${!label?'aria-label="'+esc(route)+'"':''}>${icon?ico(icon):''}${esc(tr(label))}</a>`;
const brand = '<img class="brand" src="assets/brand.png" alt="Tavanex — Power, shared.">';
const pill = (status) => `<span class="pill ${['Failed','Revoked','Denied','Interrupted','Unavailable','Cancelled'].includes(status)?'bad':['Provisioning','Scheduled','Pending','Interruptible'].includes(status)?'warn':['Released','Ended','Completed','Offline','Unpublished'].includes(status)?'neutral':''}"><span class="status-dot"></span>${esc(tr(status))}</span>`;
const empty = (title, desc, action = '') => `<div class="empty"><h3>${esc(tr(title))}</h3><p>${esc(desc)}</p>${action}</div>`;
const field = (label, name, opts = {}) => `<div class="field ${opts.cls||''}"><label for="f-${name}">${esc(tr(label))}</label>${opts.options?`<select id="f-${name}" name="${name}">${opts.options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(opts.value)?'selected':''}>${esc(tr(l))}</option>`}).join('')}</select>`:opts.type==='textarea'?`<textarea id="f-${name}" name="${name}" ${opts.required?'required':''}>${esc(opts.value||'')}</textarea>`:`<input id="f-${name}" name="${name}" type="${opts.type||'text'}" value="${esc(opts.value??'')}" placeholder="${esc(opts.placeholder||'')}" ${opts.required?'required':''} ${opts.min!==undefined?'min="'+opts.min+'"':''} ${opts.max!==undefined?'max="'+opts.max+'"':''} ${opts.step?'step="'+opts.step+'"':''}>`}${opts.help?`<small>${esc(opts.help)}</small>`:''}</div>`;
const form = (action, body, label = 'Confirm', data = '') => `<form data-form="${action}" ${data}>${body}<div class="error" role="alert"></div><div class="modal-actions">${btn('Cancel','close') }<button class="btn primary" type="submit">${esc(tr(label))}</button></div></form>`;
const heading = (title, desc, actions = '') => `<div class="page-title between"><div><h1>${esc(tr(title))}</h1><p>${esc(desc)}</p></div><div class="row">${actions}</div></div>`;
const metric = (title, val, sub, icon) => `<div class="panel"><div class="between"><small>${esc(tr(title))}</small><span class="metric-icon">${ico(icon)}</span></div><div class="metric">${val}</div><small>${esc(sub)}</small></div>`;
const section = (title, desc, body, action = '') => `<section class="panel"><div class="section-head between"><div><h2>${esc(tr(title))}</h2>${desc?`<p>${esc(desc)}</p>`:''}</div>${action}</div>${body}</section>`;
const projectOptions = () => s.projects.map(p => [p.id, p.name]);
const offerOptions = () => s.offers.filter(o => o.available).map(o => [o.id, `${o.model} · ${money(o.price)}/h`]);

function navigate(route) {
  if (location.hash === '#' + route) render();
  else location.hash = route;
}

function notify(message) {
  clearTimeout(toastTimer);
  document.querySelector('#toast').textContent = message;
  toastTimer = setTimeout(() => document.querySelector('#toast').textContent = '', 4500);
}

function show(title, body, wide = false) {
  modal.className = wide ? 'wide' : '';
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${esc(tr(title))}</h2>${btn('Close','close','icon','close')}</div><div class="modal-body">${body}</div>`;
  localize(modal);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector('input,select,textarea,button')?.focus();
}

function confirm(title, desc, action, data = '') {
  show(title, form(action, `<p>${esc(desc)}</p>`, title, data));
}

function download(name, content) {
  const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8'
    }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const navGroups = [
  ['Workspace', [
    ['dashboard', 'Overview', 'home'],
    ['market', 'Marketplace', 'grid'],
    ['projects', 'Projects', 'folder']
  ]],
  ['Manage', [
    ['provider', 'Provider Console', 'gpu'],
    ['agents', 'Agent Hub', 'agent'],
    ['billing', 'Billing', 'wallet'],
    ['organization', 'Organization', 'users']
  ]],
  ['Resources', [
    ['notifications', 'Notifications', 'bell'],
    ['docs', 'Developer guides', 'book'],
    ['support', 'Support', 'help'],
    ['settings', 'Settings', 'settings']
  ]]
];
const navName = route => navGroups.flatMap(g => g[1]).find(n => n[0] === route)?.[1] || 'Project Studio';

function shell(route, body) {
  const group = route.startsWith('project/') ? 'projects' : route;
  return `<div class="shell"><aside class="sidebar ${menu?'open':''}"><a href="#home">${brand}</a><div class="orgbox"><span class="avatar">${esc(s.org.slice(0,2).toUpperCase())}</span><div><strong>${esc(s.org)}</strong><small>${dual('Demo organization','سازمان نمایشی')}</small></div></div>${navGroups.map(([label,nav])=>`<div class="side-label">${esc(tr(label))}</div>${nav.map(([r,n,i])=>`<a class="nav-link ${group===r?'active':''}" ${group===r?'aria-current="page"':''} href="#${r}">${ico(i)}${esc(tr(n))}</a>`).join('')}`).join('')}<div class="side-foot"><div class="rule" style="background:#2b3850"></div><a class="nav-link" href="#home">${ico('globe')}${esc(tr('Public website'))}</a><small class="mini">Tavanex · MVP 0.4 demo</small></div></aside><div class="mainwrap"><header class="topbar"><div class="row">${btn('','menu','menu-toggle icon','menu')}<span class="crumb">Tavanex /</span><strong>${esc(tr(navName(group)))}</strong></div><div class="row">${btn(s.lang==='en'?'فارسی':'English','language','text','globe')}${btn('','theme','icon',s.theme==='light'?'moon':'sun')}${link('','notifications','icon','bell')}<span class="avatar" title="Demo researcher">DR</span></div></header><div class="demo-strip"><span><strong>${esc(tr('Demo mode'))}</strong> · ${dual('Illustrative compute, balances and agent actions. Your changes stay in this browser.','پردازش، موجودی و عملکرد عامل‌ها نمایشی است. تغییرات در مرورگر شما ذخیره می‌شود.')}</span><button data-action="reset">${esc(tr('Reset demo'))}</button></div><main class="content" id="main">${body}</main></div></div>`;
}

function art() {
  return `<div class="console-art" aria-label="Illustrative project interface"><div class="art-head"><div class="art-dots"><i></i><i></i><i></i></div><span>Project Studio</span><span style="color:#66ebd7">DEMO</span></div><div class="art-body"><div class="art-project"><span class="avatar">${ico('folder')}</span><div><h3>Atlas / Image classifier</h3><small>Persistent workspace · PyTorch environment</small></div></div><div class="art-flow"></div><div class="art-grid"><div class="art-card"><div class="row"><strong>Compute attached</strong><span class="pill">Active</span></div><div class="metric">A100 <small>80 GB</small></div><small>Guaranteed rental</small></div><div class="art-card"><strong>Training progress</strong><div class="metric">68%</div><div class="progress"><i style="width:68%"></i></div><small>Illustrative experiment</small></div></div><div class="art-code">[agent] Scope validated: atlas / execute<br>[gpu] Environment ready · CUDA<br><span style="color:#e1f4ef">[job] Epoch 7/10 · checkpoint saved</span><br>[budget] Within authorized limit</div><div class="art-caption">Illustrative experience · files and checkpoints remain after release</div></div></div>`;
}

function landing() {
  return `<div class="landing"><header class="landnav"><a href="#home">${brand}</a><nav><a href="#market">${tr('Marketplace')}</a><a href="#provider">${tr('Provider')}</a><a href="#agents">${tr('Agent Hub')}</a><a href="#docs">${tr('Developer guides')}</a></nav><div class="row">${btn(s.lang==='en'?'فارسی':'English','language','ghost')}${link('Start demo','dashboard','bright')}</div></header><main id="main"><section class="hero"><div><div class="eyebrow">${dual('Managed compute marketplace','بازار مدیریت‌شده پردازش')}</div><h1>${dual('Compute when you need it.','وقتی نیاز دارید، پردازش کنید.')}<span>${dual("Earn when you don't.",'وقتی ندارید، درآمد کسب کنید.')}</span></h1><p>${dual('Find the right GPU, attach it to your project, and get back to the work that matters. Share unused infrastructure on your terms.','پردازنده گرافیکی مناسب خود را پیدا کنید، آن را به پروژه متصل کنید و به پژوهش خود بپردازید. ظرفیت آزاد خود را با شرایط دلخواه به اشتراک بگذارید.')}</p><div class="row">${link('Start demo','dashboard','bright','grid')}${link('Explore GPUs','market','ghost','gpu')}</div><p class="fine">${dual('Interactive public MVP · No signup, payment or private infrastructure access','نسخه نمایشی تعاملی · بدون ثبت‌نام، پرداخت یا دسترسی به منابع خصوصی')}</p></div>${art()}</section><section class="land-section"><div class="between"><div><div class="eyebrow">${dual('Discover capacity','کشف ظرفیت')}</div><h2>${dual('The right compute for your next idea.','پردازش مناسب برای ایده بعدی شما.')}</h2></div>${link('Explore GPUs','market','primary')}</div><p class="intro">${dual('Compare memory, rental terms, hourly prices and provider reliability. Choose directly or get a workload-based shortlist.','حافظه، شرایط اجاره، قیمت ساعتی و اعتبار ارائه‌دهنده را مقایسه کنید.')}</p><div class="land-offers">${s.offers.slice(0,3).map(o=>offerCard(o,true)).join('')}</div><p class="small" style="margin-top:13px">Illustrative inventory and prices, shown in toman/hour.</p></section><div class="land-muted"><section class="land-section land-feature"><div><div class="eyebrow">Projects, made portable</div><h2>One workspace. Compute when needed.</h2><p class="intro">Keep code, environments, datasets and results together. Change hardware as your experiment grows.</p>${link('Open project','project/'+s.projects[0].id,'primary','folder')}</div><div class="panel stack"><div class="step"><span class="metric-icon">${ico('folder')}</span><div><h3>Create your workspace</h3><p>Import a repository or upload a file. Choose a reproducible environment.</p></div></div><div class="step"><span class="metric-icon">${ico('gpu')}</span><div><h3>Attach a resource</h3><p>See rental terms and spending estimates before you reserve.</p></div></div><div class="step"><span class="metric-icon">${ico('activity')}</span><div><h3>Run, monitor and retrieve</h3><p>Track workloads, save results and release compute without losing your project.</p></div></div></div></section></div><section class="land-section land-feature"><div><div class="eyebrow">For infrastructure owners</div><h2>Capacity on your terms.</h2><p class="intro">Publish idle hardware, define scheduling and price, reserve time for internal work, and track utilization and earnings.</p>${link('Provider Console','provider','primary','gpu')}</div><div class="panel stack"><div class="between"><div><h3>Provider control</h3><p>Illustrative sharing schedule</p></div><span class="pill">Demo</span></div><div class="chart">${[35,64,76,45,91,52,30,82,63,90,35,48].map((h,i)=>`<i class="bar ${i%3===0?'alt':''}" style="height:${h}%"></i>`).join('')}</div><div class="chart-labels"><span>Internal use</span><span>Available for rental</span></div><div class="rule"></div><div class="between"><span>Guaranteed bookings</span><strong>Protected window</strong></div><div class="between"><span>Hardware safety</span><strong>Provider policy</strong></div></div></section><div class="land-muted"><section class="land-section land-feature"><div><div class="eyebrow">Agent-native computing</div><h2>Let your agent handle the infrastructure.</h2><p class="intro">Grant project-specific authority, decide what can be spent, approve requests and revoke access at any time. Explore MCP, CLI and API workflows.</p>${link('Agent Hub','agents','primary','agent')}${link('Developer guides','docs','text','book')}</div><div class="panel stack"><div class="between"><h3>Agent authorization</h3><span class="pill">Scoped</span></div><div class="list-item"><span>Read workspace</span>${ico('check')}</div><div class="list-item"><span>Allocate compute</span><span class="pill warn">Approval required</span></div><div class="list-item"><span>Spending limit</span><strong>120,000 toman</strong></div><div class="note">Every action is recorded in an activity history. Demo credentials never grant access to private infrastructure.</div></div></section></div><section class="land-section"><div class="eyebrow">Trust by design</div><h2>Clear commitments from discovery to release.</h2><div class="grid g3"><div class="panel"><span class="metric-icon">${ico('shield')}</span><h3 style="margin-top:12px">Scoped access</h3><p>Role, workspace, duration and spending boundaries. Private execution requires a reviewed deployment.</p></div><div class="panel"><span class="metric-icon">${ico('wallet')}</span><h3 style="margin-top:12px">Transparent estimates</h3><p>See planned costs and demo usage receipts in toman. No real payment in the MVP.</p></div><div class="panel"><span class="metric-icon">${ico('folder')}</span><h3 style="margin-top:12px">Persistent work</h3><p>Separate the lifecycle of the project, rental and experiment. Recover from saved checkpoints.</p></div></div></section><section class="land-cta"><h2>Ready to explore Tavanex?</h2><p>Experience the researcher, provider and agent journeys in your own browser.</p>${link('Start demo','dashboard','bright')}</section></main><footer class="land-footer">${brand}<span>Sharif University of Technology · SRE MVP</span><div class="row"><a href="#docs">Developer guides</a><a href="#support">Support</a></div></footer></div>`;
}

function listProjects() {
  return s.projects.map(p => `<article class="panel project-card"><div class="between"><span class="project-symbol">${ico('folder')}</span>${pill(store.active(p.id)?.status||'Workspace ready')}</div><div><h3>${esc(p.name)}</h3><p>${esc(p.description||'Persistent computational workspace')}</p></div><small>${esc(p.environment)} · ${p.files.length} files · ${p.jobs.length} experiments</small><div class="card-footer"><small>Created ${date(p.created)}</small>${link('Open project','project/'+p.id,'primary')}</div></article>`).join('');
}

function activity(limit = 6, type = '') {
  const es = s.events.filter(e => !type || e.type === type).slice(0, limit);
  return es.length ? `<div class="timeline">${es.map(e=>`<div class="timeline-item"><span class="timeline-icon">${ico(e.type==='agent'?'agent':e.type==='compute'?'gpu':e.type==='job'?'activity':e.type==='provider'?'gpu':'bell')}</span><div><strong style="font-size:.87rem">${esc(e.message)}</strong><p>${date(e.at)}</p></div></div>`).join('')}</div>` : empty('No activity', 'Actions will appear here.');
}

function dashboard() {
  const active = s.rentals.filter(r => ['Active', 'Scheduled', 'Provisioning'].includes(r.status));
  return heading('Overview', dual('Your projects, compute and experiments in one place.', 'پروژه‌ها، پردازش و آزمایش‌ها در یک مکان.'), btn('New project', 'newProject', 'primary', 'plus') + link('Explore GPUs', 'market', '', 'gpu')) + `<div class="grid g4">${metric('Projects',num(s.projects.length),'Persistent workspaces','folder')}${metric('Active compute',num(active.length),'Reservations in this browser','gpu')}${metric('Available budget',num(store.remaining())+' <small>toman</small>','Illustrative organization funds','wallet')}${metric('Experiments',num(s.projects.flatMap(p=>p.jobs).length),'Submitted demonstration jobs','activity')}</div><div style="height:24px"></div><div class="section-head between"><h2>${tr('Projects')}</h2>${link('View all','projects','text')}</div><div class="grid g3">${listProjects()}<article class="panel project-card" style="border-style:dashed;justify-content:center;align-items:center;text-align:center"><span class="project-symbol">${ico('plus')}</span><h3>${tr('New project')}</h3><p>Start from a persistent, empty workspace.</p>${btn('Create project','newProject','primary')}</article></div><div style="height:23px"></div><div class="widecols">${section('Compute reservations','Active and upcoming demo rentals.',active.length?rentalsTable(active):empty('No active compute','Attach a GPU to your project to begin an experiment.',link('Explore GPUs','market','primary','gpu')))}${section('Recent activity','All actions are recorded locally.',activity())}</div>`;
}

function projects() {
  return heading('Projects', dual('Keep files, environments and results across rentals.', 'فایل‌ها، محیط‌ها و نتایج را در اجاره‌های مختلف حفظ کنید.'), btn('New project', 'newProject', 'primary', 'plus')) + `<div class="grid g3">${listProjects()}</div>`;
}

function offerCard(o, publicPage = false) {
  const free = o.available && !store.overlaps(o.id, now(), now() + 60000);
  return `<article class="panel offer"><div class="offer-top"><div class="gpu-icon">${ico('gpu')}</div><div style="min-width:0"><h3>${esc(o.model)}</h3><small>${esc(o.provider)} · ${esc(o.region)}</small><div style="margin-top:5px">${pill(free?'Available':'Unavailable')}</div></div></div><div class="offer-specs"><div class="spec">GPU memory<strong>${o.vram} GB</strong></div><div class="spec">CPU / RAM<strong>${o.cpu} vCPU / ${o.ram} GB</strong></div><div class="spec">Rental type<strong>${esc(tr(o.mode))}</strong></div><div class="spec">Reliability (demo)<strong>${o.reliability?o.reliability+'%':'New offer'}</strong></div></div><div class="offer-bottom"><div class="between"><div class="price">${num(o.price)} <small>toman/h</small></div>${publicPage?link('Details','market','primary'):btn('Offer details','details','','',`data-id="${o.id}"`)}</div>${!publicPage?`<div class="between" style="margin-top:12px"><label class="choice mini"><input type="checkbox" data-compare="${o.id}" ${compare.has(o.id)?'checked':''}> ${tr('Compare')}</label>${btn('Book GPU','book','primary','',`data-id="${o.id}"`)}</div>`:''}</div></article>`;
}

function marketplace() {
  let offers = s.offers.filter(o => (!filters.search || (o.model + ' ' + o.provider + ' ' + o.region).toLowerCase().includes(filters.search.toLowerCase())) && o.vram >= Number(filters.vram) && (!filters.budget || o.price <= Number(filters.budget)) && (filters.mode === 'All' || o.mode === filters.mode));
  offers.sort((a, b) => filters.sort === 'price' ? a.price - b.price : filters.sort === 'memory' ? b.vram - a.vram : Number(b.available) - Number(a.available) || Number(b.mode === 'Guaranteed') - Number(a.mode === 'Guaranteed') || a.price - b.price);
  return heading('Marketplace', dual('Discover and compare illustrative GPU offers, then attach compute to a project.', 'پیشنهادهای نمایشی GPU را بررسی، مقایسه و به پروژه متصل کنید.'), btn('Workload recommendation', 'recommend', 'primary', 'search')) + `<div class="panel" style="margin-bottom:20px"><form id="filters" class="filters">${field('Search GPU or provider','search',{value:filters.search,cls:'search',placeholder:'e.g. A100, Nexa'})}${field('Minimum VRAM','vram',{options:[['0','Any memory'],['24','24 GB+'],['48','48 GB+'],['80','80 GB+']],value:filters.vram})}${field('Rental terms','mode',{options:['All','Guaranteed','Interruptible'],value:filters.mode})}${field('Sort by','sort',{options:[['recommended','Recommended'],['price','Lowest price'],['memory','Highest memory']],value:filters.sort})}</form>${filters.workload?`<div class="note" style="margin-top:12px">${esc(filters.workload)} · ${filters.vram} GB+ VRAM · Max ${money(filters.budget)}/h. Estimates are selection heuristics; measure your actual workload. ${btn('Clear recommendation','clearFilters','text')}</div>`:''}</div><div class="section-head between"><h2>${offers.length} ${dual('GPU offers','پیشنهاد GPU')}</h2><small>Example listings · availability checked when booking</small></div><div class="grid g3">${offers.length?offers.map(o=>offerCard(o)).join(''):empty('No matching GPUs','Change your filters or budget.',btn('Clear filters','clearFilters'))}</div>${compare.size?`<div class="comparebar" style="margin-top:14px"><span>${compare.size} selected for comparison</span><div class="row">${btn('Clear','clearCompare','ghost')}${btn('Compare','compare','bright')}</div></div>`:''}`;
}

function rentalsTable(rs) {
  return `<div class="tablewrap"><table><thead><tr><th>GPU</th><th>Project</th><th>Status</th><th>Ends</th><th>Authorized estimate</th><th>Action</th></tr></thead><tbody>${rs.map(r=>`<tr><td><strong>${esc(r.model)}</strong></td><td>${esc(store.getProject(r.pid).name)}</td><td>${pill(r.status)}</td><td>${date(r.end)}</td><td>${money(r.cost)}</td><td>${link('Open project','project/'+r.pid,'text')}</td></tr>`).join('')}</tbody></table></div>`;
}

function projectStudio(pid) {
  let p;
  try {
    p = store.getProject(pid);
  } catch {
    return heading('Project unavailable', 'Choose a workspace.', link('Projects', 'projects', 'primary'));
  }
  const r = store.active(pid);
  const tabs = ['Overview', 'Files & data', 'Environment', 'Compute', 'Experiments', 'Artifacts', 'Agents'];
  let body = '';
  if (tab === 'Overview') {
    body = `<div class="grid g3">${metric('Files & data',p.files.length,'Saved in the demonstration workspace','folder')}${metric('Experiments',p.jobs.length,'Illustrative jobs','activity')}${metric('Active compute',r?esc(r.model):'Detached',r?tr(r.status):'Attach a GPU when ready','gpu')}</div><div class="widecols" style="margin-top:16px">${section('Project lifecycle','Your assets stay available when compute is released.',`<div class="step"><span class="metric-icon">${ico('folder')}</span><div><h3>Workspace ready</h3><p>${p.files.length} file(s) · ${esc(p.environment)}</p></div></div><div class="step"><span class="metric-icon">${ico('gpu')}</span><div><h3>${r?esc(r.model):tr('No active compute')}</h3><p>${r?`${tr(r.status)} · ${money(r.cost)} authorized`:'Find suitable hardware and attach it temporarily.'}</p></div></div><div class="step"><span class="metric-icon">${ico('activity')}</span><div><h3>Experiment and results</h3><p>${p.jobs.length} jobs · ${p.files.filter(f=>['Artifact','Checkpoint'].includes(f.type)).length} saved outputs</p></div></div>`,r?btn('View compute','projectTab','primary','','data-tab="Compute"'):btn('Attach compute','attach','primary','gpu',`data-pid="${p.id}"`))}${section('Recent project files','Persisted locally across rental release.',p.files.length?p.files.slice(0,6).map(f=>`<div class="list-item"><span class="metric-icon">${ico('file')}</span><div class="item-main"><strong>${esc(f.name)}</strong><p>${esc(f.type)}</p></div>${btn('Details','viewFile','text','',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}</div>`).join(''):empty('No files yet','Upload a file or import a Git repository.'),btn('Upload file','upload','','upload',`data-pid="${p.id}"`))}</div>`;
  } else if (tab === 'Files & data' || tab === 'Artifacts') {
    const files = tab === 'Artifacts' ? p.files.filter(f => ['Artifact', 'Checkpoint'].includes(f.type)) : p.files;
    body = section(tab, tab === 'Artifacts' ? 'Download illustrative results or resume an experiment from a checkpoint.' : 'Files stay in your browser. Git imports store an illustrative repository reference; no network request.', files.length ? `<div class="tablewrap"><table><thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Actions</th></tr></thead><tbody>${files.map(f=>`<tr><td>${ico('file')} ${esc(f.name)}</td><td>${esc(f.type)}</td><td>${num(new Blob([f.content]).size)} B</td><td>${btn('Details','viewFile','text','',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}${btn('Download','download','text','download',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}${f.type==='Checkpoint'?btn('Resume','resume','primary','',`data-pid="${p.id}" data-name="${esc(f.name)}"`):''}</td></tr>`).join('')}</tbody></table></div>` : empty('No files yet', 'Upload a file or run an experiment.'), tab === 'Files & data' ? btn('Upload file', 'upload', '', 'upload', `data-pid="${p.id}"`) + btn('Import Git', 'gitImport', 'primary', 'link', `data-pid="${p.id}"`) : '');
  } else if (tab === 'Environment') {
    body = section('Environment', 'Reproducible configuration stored with your workspace.', `<form data-form="environment" data-pid="${p.id}">${field('Prepared environment','environment',{options:['PyTorch 2.5 · Python 3.11','TensorFlow 2.16 · Python 3.11','CUDA 12.4 · Python 3.12','Custom container'],value:p.environment})}<div class="note">Environment selection is recorded in this demo. Private compute supports reviewed Python/CUDA environments, SSH and notebooks.</div><div class="modal-actions"><button class="btn primary" type="submit">${tr('Save')}</button></div></form><pre>environment: ${esc(p.environment)}\nworkspace: ${esc(p.id)}\npersistence: browser demonstration\n</pre>`);
  } else if (tab === 'Compute') {
    body = r ? `<div class="widecols">${section('Connected resource','Temporary compute reservation',`<div class="between"><div class="row"><div class="gpu-icon">${ico('gpu')}</div><div><h2>${esc(r.model)}</h2><p>${esc(r.provider)} · ${tr(r.mode)}</p></div></div>${pill(r.status)}</div><div class="rule"></div><div class="grid g2">${metric('Rental estimate',money(r.cost),'Authorized demonstration spend','wallet')}${metric('Ends',esc(date(r.end)),'Window duration '+r.hours+' h','clock')}</div><div class="rule"></div><div class="row">${r.status==='Active'?btn('Extend rental','extend','','clock',`data-id="${r.id}"`)+btn('Run experiment','run','primary','terminal',`data-pid="${p.id}"`):''}${btn(r.status==='Scheduled'?'Cancel reservation':'Release compute','release','danger','power',`data-id="${r.id}"`)}${r.status==='Provisioning'?btn('Simulate failure','provisionFailure','danger','',`data-id="${r.id}"`):''}${r.mode==='Interruptible'?btn('Simulate interruption','interrupt','danger','',`data-id="${r.id}"`):''}</div>`)}${section('Execution access','Illustrative access sessions',`<div class="stack">${['JupyterLab','SSH session','Terminal'].map(n=>`<div class="list-item"><span class="metric-icon">${ico('terminal')}</span><div class="item-main"><strong>${n}</strong><p>Demonstration session</p></div>${btn('Open','session','','',`data-pid="${p.id}" data-kind="${n}"`)}</div>`).join('')}</div>`)}</div>` : section('No active compute', 'Your project is saved and available without a rental.', empty('No active compute', 'Find available hardware and reserve a rental window.', btn('Attach compute', 'attach', 'primary', 'gpu', `data-pid="${p.id}"`)));
    if (r) {
      const usage = store.usage(r),
        offer = s.offers.find(o => o.id === r.offerId);
      const job = p.jobs.find(j => j.status === 'Running');
      const utilization = r.status === 'Active' ? (job ? 55 + job.progress % 38 : 4) : 0;
      const memory = r.status === 'Active' ? (job ? Math.round(offer.vram * .71) : 1) : 0;
      body += `<div style="height:16px"></div>${section('Resource monitoring','Illustrative GPU samples and simulated minute-level usage; no physical telemetry.',`<div class="grid g4">${metric('GPU utilization',utilization+'%','Illustrative sample','activity')}${metric('GPU memory',memory+' / '+offer.vram+' <small>GB</small>','Illustrative sample','gpu')}${metric('Accumulated charges',money(usage.amount),usage.minutes+' demo minutes','wallet')}${metric('Remaining budget',money(store.remaining()),'Organization available authorization','shield')}</div><div class="note" style="margin-top:14px">Connectivity: ${r.status==='Active'?'simulated connected':esc(r.status)} · The charge estimate updates with demo elapsed time.</div>`)}`;
    }
  } else if (tab === 'Experiments') {
    body = section('Experiments', 'Illustrative background job lifecycle, logs and outputs.', p.jobs.length ? `<div class="stack">${p.jobs.map(j=>`<article class="panel" style="box-shadow:none"><div class="between"><div><h3>${esc(j.name)}</h3><small>${date(j.started)} · ${j.agentId?'Agent run':'User run'}</small></div>${pill(j.status)}</div><div class="progress" style="margin:12px 0"><i style="width:${j.progress}%"></i></div><div class="between"><small>Progress ${j.progress}% · illustrative</small><div class="row">${btn('Logs','logs','','terminal',`data-pid="${p.id}" data-id="${j.id}"`)}${j.status==='Running'?btn('Cancel','cancelJob','danger','',`data-pid="${p.id}" data-id="${j.id}"`):j.status==='Failed'||j.status==='Interrupted'?btn('Retry','retry','primary','',`data-pid="${p.id}" data-id="${j.id}"`):btn('View artifacts','projectTab','text','','data-tab="Artifacts"')}</div></div></article>`).join('')}</div>` : empty('No experiments', 'Attach active compute and run an illustrative training job.'), btn('Run experiment', 'run', 'primary', 'terminal', `data-pid="${p.id}"`));
  } else {
    body = section('Authorized agents', 'Project-specific grants and activity.', s.agents.filter(a => a.pid === p.id).map(a => agentCard(a)).join('') || empty('No agents authorized', 'Create a scoped agent grant to operate this workspace.'), btn('New agent', 'newAgent', 'primary', 'agent', `data-pid="${p.id}"`));
  }
  return `<div class="studio-title page-title"><a href="#projects" class="small">${tr('Projects')} / ${tr('Project Studio')}</a><div class="between" style="margin-top:10px"><div><h1>${esc(p.name)}</h1><p>${esc(p.description||'Persistent workspace')}</p></div><div class="row">${pill(r?.status||'Detached')}${btn('Edit project','editProject','','settings',`data-pid="${p.id}"`)}${r?btn('View compute','projectTab','primary','','data-tab="Compute"'):btn('Attach compute','attach','primary','gpu',`data-pid="${p.id}"`)}</div></div></div><nav class="tabs" aria-label="Project sections">${tabs.map(t=>`<button class="tab ${tab===t?'active':''}" data-action="projectTab" data-tab="${t}" ${tab===t?'aria-current="page"':''}>${esc(tr(t))}</button>`).join('')}</nav>${body}`;
}

function provider() {
  const owned = s.offers.filter(o => o.owner),
    rs = s.rentals.filter(r => owned.some(o => o.id === r.offerId)),
    receipts = s.receipts.filter(r => owned.some(o => s.rentals.find(x => x.id === r.rentalId)?.offerId === o.id));
  return heading('Provider Console', 'Connect authorized capacity, choose when to share it, and track demo rentals.', btn('Connect hardware', 'connectHardware', 'primary', 'plus')) + `<div class="grid g4">${metric('Published resources',owned.filter(o=>o.available).length,'Demo inventory','gpu')}${metric('Connected hardware',owned.length,'Locally configured resources','activity')}${metric('Active rentals',rs.filter(r=>r.status==='Active').length,'Provider rental windows','clock')}${metric('Provider earnings',num(receipts.reduce((v,r)=>v+store.netReceipt(r).providerNet,0))+' <small>toman</small>','Illustrative, unpaid','wallet')}</div><div style="height:22px"></div>${section('Hardware inventory','Only resources you configure in this demo can be managed here.',owned.length?`<div class="grid g2">${owned.map(o=>`<div class="panel" style="box-shadow:none"><div class="between"><div class="row"><div class="gpu-icon">${ico('gpu')}</div><div><h3>${esc(o.model)}</h3><small>${o.vram} GB · ${esc(o.provider)}</small></div></div>${pill(o.available?'Available':'Unpublished')}</div><div class="rule"></div><p>${money(o.price)}/hour · ${tr(o.mode)}</p><p class="small">${o.blockStart?`Internal use: ${date(o.blockStart)} – ${date(o.blockEnd)}`:'No internal-use reservation'}</p><p class="small">Verification: simulated authorization · Health: illustrative · Safety limits: ${o.safety||85}°C</p><div class="row" style="margin-top:12px">${btn('Availability','availability','','clock',`data-id="${o.id}"`)}${btn('Edit price','editOffer','','wallet',`data-id="${o.id}"`)}${btn('Simulate disconnection','disconnect','danger','',`data-id="${o.id}"`)}</div></div>`).join('')}</div>`:empty('Connect your first GPU','Use the guided onboarding to discover hardware specifications, configure sharing conditions and publish a sample offer.',btn('Connect hardware','connectHardware','primary','gpu')))}<div style="height:16px"></div><div class="widecols">${section('Rentals & calendar','Guaranteed bookings are protected from later internal-use conflicts.',rs.length?rentalsTable(rs):empty('No rentals','Publish a GPU, then reserve it for a demo project from the marketplace.'))}${section('Provider analytics','Utilization and earnings derived from local demo receipts.',`<div class="chart" aria-label="Illustrative utilization">${Array.from({length:10},(_,i)=>`<i class="bar ${i%2?'alt':''}" style="height:${rs.length?Math.min(100,(i+1)*rs.length*11):4}%"></i>`).join('')}</div><div class="chart-labels"><span>Illustrative history</span><span>Now</span></div><div class="rule"></div><div class="between"><span>Completed receipts</span><strong>${receipts.length}</strong></div><div class="between"><span>Commission (demo 10%)</span><strong>${money(receipts.reduce((v,r)=>v+store.netReceipt(r).commission,0))}</strong></div><div class="rule"></div>${link('Billing','billing','text')}`)}</div>`;
}

function agentCard(a) {
  const status = a.status === 'Revoked' ? 'Revoked' : a.expiry <= now() ? 'Expired' : 'Active';
  return `<article class="panel" style="box-shadow:none"><div class="between"><div class="row"><span class="metric-icon">${ico('agent')}</span><div><h3>${esc(a.name)}</h3><small>${esc(store.getProject(a.pid).name)}</small></div></div>${pill(status)}</div><div class="rule"></div><div class="between"><small>Authorized amount</small><strong>${money(a.used)} / ${money(a.limit)}</strong></div><div class="progress" style="margin:9px 0"><i style="width:${a.limit?Math.min(100,a.used/a.limit*100):0}%"></i></div><div class="row" style="margin:12px 0">${a.scopes.map(x=>`<span class="pill neutral">${esc(x)}</span>`).join('')}</div><small>${esc(a.mode)} · Expires ${date(a.expiry)} · Demo credential</small><div class="row" style="margin-top:14px">${btn('Agent operations','agentOps','primary','terminal',`data-id="${a.id}"`)}${btn('Revoke access','revoke','danger','',`data-id="${a.id}"`)}</div></article>`;
}

function agents() {
  return heading('Agent Hub', 'Authorize external agents to act on a project with explicit scopes, expiry and spending boundaries.', btn('New agent', 'newAgent', 'primary', 'plus')) + `<div class="grid g3">${metric('Active agents',s.agents.filter(a=>a.status==='Active'&&a.expiry>now()).length,'Scoped demonstration grants','agent')}${metric('Pending approvals',s.approvals.filter(a=>a.status==='Pending').length,'User authorization required','shield')}${metric('Agent spend',num(s.agents.reduce((v,a)=>v+a.used,0))+' <small>toman</small>','Authorized demo amounts','wallet')}</div><div style="height:20px"></div>${section('Connected agents','Each grant is restricted to selected operations and one project.',s.agents.length?`<div class="grid g2">${s.agents.map(agentCard).join('')}</div>`:empty('No agents connected','Create a grant and try agent-requested GPU allocation, execution and release.',btn('New agent','newAgent','primary','agent')))}<div style="height:16px"></div><div class="widecols">${section('Approval requests','Authorize or deny spending outside an existing grant.',s.approvals.length?s.approvals.map(q=>`<div class="list-item"><div class="item-main"><strong>${esc(s.agents.find(a=>a.id===q.agentId)?.name)} · ${esc(s.offers.find(o=>o.id===q.offerId)?.model)}</strong><p>${money(q.cost)} · ${esc(store.getProject(q.pid).name)} · ${q.hours} h</p></div><div class="row">${pill(q.status)}${q.status==='Pending'?btn('Approve','approve','primary','',`data-id="${q.id}"`)+btn('Deny','deny','danger','',`data-id="${q.id}"`):''}</div></div>`).join(''):empty('No approval requests','Agent requests outside limits appear here.'))}${section('Agent activity','Audit trail of demonstration operations.',activity(8,'agent'))}</div><div style="height:16px"></div>${section('Integration setup','The archived private platform contains a Python SDK, CLI and stdio MCP server. Public demo operations are browser-local.',`<div class="grid g2"><div><h3>Python SDK / API</h3><pre>pip install './clients[mcp]'\npython -m tavanex --help</pre></div><div><h3>MCP server</h3><pre>tavanex-mcp --help\n# Configure restricted private grant</pre></div></div>`,link('Developer guides','docs','primary'))}`;
}

function billing() {
  return heading('Billing', 'Demo budget, usage receipts, commissions and settlement status.', btn('Edit budget', 'budget', 'primary', 'wallet')) + `<div class="grid g4">${metric('Organization budget',num(s.budget)+' <small>toman</small>','Illustrative authorized ceiling','wallet')}${metric('Reserved',num(store.held())+' <small>toman</small>','Current estimated commitments','clock')}${metric('Metered usage',num(store.spent())+' <small>toman</small>','Demo receipts after release','activity')}${metric('Available budget',num(store.remaining())+' <small>toman</small>','Budget less usage and holds','shield')}</div><div class="note" style="margin:18px 0">This is a financial simulation. No deposits, withdrawals, payment collection or payouts occur. Compute charges use simulated minute-level metering; demo storage is free.</div>${section('Rental receipts','Released compute has stopped metering.',s.receipts.length?`<div class="tablewrap"><table><thead><tr><th>Rental</th><th>Date</th><th>Minutes</th><th>Amount</th><th>Commission</th><th>Provider net</th><th>Status</th><th>Actions</th></tr></thead><tbody>${s.receipts.map(r=>`<tr><td>${esc(r.model)}</td><td>${date(r.date)}</td><td>${r.minutes}</td><td>${money(store.netReceipt(r).amount)}</td><td>${money(store.netReceipt(r).commission)}</td><td>${money(store.netReceipt(r).providerNet)}</td><td>${pill('Illustrative')}${store.netReceipt(r).refunded?` <small>Refunded ${money(store.netReceipt(r).refunded)}</small>`:''}</td><td>${store.netReceipt(r).amount?btn('Request adjustment','refund','text','',`data-id="${r.id}"`):'—'}</td></tr>`).join('')}</tbody></table></div>`:empty('No receipts yet','Release an active reservation to create a simulated receipt.'),btn('Export receipts','exportReceipts','','download'))}<div style="height:16px"></div>${section('Settlement & adjustments','Provider earnings remain illustrative and unpaid.',`<div class="between"><span>Settlement status</span><span class="pill neutral">No live settlement</span></div><div class="rule"></div><div class="between"><span>Dispute or adjustment</span>${btn('Submit request','ticket','','help')}</div><div class="rule"></div>${s.adjustments.length?s.adjustments.map(a=>`<div class="list-item"><div class="item-main"><strong>${money(a.amount)} · ${esc(a.reason)}</strong><p>Illustrative refund / settlement adjustment · ${date(a.at)}</p></div><div class="row">${pill(a.status)}${a.status==='Pending'?btn('Approve adjustment','approveRefund','primary','',`data-id="${a.id}"`)+btn('Deny','denyRefund','danger','',`data-id="${a.id}"`):''}</div></div>`).join(''):empty('No adjustments','Use Request adjustment on a metered receipt to simulate a refund approval.')}`)}`;
}

function org() {
  return heading('Organization', 'Shared workspace, member roles and authorized budget.', btn('Edit organization', 'orgName', 'primary', 'settings')) + `<div class="grid g2">${section(s.org,'Demonstration organization',`<div class="between"><span>Organization budget</span><strong>${money(s.budget)}</strong></div><div class="rule"></div><div class="between"><span>Role</span><span class="pill">Owner</span></div><div class="rule"></div><p>Consumer and provider capabilities use the same organization. Public demo role changes are illustrative.</p>`,link('Billing','billing','text'))}${section('Members','Local role-management demonstration.',s.members.map(m=>`<div class="list-item"><span class="avatar">${esc(m.name.slice(0,2).toUpperCase())}</span><div class="item-main"><strong>${esc(m.name)}</strong><p>${esc(m.role)}</p></div>${pill(m.role)}</div>`).join(''),btn('Add demo member','member','primary','plus'))}</div>`;
}

function docs() {
  return heading('Developer guides', 'Explore the private integration architecture and public demo limitations.') + `<div class="grid g2">${section('Public demo','A browser-local interactive experience.',`<p>Open Marketplace, create a workspace, upload local text files and reserve sample compute. Run an illustrative experiment, download results and release the rental. No arbitrary code runs or remote network calls occur.</p><div class="rule"></div>${link('Start demo','dashboard','primary')}`)}${section('Private compute architecture','Python control service, provider workers and scoped clients.',`<p>The original 0.3.0-private source includes transactional reservations, encrypted workspaces, job logs, MFA, agent grants, Python client, SSH and Jupyter relay. It requires separately reviewed hardware authorization and private deployment.</p><pre>python -m tavanex --help\npython -m tavanex.mcp_server --help</pre>`)}${section('Agent integration','Grant creation, scope and spend limits.',`<p>Create an agent in Agent Hub, select a project and permitted operations, then simulate allocation and execution. Requests requiring approval appear in the approval queue.</p><div class="rule"></div>${link('Agent Hub','agents','primary')}`)}${section('Trust & performance','Targets from the product data sheet.',`<p>Production targets include 95% of searches within 3 seconds, 95% of provisioning within 5 minutes, 99.5% marketplace uptime and 100 concurrent rentals. These targets require independent validation.</p><p style="margin-top:10px">Public demos contain no private hardware or personal credentials. Production isolation and hardware authorization are separate requirements.</p>`)}</div>`;
}

function support() {
  return heading('Support', 'Report a demo incident, billing concern or resource issue.', btn('New support ticket', 'ticket', 'primary', 'plus')) + section('Support requests', 'Requests are saved locally for this demonstration, with no external submission.', s.support.length ? s.support.map(t => `<div class="list-item"><div><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p><small>${date(t.at)} · ${esc(t.category)}</small></div>${pill('Submitted (demo)')}</div>`).join('') : empty('No support requests', 'Create a demonstration case to test incident handling.'));
}

function settings() {
  return heading('Settings', 'Control the local demonstration interface and reset sample data.') + `<div class="grid g2">${section('Appearance','Choose language and color theme.',`<div class="between"><span>${tr('Theme')}</span>${btn(tr(s.theme==='light'?'Dark':'Light'),'theme','','moon')}</div><div class="rule"></div><div class="between"><span>${tr('Language')}</span>${btn(s.lang==='en'?'فارسی':'English','language','','globe')}</div>`)}${section('Demo data','Your public MVP changes are saved in this browser.',`<p>Reset returns sample projects, hardware and budget to the original state. Uploaded text files and demo actions are removed from local storage.</p><div class="rule"></div>${btn('Reset demo','reset','danger')}`)}${section('Security','Public demo actions have no real privileges.',`<p>Demo agents are scoped in the browser model, with revocation and approval workflows. Private production authentication and compute use the separate control service.</p>`)}${section('Account','Demonstration researcher',`<div class="row"><span class="avatar">DR</span><div><strong>Demo researcher</strong><p>Owner · ${esc(s.org)}</p></div></div>`)}</div>`;
}

function render() {
  s = store.state;
  document.documentElement.lang = s.lang;
  document.documentElement.dir = s.lang === 'fa' ? 'rtl' : 'ltr';
  document.body.classList.toggle('dark', s.theme === 'dark');
  const route = location.hash.slice(1) || 'home';
  let body;
  if (route === 'home') {
    app.innerHTML = landing();
    localize(app);
    return;
  }
  if (route.startsWith('project/')) body = projectStudio(route.slice(8));
  else body = ({
    dashboard,
    market: marketplace,
    projects,
    provider,
    agents,
    billing,
    organization: org,
    notifications: () => heading('Notifications', 'Your local audit trail and important events.') + section('Activity history', 'All demonstration events.', activity(100)),
    docs,
    support,
    settings
  } [route] || dashboard)();
  app.innerHTML = shell(route, body);
  localize(app);
  if (store.storageFailed) app.querySelector('.demo-strip').append(' · Browser storage unavailable');
}

function finish(message, route) {
  modal.close();
  store.save();
  if (route) navigate(route);
  else render();
  if (message) notify(message);
}

function projectForm(pid) {
  const p = pid ? store.getProject(pid) : null;
  show(p ? 'Edit project' : 'New project', form(p ? 'editProject' : 'newProject', field('Project name', 'name', {
    required: true,
    value: p?.name,
    placeholder: 'e.g. Language model fine-tuning'
  }) + field('Description', 'description', {
    type: 'textarea',
    value: p?.description
  }) + (!p ? field('Environment', 'environment', {
    options: ['PyTorch 2.5 · Python 3.11', 'TensorFlow 2.16 · Python 3.11', 'CUDA 12.4 · Python 3.12', 'Custom container']
  }) : ''), p ? 'Save' : 'Create project', p ? `data-pid="${p.id}"` : ''));
}

function booking(o, pid) {
  if (!o?.available) {
    show('Offer unavailable', `<p>This illustrative GPU is currently unpublished or unavailable. Choose a different offer or reservation window.</p><div class="modal-actions">${link('Explore GPUs','market','primary')}</div>`);
    return;
  }
  show('Reserve ' + o.model, form('book', `<div class="note">${esc(o.model)} · ${o.vram} GB VRAM · ${esc(o.provider)} · ${money(o.price)}/h · ${tr(o.mode)}</div><div style="height:15px"></div>${field('Project','pid',{options:projectOptions(),value:pid||s.projects[0].id})}${field('Duration (hours)','hours',{type:'number',value:1,min:.25,max:168,step:.25,required:true})}${field('Start','start',{type:'datetime-local',help:'Leave empty for on-demand. Availability is rechecked at confirmation.'})}<div class="between note"><strong>Estimated authorization</strong><strong id="quote">${money(o.price)}</strong></div><p class="small" style="margin-top:10px">${o.mode==='Guaranteed'?'Guaranteed window: protected from provider schedule edits.':'Interruptible: provider may terminate access. Saved project assets remain.'} Simulated minute metering ends at release. The public demo never charges money.</p><label class="choice"><input type="checkbox" required name="terms"> I understand these demonstration rental terms.</label>`, 'Confirm reservation', `data-id="${o.id}"`));
}

function newAgent(pid) {
  show('New agent', form('newAgent', field('Agent name', 'name', {
    required: true,
    placeholder: 'Research assistant'
  }) + field('Authorized project', 'pid', {
    options: projectOptions(),
    value: pid || s.projects[0].id
  }) + `<label>Permission scopes</label><div class="grid g2" style="margin-bottom:16px">${['read','discover','allocate','execute','artifacts','release'].map(x=>`<label class="choice"><input type="checkbox" name="scope" value="${x}" checked> ${x}</label>`).join('')}</div>` + field('Spending limit (toman)', 'limit', {
    type: 'number',
    value: 120000,
    min: 0,
    required: true
  }) + field('Authorization (days)', 'days', {
    type: 'number',
    value: 7,
    min: 1,
    max: 90,
    required: true
  }) + field('Authorization mode', 'mode', {
    options: ['Approval', 'Budget autonomy']
  }) + `<div class="note">This grant is a simulation, with no usable external credentials. Unapproved expenditure is blocked.</div>`, 'Create grant'));
}

function agentOps(a) {
  show('Agent operations', `<div class="note">${esc(a.name)} · ${esc(store.getProject(a.pid).name)} · ${money(a.limit-a.used)} remaining. Operations are scoped and demo-only.</div><div style="height:14px"></div>${form('agentOperation',field('Operation','op',{options:[['discover','Discover compatible GPU'],['read','Inspect authorized project files'],['allocate','Request compute allocation'],['execute','Execute experiment'],['logs','Inspect experiment logs'],['retry','Retry failed experiment'],['artifacts','Retrieve artifacts'],['release','Release compute']]})+field('GPU for allocation','offerId',{options:offerOptions()})+field('Hours for allocation','hours',{type:'number',value:1,min:.25,max:168,step:.25})+field('Experiment name','name',{value:'Agent experiment'})+field('Experiment scenario','scenario',{options:[['success','Complete with illustrative results'],['failure','Simulate out of memory']]}),'Run operation',`data-id="${a.id}"`)}<div id="agent-output"></div>`);
}

function fileModal(pid, name) {
  const f = store.getProject(pid).files.find(x => x.name === name);
  if (!f) throw Error('File unavailable.');
  show(f.name, `<p>${esc(f.type)} · ${num(new Blob([f.content]).size)} bytes · browser-local file</p><pre>${esc(f.content)}</pre><div class="modal-actions">${btn('Download','download','primary','download',`data-pid="${pid}" data-name="${esc(name)}"`)}</div>`, true);
}
const actions = {
  close: () => modal.close(),
  menu: () => {
    menu = !menu;
    render();
  },
  language: () => {
    s.lang = s.lang === 'en' ? 'fa' : 'en';
    store.save();
    render();
  },
  theme: () => {
    s.theme = s.theme === 'light' ? 'dark' : 'light';
    store.save();
    render();
  },
  reset: () => confirm('Reset demo', 'All local demonstration changes and uploaded files will be cleared.', 'reset'),
  newProject: () => projectForm(),
  editProject: d => projectForm(d.pid),
  projectTab: d => {
    tab = d.tab;
    render();
  },
  clearFilters: () => {
    filters = {
      search: '',
      vram: 0,
      mode: 'All',
      sort: 'recommended',
      workload: '',
      budget: 0
    };
    render();
  },
  clearCompare: () => {
    compare.clear();
    render();
  },
  compare: () => {
    const os = s.offers.filter(o => compare.has(o.id));
    show('Compare GPU offers', `<div class="tablewrap"><table><thead><tr><th>Specification</th>${os.map(o=>`<th>${esc(o.model)}</th>`).join('')}</tr></thead><tbody>${[['Provider','provider'],['GPU memory','vram'],['CPU','cpu'],['RAM','ram'],['Storage','storage'],['Price / hour','price'],['Rental terms','mode'],['Reliability (demo)','reliability']].map(([l,k])=>`<tr><th>${l}</th>${os.map(o=>`<td>${esc(o[k]??'New')}</td>`).join('')}</tr>`).join('')}<tr><th>Reserve</th>${os.map(o=>`<td>${btn('Book GPU','book','primary','',`data-id="${o.id}"`)}</td>`).join('')}</tr></tbody></table></div>`, true);
  },
  recommend: () => show('Workload recommendation', form('recommend', field('Workload', 'workload', {
    options: ['Model inference / debugging', 'Image classification', 'LLM fine-tuning', 'Large model training', 'Multi-GPU training']
  }) + field('Maximum hourly budget (toman)', 'budget', {
    type: 'number',
    value: 100000,
    min: 1,
    required: true
  }) + field('Reliability preference', 'mode', {
    options: [
      ['All', 'Any rental type'],
      ['Guaranteed', 'Guaranteed only'],
      ['Interruptible', 'Interruptible only']
    ]
  }) + `<p class="small">Shortlist by workload memory and hourly budget. Actual compatibility, duration and cost depend on model and dataset.</p>`, 'Find matches')),
  details: d => {
    const o = s.offers.find(x => x.id === d.id);
    show(o.model, `<div class="between"><div class="row"><span class="gpu-icon">${ico('gpu')}</span><div><h3>${esc(o.provider)}</h3><p>${esc(o.region)} · ${tr(o.mode)}</p></div></div>${pill(o.available?'Available':'Unavailable')}</div><div class="rule"></div><div class="grid g2">${[['GPU memory',o.vram+' GB'],['GPUs',o.gpus],['CPU',o.cpu+' vCPU'],['RAM',o.ram+' GB'],['Storage',o.storage+' GB'],['Hourly rate',money(o.price)]].map(([k,v])=>`<div><small>${k}</small><h3>${esc(v)}</h3></div>`).join('')}</div><div class="rule"></div><p>Illustrative offer. Supports prepared CUDA/PyTorch environments. Reliability ${o.reliability?o.reliability+'% (fictional example)':'not yet measured'}. Rental availability is checked at confirmation.</p><div class="modal-actions">${btn('Book GPU','book','primary','',`data-id="${o.id}"`)}</div>`);
  },
  book: d => booking(s.offers.find(o => o.id === d.id), d.pid),
  attach: d => show('Attach compute', form('attach', field('GPU offer', 'offerId', {
    options: offerOptions()
  }) + `<p class="small">Choose an illustrative GPU to review its rental terms and confirm a reservation.</p>`, 'Review rental', `data-pid="${d.pid}"`)),
  release: d => confirm('Release compute', 'Compute metering will stop. Your workspace files, artifacts and checkpoints will remain available.', 'release', `data-id="${d.id}"`),
  extend: d => show('Extend rental', form('extend', field('Additional hours', 'hours', {
    type: 'number',
    value: 1,
    min: .25,
    max: 168,
    step: .25,
    required: true
  }) + `<p class="small">An extension requires an available window and sufficient authorized budget.</p>`, 'Extend rental', `data-id="${d.id}"`)),
  provisionFailure: d => confirm('Simulate provisioning failure', 'The simulated reservation will end and the unused hold will be released.', 'provisionFailure', `data-id="${d.id}"`),
  interrupt: d => confirm('Simulate interruption', 'An interruptible rental can end early. Saved workspace files remain accessible.', 'interrupt', `data-id="${d.id}"`),
  upload: d => show('Upload file', form('upload', `<div class="field"><label for="upload">Choose a text file</label><input id="upload" name="file" type="file" required></div>${field('File type','type',{options:['Code','Dataset','Config','Document']})}<p class="small">Files up to 250 KB are stored as text in this browser. Do not upload confidential material.</p>`, 'Upload file', `data-pid="${d.pid}"`)),
  gitImport: d => show('Import Git repository', form('gitImport', field('Repository URL', 'url', {
    type: 'url',
    required: true,
    placeholder: 'https://github.com/your-org/project'
  }) + field('Branch', 'branch', {
    required: true,
    value: 'main'
  }) + `<div class="note">The demo records your repository reference and creates an illustrative manifest. It never connects to Git or reads private repository contents.</div>`, 'Import reference', `data-pid="${d.pid}"`)),
  viewFile: d => fileModal(d.pid, d.name),
  download: d => {
    const f = store.getProject(d.pid).files.find(f => f.name === d.name);
    if (f) download(f.name, f.content);
  },
  run: d => {
    if (store.active(d.pid)?.status !== 'Active') {
      show('Compute required', `<p>Attach an active GPU reservation before running an experiment. Scheduled or provisioning reservations must become active first.</p><div class="modal-actions">${btn('Attach compute','attach','primary','gpu',`data-pid="${d.pid}"`)}</div>`);
      return;
    }
    show('Run experiment', form('run', field('Experiment name', 'name', {
      required: true,
      value: 'Train classifier'
    }) + field('Scenario', 'scenario', {
      options: [
        ['success', 'Complete with illustrative results'],
        ['failure', 'Simulate CUDA out of memory']
      ]
    }) + `<div class="note">This browser-local simulation takes about 10 seconds. It does not execute uploaded code or use a real GPU.</div>`, 'Submit job', `data-pid="${d.pid}"`));
  },
  retry: d => {
    const j = store.getProject(d.pid).jobs.find(j => j.id === d.id);
    store.run(d.pid, j.name + ' · retry');
    tab = 'Experiments';
    finish('Retry submitted');
  },
  resume: d => {
    store.run(d.pid, 'Resume ' + d.name);
    tab = 'Experiments';
    finish('Checkpoint recovery demo submitted');
  },
  logs: d => {
    const j = store.getProject(d.pid).jobs.find(j => j.id === d.id);
    show('Experiment logs', `<div class="between"><h3>${esc(j.name)}</h3>${pill(j.status)}</div><pre class="terminal">${esc(j.logs.join('\n'))}\n[demo] progress: ${j.progress}%</pre><p class="small">Illustrative logs; no measured GPU utilization.</p><div class="modal-actions">${btn('Refresh logs','logs','','activity',`data-pid="${d.pid}" data-id="${d.id}"`)}</div>`);
  },
  cancelJob: d => confirm('Cancel job', 'The demo job stops. Files and compute reservation remain.', 'cancelJob', `data-pid="${d.pid}" data-id="${d.id}"`),
  session: d => {
    if (store.active(d.pid)?.status !== 'Active') throw Error('An active rental is required.');
    show(d.kind, `<div class="note">Illustrative ${esc(d.kind)} session. No SSH, terminal command or notebook executes on any server.</div><pre class="terminal">tavanex@demo:/workspace$ pwd\n/workspace\ntavanex@demo:/workspace$ python train.py\n[demo] Use Run experiment to simulate this workload.</pre><div class="modal-actions">${btn('Run experiment','run','primary','terminal',`data-pid="${d.pid}"`)}</div>`);
  },
  connectHardware: () => show('Connect hardware', form('connectHardware', `<div class="note">Demo onboarding: configure discovered specifications, confirm authorization, set safety policy and publish an illustrative resource.</div><div style="height:14px"></div>` + field('Provider name', 'provider', {
    required: true,
    value: 'Demo research lab'
  }) + field('GPU model', 'model', {
    required: true,
    value: 'RTX 4080'
  }) + `<div class="grid g2">${field('VRAM (GB)','vram',{type:'number',value:16,min:1,required:true})}${field('GPU count','gpus',{type:'number',value:1,min:1,required:true})}${field('CPU cores','cpu',{type:'number',value:12,min:1,required:true})}${field('RAM (GB)','ram',{type:'number',value:64,min:1,required:true})}${field('Storage (GB)','storage',{type:'number',value:250,min:1,required:true})}${field('Max GPU temperature °C','safety',{type:'number',value:80,min:40,max:90,required:true})}</div>` + field('Hourly price (toman)', 'price', {
    type: 'number',
    value: 32000,
    min: 1,
    required: true
  }) + field('Rental terms', 'mode', {
    options: ['Guaranteed', 'Interruptible']
  }) + `<label class="choice"><input type="checkbox" name="authorized" required> I am authorized to provide the illustrative resource.</label>`, 'Publish demo resource')),
  availability: d => {
    const o = s.offers.find(o => o.id === d.id);
    show('Resource availability', form('availability', field('Publication', 'published', {
      options: [
        ['yes', 'Published'],
        ['no', 'Unpublished']
      ],
      value: o.available ? 'yes' : 'no'
    }) + field('Internal use starts', 'start', {
      type: 'datetime-local'
    }) + field('Internal use ends', 'end', {
      type: 'datetime-local'
    }) + `<p class="small">An internal-use window cannot overlap an existing guaranteed reservation. Unpublishing blocks new bookings and preserves existing rentals.</p>`, 'Save', `data-id="${d.id}"`));
  },
  editOffer: d => {
    const o = s.offers.find(o => o.id === d.id);
    show('Edit pricing', form('editOffer', field('Hourly price (toman)', 'price', {
      type: 'number',
      value: o.price,
      min: 1,
      required: true
    }), 'Save', `data-id="${d.id}"`));
  },
  disconnect: d => confirm('Simulate disconnection', 'In this scenario, the offer is unpublished and its existing rentals are interrupted with a local audit record.', 'disconnect', `data-id="${d.id}"`),
  newAgent: d => newAgent(d.pid),
  agentOps: d => agentOps(s.agents.find(a => a.id === d.id)),
  revoke: d => confirm('Revoke access', 'Revocation blocks further operations and releases any active demo rentals attached by this agent.', 'revoke', `data-id="${d.id}"`),
  approve: d => confirm('Approve request', 'This authorizes the displayed amount and may increase the agent’s spending limit.', 'approve', `data-id="${d.id}"`),
  deny: d => confirm('Deny request', 'The agent cannot allocate this resource under this request.', 'deny', `data-id="${d.id}"`),
  budget: () => show('Edit budget', form('budget', field('Organization budget (toman)', 'budget', {
    type: 'number',
    value: s.budget,
    min: 0,
    required: true
  }), 'Save')),
  exportReceipts: () => download('tavanex-demo-receipts.json', JSON.stringify({
    demo: true,
    receipts: s.receipts,
    adjustments: s.adjustments
  }, null, 2)),
  refund: d => {
    const r = s.receipts.find(r => r.id === d.id);
    show('Request adjustment', form('refund', field('Refund amount (toman)', 'amount', {
      type: 'number',
      min: 1,
      max: r.amount,
      value: store.netReceipt(r).amount,
      required: true
    }) + field('Reason', 'reason', {
      type: 'textarea',
      required: true
    }) + `<div class="note">Illustrative receipt adjustment. No money is collected or returned.</div>`, 'Submit request', `data-id="${r.id}"`));
  },
  approveRefund: d => confirm('Approve adjustment', 'The simulated usage balance and provider earnings will be reduced. No real money moves.', 'approveRefund', `data-id="${d.id}"`),
  denyRefund: d => confirm('Deny adjustment', 'The simulated receipt remains unchanged.', 'denyRefund', `data-id="${d.id}"`),
  orgName: () => show('Edit organization', form('orgName', field('Organization name', 'name', {
    value: s.org,
    required: true
  }), 'Save')),
  member: () => show('Add demo member', form('member', field('Name', 'name', {
    required: true
  }) + field('Role', 'role', {
    options: ['Researcher', 'Provider operator', 'Administrator', 'Viewer']
  }), 'Add member')),
  ticket: () => show('New support ticket', form('ticket', field('Subject', 'title', {
    required: true
  }) + field('Category', 'category', {
    options: ['Resource issue', 'Dispute or adjustment', 'Security concern', 'General question']
  }) + field('Description', 'description', {
    type: 'textarea',
    required: true
  }), 'Submit demo request'))
};
const handlers = {
  reset: () => {
    store.reset();
    compare.clear();
    filters = {
      search: '',
      vram: 0,
      mode: 'All',
      sort: 'recommended',
      workload: '',
      budget: 0
    };
    s = store.state;
    tab = 'Overview';
    finish('Demo reset', 'dashboard');
  },
  newProject: (f) => {
    const p = store.project(f.name, f.description, f.environment);
    tab = 'Overview';
    finish('Project created', 'project/' + p.id);
  },
  editProject: (f, d) => {
    const p = store.getProject(d.pid);
    p.name = f.name.trim();
    p.description = f.description;
    store.event('Project updated: ' + p.name);
    finish('Project updated');
  },
  recommend: f => {
    filters = {
      search: '',
      vram: ({
        'Model inference / debugging': 16,
        'Image classification': 24,
        'LLM fine-tuning': 48,
        'Large model training': 80,
        'Multi-GPU training': 160
      })[f.workload],
      mode: f.mode,
      sort: 'recommended',
      workload: f.workload,
      budget: +f.budget
    };
    finish('Recommendation ready', 'market');
  },
  attach: (f, d) => booking(s.offers.find(o => o.id === f.offerId), d.pid),
  book: (f, d) => {
    const result = store.book({
      pid: f.pid,
      offerId: d.id,
      hours: +f.hours,
      start: f.start ? new Date(f.start).getTime() : now()
    });
    tab = 'Compute';
    finish('Reservation confirmed', 'project/' + result.rental.pid);
  },
  release: (_, d) => {
    store.release(d.id);
    finish('Compute released; project retained');
  },
  extend: (f, d) => {
    store.extend(d.id, +f.hours);
    finish('Rental extended');
  },
  provisionFailure: (_, d) => {
    store.release(d.id, 'Failed');
    finish('Provisioning failure recorded');
  },
  interrupt: (_, d) => {
    store.interrupt(d.id);
    finish('Interruption recorded');
  },
  upload: async (f, d) => {
    if (!f.file || f.file.size > 250000) throw Error('Choose a text file under 250 KB.');
    store.file(d.pid, f.file.name, await f.file.text(), f.type);
    tab = 'Files & data';
    finish('File saved');
  },
  gitImport: (f, d) => {
    const u = new URL(f.url);
    if (!['https:', 'http:'].includes(u.protocol)) throw Error('Enter an HTTP(S) repository URL.');
    store.file(d.pid, 'repository-reference.json', JSON.stringify({
      demo: true,
      url: u.href,
      branch: f.branch
    }, null, 2), 'Config');
    tab = 'Files & data';
    finish('Repository reference saved');
  },
  environment: (f, d) => {
    store.getProject(d.pid).environment = f.environment;
    store.event('Environment updated');
    finish('Environment saved');
  },
  run: (f, d) => {
    store.run(d.pid, f.name, f.scenario === 'failure');
    tab = 'Experiments';
    finish('Demo job submitted');
  },
  cancelJob: (_, d) => {
    store.cancelJob(d.pid, d.id);
    finish('Job cancelled');
  },
  connectHardware: f => {
    store.publish({
      provider: f.provider,
      model: f.model,
      vram: +f.vram,
      gpus: +f.gpus,
      cpu: +f.cpu,
      ram: +f.ram,
      storage: +f.storage,
      price: +f.price,
      safety: +f.safety,
      mode: f.mode,
      region: 'Demo region'
    });
    finish('Illustrative resource published');
  },
  availability: (f, d) => {
    store.availability(d.id, f.published === 'yes', f.start ? new Date(f.start).getTime() : null, f.end ? new Date(f.end).getTime() : null);
    finish('Availability updated');
  },
  editOffer: (f, d) => {
    const o = s.offers.find(o => o.id === d.id && o.owner);
    if (!o || +f.price <= 0) throw Error('Invalid price.');
    o.price = +f.price;
    store.event('Provider pricing updated: ' + o.model, 'provider');
    finish('Price updated');
  },
  disconnect: (_, d) => {
    const o = s.offers.find(o => o.id === d.id && o.owner);
    if (!o) throw Error('Unauthorized resource.');
    o.available = false;
    s.rentals.filter(r => r.offerId === d.id && ['Active', 'Scheduled', 'Provisioning'].includes(r.status)).forEach(r => store.release(r.id, 'Interrupted'));
    store.event('Provider disconnected: ' + o.model, 'provider');
    finish('Provider disconnection simulated');
  },
  newAgent: (f, d, fd) => {
    store.grant(f.name, f.pid, fd.getAll('scope'), +f.limit, +f.days, f.mode);
    finish('Demo agent authorized');
  },
  revoke: (_, d) => {
    store.revoke(d.id);
    finish('Agent access revoked');
  },
  approve: (_, d) => {
    store.approve(d.id, true);
    finish('Request approved');
  },
  deny: (_, d) => {
    store.approve(d.id, false);
    finish('Request denied');
  },
  agentOperation: (f, d) => {
    const a = s.agents.find(a => a.id === d.id);
    store.agent(a.id, a.pid, ['logs', 'retry'].includes(f.op) ? 'execute' : f.op);
    const p = store.getProject(a.pid);
    let result, output = '';
    if (f.op === 'allocate') {
      const v = store.book({
        pid: a.pid,
        offerId: f.offerId,
        hours: +f.hours,
        agentId: a.id
      });
      result = v.approval ? 'Approval required. Open Agent Hub approval requests.' : 'Compute reservation created.';
    } else if (f.op === 'execute') {
      store.run(a.pid, f.name, f.scenario === 'failure', a.id);
      result = 'Demo experiment submitted.';
    } else if (f.op === 'logs') {
      const jobs = p.jobs.slice(0, 5);
      result = 'Experiment logs inspected.';
      output = jobs.length ? jobs.map(j => `<h3>${esc(j.name)} · ${esc(j.status)}</h3><pre>${esc(j.logs.join('\n'))}</pre>`).join('') : empty('No experiments', 'No logs are available yet.');
    } else if (f.op === 'retry') {
      const failed = p.jobs.find(j => ['Failed', 'Interrupted'].includes(j.status));
      if (!failed) throw Error('No failed or interrupted experiment to retry.');
      store.run(a.pid, failed.name + ' · agent retry', false, a.id);
      result = 'Agent retry submitted.';
    } else if (f.op === 'release') {
      const r = store.active(a.pid);
      if (!r) throw Error('No active reservation.');
      store.release(r.id);
      result = 'Compute released; project remains.';
    } else if (f.op === 'read') {
      result = 'Authorized project files inspected.';
      output = p.files.map(f => `<div class="list-item"><strong>${esc(f.name)}</strong>${btn('Details','viewFile','text','',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}</div>`).join('') || empty('No files yet', 'This workspace is empty.');
    } else if (f.op === 'artifacts') {
      const files = p.files.filter(f => ['Artifact', 'Checkpoint'].includes(f.type));
      result = 'Authorized artifacts retrieved.';
      output = files.map(f => `<div class="list-item"><strong>${esc(f.name)}</strong>${btn('Download','download','primary','download',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}</div>`).join('') || empty('No artifacts', 'Run an illustrative experiment first.');
    } else {
      result = 'Available GPU offers: ' + s.offers.filter(o => o.available).map(o => o.model).join(', ');
    }
    store.event(a.name + ': ' + f.op + ' — ' + result, 'agent');
    finish(result);
    if (output) show('Agent operation result', output);
  },
  budget: f => {
    const n = +f.budget;
    if (!Number.isFinite(n) || n < store.held() + store.spent()) throw Error('Budget cannot be lower than existing commitments and usage.');
    s.budget = n;
    store.event('Organization budget updated');
    finish('Budget saved');
  },
  refund: (f, d) => {
    store.requestAdjustment(d.id, +f.amount, f.reason);
    finish('Demo adjustment requested');
  },
  approveRefund: (_, d) => {
    store.reviewAdjustment(d.id, true);
    finish('Illustrative adjustment approved');
  },
  denyRefund: (_, d) => {
    store.reviewAdjustment(d.id, false);
    finish('Illustrative adjustment denied');
  },
  orgName: f => {
    s.org = f.name.trim();
    store.event('Organization renamed');
    finish('Organization updated');
  },
  member: f => {
    s.members.push({
      name: f.name,
      role: f.role
    });
    store.event('Demo member added: ' + f.name);
    finish('Member added');
  },
  ticket: f => {
    s.support.unshift({
      id: Tavanex.id(),
      title: f.title,
      description: f.description,
      category: f.category,
      at: now()
    });
    store.event('Demo support request recorded');
    finish('Support request saved locally', 'support');
  }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const fn = actions[b.dataset.action];
  if (fn) {
    e.preventDefault();
    try {
      fn(b.dataset);
    } catch (error) {
      notify(error.message);
    }
  }
});
document.addEventListener('submit', async e => {
  const f = e.target;
  if (f.id === 'filters') {
    e.preventDefault();
    return;
  }
  const fn = handlers[f.dataset.form];
  if (!fn) return;
  e.preventDefault();
  const fd = new FormData(f);
  const error = f.querySelector('.error');
  const submit = f.querySelector('[type=submit]');
  if (submit) submit.disabled = true;
  try {
    await fn(Object.fromEntries(fd.entries()), f.dataset, fd);
  } catch (ex) {
    if (error) error.textContent = ex.message;
    else notify(ex.message);
  } finally {
    if (submit) submit.disabled = false;
  }
});
document.addEventListener('input', e => {
  if (e.target.closest('#filters')) {
    const t = e.target;
    filters[t.name] = t.value;
    const position = t.selectionStart;
    render();
    const replacement = document.querySelector('#f-' + t.name);
    replacement?.focus();
    if (t.type === 'text') replacement.setSelectionRange(position, position);
  }
  if (e.target.name === 'hours' && e.target.closest('[data-form=book]')) {
    const f = e.target.closest('form'),
      o = s.offers.find(x => x.id === f.dataset.id);
    try {
      document.querySelector('#quote').textContent = money(store.quote(o, +e.target.value));
    } catch {
      document.querySelector('#quote').textContent = '—';
    }
  }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-compare]')) {
    if (e.target.checked) {
      if (compare.size >= 4) {
        notify('Compare up to four offers.');
        e.target.checked = false;
        return;
      }
      compare.add(e.target.dataset.compare);
    } else compare.delete(e.target.dataset.compare);
    render();
  }
});
window.addEventListener('hashchange', () => {
  modal.close();
  menu = false;
  if (!location.hash.startsWith('#project/')) tab = 'Overview';
  render();
  window.scrollTo(0, 0);
});
let usageMinute = Math.floor(now() / 60000);
setInterval(() => {
  const minute = Math.floor(now() / 60000);
  const dirty = store.tick();
  const refreshUsage = minute !== usageMinute && (tab === 'Compute' || location.hash === '#billing');
  usageMinute = minute;
  if ((dirty || refreshUsage) && !modal.open && !document.activeElement?.matches('input,select,textarea')) render();
}, 500);
store.tick();
render();
