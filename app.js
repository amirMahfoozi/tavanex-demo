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
  budget: 0,
  availableOnly: false
};
let compare = new Set(),
  tab = 'Overview',
  menu = false,
  marketProject = null,
  filtersExpanded = false,
  selectedExperiment = null,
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

Object.assign(fa, {
  'Filters': 'فیلترها',
  'Hide filters': 'پنهان کردن فیلترها',
  'View offer': 'مشاهده پیشنهاد',
  'For providers': 'برای ارائه‌دهندگان',
  'Open sample project': 'باز کردن پروژه نمونه',
  'Demo workspace': 'فضای کاری نمایشی',
  'Local browser session': 'نشست محلی مرورگر',
  'Main navigation': 'پیمایش اصلی',
  'Close navigation': 'بستن پیمایش',
  'Account settings': 'تنظیمات حساب',
  'Product navigation': 'پیمایش محصول',
  'Persistent': 'ماندگار',
  'Allowed': 'مجاز',
  'Approval required': 'نیازمند تأیید',
  'Spending limit': 'سقف هزینه',
  'Your projects': 'پروژه‌های شما',
  'Create workspace': 'ایجاد فضای کاری',
  'Choose a GPU': 'انتخاب GPU',
  'Results ready': 'نتایج آماده',
  'Save your outputs': 'ذخیره خروجی‌ها',
  'Browse GPU offers': 'مشاهده پیشنهادهای GPU',
  'Quick attach': 'اتصال سریع',
  'No compute attached': 'پردازش متصل نیست',
  'Latest experiment': 'آخرین آزمایش',
  'Budget overview': 'نمای بودجه',
  'remaining': 'باقی‌مانده',
  'Used': 'مصرف‌شده',
  'Reserved': 'رزروشده',
  'files': 'فایل',
  'experiments': 'آزمایش',
  'projects': 'پروژه',
  'Available now only': 'فقط در دسترس اکنون',
  'available now': 'اکنون در دسترس',
  'Reserved now': 'اکنون رزروشده',
  'selected': 'انتخاب‌شده',
  'selected for comparison': 'انتخاب‌شده برای مقایسه',
  'Filter offers': 'فیلتر پیشنهادها',
  'Schedule GPU': 'زمان‌بندی GPU',
  'toman/h': 'تومان/ساعت',
  'CPU / RAM': 'پردازنده و حافظه',
  'New offer': 'پیشنهاد جدید',
  'Hourly rate': 'نرخ ساعتی',
  'Hourly price': 'قیمت ساعتی',
  'Choose rental duration': 'مدت اجاره را انتخاب کنید',
  '15 min': '۱۵ دقیقه',
  '1 hour': '۱ ساعت',
  '4 hours': '۴ ساعت',
  '8 hours': '۸ ساعت',
  'Has active rental': 'دارای اجاره فعال',
  'rental': 'اجاره',
  'authorized': 'مجاز',
  'saved outputs': 'خروجی ذخیره‌شده',
  'Experiments and results': 'آزمایش‌ها و نتایج',
  'Ready to run': 'آماده اجرا',
  'Reservation in progress': 'رزرو در حال انجام',
  'Ready to attach compute': 'آماده اتصال پردازش',
  'Project sections': 'بخش‌های پروژه',
  'Persistent workspace': 'فضای کاری ماندگار',
  'Configured resources': 'منابع پیکربندی‌شده',
  'Current rental windows': 'بازه‌های اجاره جاری',
  'Safety policy': 'سیاست ایمنی',
  'Internal use': 'استفاده داخلی',
  'Disconnect demo': 'قطع اتصال نمایشی',
  'Currently rented': 'در حال اجاره',
  'Completed receipts': 'رسیدهای تکمیل‌شده',
  'Net earnings': 'درآمد خالص',
  'Expires': 'پایان اعتبار',
  'Illustrative, unpaid': 'نمایشی، پرداخت‌نشده',
  'Remaining budget': 'بودجه باقی‌مانده',
  'Request adjustment': 'درخواست تعدیل',
  'Approve adjustment': 'تأیید تعدیل',
  'No adjustments': 'بدون تعدیل',
  'No approval requests': 'بدون درخواست تأیید',
  'Notification history': 'سوابق اعلان‌ها',
  'Close': 'بستن',
  'Max': 'حداکثر'
});

Object.assign(fa, {
  'Experiment details': 'جزئیات آزمایش',
  'Job progress': 'پیشرفت کار',
  'Epoch': 'دوره',
  'Sample loss': 'خطای نمونه',
  'Sample accuracy': 'دقت نمونه',
  'Saved outputs': 'خروجی‌های ذخیره‌شده',
  'Illustrative training loss': 'خطای آموزش نمایشی',
  'Execution log': 'گزارش اجرا',
  'Updating': 'در حال به‌روزرسانی',
  'Archived': 'بایگانی‌شده',
  'Experiment outputs saved': 'خروجی‌های آزمایش ذخیره شدند',
  'Download results': 'دریافت نتایج',
  'Experiment history': 'تاریخچه آزمایش‌ها',
  'Run your first experiment': 'اولین آزمایش را اجرا کنید',
  'Monitor progress': 'پایش پیشرفت',
  'Retrieve artifacts': 'دریافت خروجی‌ها',
  'Compare results': 'مقایسه نتایج',
  'Experiment': 'آزمایش',
  'Accuracy': 'دقت',
  'Loss': 'خطا',
  'Epochs': 'دوره‌ها',
  'Result': 'نتیجه',
  'Not reached': 'اجرا نشده',
  'Availability calendar': 'تقویم دسترسی',
  'Elapsed': 'سپری‌شده',
  'Resource availability calendar': 'تقویم دسترسی منابع',
  'Resource': 'منبع',
  'Booked': 'رزروشده',
  'Unpublished': 'منتشرنشده',
  'Internal-use window': 'بازه استفاده داخلی',
  'Clear window': 'پاک کردن بازه',
  'Current schedule': 'زمان‌بندی جاری',
  'Review agent request': 'بررسی درخواست عامل',
  'Requested resource': 'منبع درخواستی',
  'Requested authorization': 'مجوز درخواستی',
  'Previously authorized usage': 'مصرف مجاز قبلی',
  'Current agent limit': 'سقف فعلی عامل',
  'Agent limit after approval': 'سقف عامل پس از تأیید',
  'Organization budget after hold': 'بودجه سازمان پس از رزرو',
  'Approve request': 'تأیید درخواست',
  'Notebook workspace preview': 'پیش‌نمایش دفترچه پروژه',
  'Workspace files': 'فایل‌های فضای کاری',
  'Demo kernel': 'هسته نمایشی',
  'Source preview': 'پیش‌نمایش کد',
  'Illustrative output': 'خروجی نمایشی',
  'SSH access preview': 'پیش‌نمایش دسترسی SSH',
  'Connection template': 'الگوی اتصال',
  'Example command': 'فرمان نمونه',
  'Copy template': 'کپی الگو',
  'Access duration': 'مدت دسترسی',
  'Rental window': 'بازه اجاره',
  'Authentication': 'احراز هویت',
  'Scoped access': 'دسترسی محدود',
  'Terminal preview': 'پیش‌نمایش ترمینال',
  'Local simulation': 'شبیه‌سازی محلی',
  'Demo command': 'فرمان نمایشی',
  'Submit': 'ارسال',
  'Try': 'امتحان کنید',
  'Cancel job': 'لغو کار'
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
const pill = (status) => `<span class="pill ${['Failed','Revoked','Denied','Interrupted','Unavailable','Cancelled'].includes(status)?'bad':['Provisioning','Scheduled','Pending','Interruptible','Reserved now'].includes(status)?'warn':['Released','Ended','Completed','Offline','Unpublished','Detached','Workspace ready','Expired','Illustrative'].includes(status)?'neutral':''}"><span class="status-dot"></span>${esc(tr(status))}</span>`;
const empty = (title, desc, action = '') => `<div class="empty"><h3>${esc(tr(title))}</h3><p>${esc(desc)}</p>${action}</div>`;
const field = (label, name, opts = {}) => `<div class="field ${opts.cls||''}"><label for="f-${name}">${esc(tr(label))}</label>${opts.options?`<select id="f-${name}" name="${name}">${opts.options.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(opts.value)?'selected':''}>${esc(tr(l))}</option>`}).join('')}</select>`:opts.type==='textarea'?`<textarea id="f-${name}" name="${name}" ${opts.required?'required':''}>${esc(opts.value||'')}</textarea>`:`<input id="f-${name}" name="${name}" type="${opts.type||'text'}" value="${esc(opts.value??'')}" placeholder="${esc(opts.placeholder||'')}" ${opts.required?'required':''} ${opts.min!==undefined?'min="'+opts.min+'"':''} ${opts.max!==undefined?'max="'+opts.max+'"':''} ${opts.step?'step="'+opts.step+'"':''}>`}${opts.help?`<small>${esc(opts.help)}</small>`:''}</div>`;
const form = (action, body, label = 'Confirm', data = '') => `<form data-form="${action}" ${data}>${body}<div class="error" role="alert"></div><div class="modal-actions">${btn('Cancel','close') }<button class="btn primary" type="submit">${esc(tr(label))}</button></div></form>`;
const heading = (title, desc, actions = '') => `<div class="page-title between"><div class="page-intro"><h1>${esc(tr(title))}</h1><p>${esc(tr(desc))}</p></div>${actions?`<div class="page-actions row">${actions}</div>`:''}</div>`;
const metric = (title, val, sub, icon) => `<div class="panel metric-card"><div class="metric-heading"><span class="metric-icon">${ico(icon)}</span><small>${esc(tr(title))}</small></div><div class="metric">${val}</div><small class="metric-caption">${esc(tr(sub))}</small></div>`;
const section = (title, desc, body, action = '') => `<section class="panel section-panel"><div class="section-head between"><div><h2>${esc(tr(title))}</h2>${desc?`<p>${esc(tr(desc))}</p>`:''}</div>${action?`<div class="section-actions row">${action}</div>`:''}</div>${body}</section>`;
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
  modal.innerHTML = `<div class="modal-head"><h2 id="modal-title">${esc(tr(title))}</h2>${btn('','close','icon','close')}</div><div class="modal-body">${body}</div>`;
  localize(modal);
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  (modal.querySelector('form input:not([type=checkbox]),form select,form textarea') || modal.querySelector('.modal-head button'))?.focus();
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
  const project = route.startsWith('project/') ? s.projects.find(p => p.id === route.slice(8)) : null;
  const group = project ? 'projects' : route;
  const pending = s.approvals.filter(a => a.status === 'Pending').length;
  const navigation = navGroups.map(([label, nav]) => `
    <div class="side-label">${esc(tr(label))}</div>
    ${nav.map(([r,n,i]) => `<a class="nav-link ${group===r?'active':''}" ${group===r?'aria-current="page"':''} href="#${r}">
      ${ico(i)}<span>${esc(tr(n))}</span>${r==='agents'&&pending?`<span class="nav-count" aria-label="${pending} pending approvals">${num(pending)}</span>`:''}</a>`).join('')}`).join('');
  const breadcrumb = project ? `<a href="#projects" class="crumb">${tr('Projects')}</a><span class="crumb-divider">/</span><strong class="project-crumb" title="${esc(project.name)}">${esc(project.name)}</strong>` : `<span class="crumb">${tr('Workspace')}</span><span class="crumb-divider">/</span><strong>${esc(tr(navName(group)))}</strong>`;
  return `<div class="shell ${menu?'menu-open':''}">
    ${menu?`<button class="nav-backdrop" type="button" data-action="menu" aria-label="${tr('Close navigation')}"></button>`:''}
    <aside class="sidebar ${menu?'open':''}" id="app-navigation" aria-label="${tr('Main navigation')}">
      <div class="sidebar-brand"><a href="#home" aria-label="Tavanex home">${brand}</a>${btn('','menu','sidebar-close icon','close')}</div>
      <a class="orgbox" href="#organization"><span class="avatar">${esc(s.org.slice(0,2).toUpperCase())}</span><div><strong>${esc(s.org)}</strong><small>${dual('Demo organization','سازمان نمایشی')}</small></div>${ico('settings')}</a>
      <nav class="side-navigation">${navigation}</nav>
      <div class="side-foot"><div class="sidebar-status"><i class="status-dot"></i><div><strong>${tr('Demo workspace')}</strong><small>${tr('Local browser session')}</small></div></div><a class="nav-link" href="#home">${ico('globe')}<span>${esc(tr('Public website'))}</span></a></div>
    </aside>
    <div class="mainwrap">
      <header class="topbar"><div class="topbar-location row">${btn('','menu','menu-toggle icon','menu',`aria-controls="app-navigation" aria-expanded="${menu}"`)}<div class="breadcrumbs">${breadcrumb}</div></div>
        <div class="topbar-tools row">${btn(s.lang==='en'?'فارسی':'English','language','text','globe')}${btn('','theme','icon',s.theme==='light'?'moon':'sun')}${link('','notifications','icon','bell')}<a href="#settings" class="avatar account-avatar" aria-label="${tr('Account settings')}">DR</a></div></header>
      <div class="demo-strip"><span class="demo-marker"><i class="status-dot"></i><strong>${tr('Demo mode')}</strong></span><span class="demo-copy">${dual('Compute, balances and agent actions are simulated locally.','پردازش، موجودی و عملکرد عامل‌ها به‌صورت محلی شبیه‌سازی می‌شوند.')}</span><button data-action="reset">${tr('Reset demo')}</button></div>
      <main class="content" id="main" tabindex="-1">${body}</main>
    </div></div>`;
}

function art() {
  return `<div class="hero-visual">
    <div class="console-art" aria-label="Illustrative project interface">
      <div class="art-head"><div class="art-dots"><i></i><i></i><i></i></div><span>${tr('Project Studio')}</span><span class="art-demo-tag">${tr('Illustrative')}</span></div>
      <div class="art-workspace"><div class="art-rail">${['home','folder','gpu','activity','agent'].map(i=>`<span class="${i==='folder'?'rail-active':''}">${ico(i)}</span>`).join('')}</div>
        <div class="art-body">
          <div class="art-project"><span class="project-symbol">${ico('folder')}</span><div><h3>Atlas / Image classifier</h3><small>${dual('PyTorch · Persistent workspace','پایتورچ · فضای کاری ماندگار')}</small></div><span class="art-project-status"><i class="status-dot"></i>${tr('Active')}</span></div>
          <div class="art-grid"><div class="art-card"><small>${dual('Attached compute','پردازش متصل')}</small><div class="art-gpu"><span class="art-gpu-icon">${ico('gpu')}</span><div><strong>A100 SXM</strong><small>80 GB VRAM</small></div></div><div class="art-card-line"><span>${tr('Guaranteed')}</span><b>92,000 <small>toman/h</small></b></div></div>
            <div class="art-card"><small>${dual('Experiment progress','پیشرفت آزمایش')}</small><div class="art-progress"><strong>68<span>%</span></strong><div class="art-spark" aria-hidden="true">${[26,40,34,59,53,72,63,82,76,91].map(v=>`<i style="height:${v}%"></i>`).join('')}</div></div><div class="progress"><i style="width:68%"></i></div><small>Epoch 7 / 10</small></div></div>
          <div class="art-code"><div class="art-log-heading">${ico('terminal')} <span>${dual('Execution log','گزارش اجرا')}</span><span class="art-log-live">${dual('Example run','اجرای نمونه')}</span></div><div><span>[agent]</span> Scope validated: atlas / execute</div><div><span>[gpu]</span> Environment ready · CUDA</div><div><span>[job]</span> Epoch 7/10 · checkpoint saved</div><div><span>[budget]</span> Within authorized limit</div></div>
          <div class="art-footer"><div class="row">${ico('shield')}<span>${dual('Project persists after release','پروژه پس از آزادسازی حفظ می‌شود')}</span></div>${link('Open sample project','project/'+s.projects[0].id,'art-link')}</div>
        </div>
      </div>
    </div>
    <div class="hero-visual-caption"><i class="status-dot"></i>${dual('Interactive product preview · no live GPU access','پیش‌نمایش تعاملی محصول · بدون دسترسی واقعی GPU')}</div>
  </div>`;
}

function landing() {
  const sample = s.projects[0];
  const headline = dual('Compute when you need it.', 'وقتی نیاز دارید، پردازش کنید.');
  const subline = dual("Earn when you don't.", 'وقتی ندارید، درآمد کسب کنید.');
  const offers = s.offers.filter(o => o.available).sort((a, b) => a.price - b.price);
  return `<div class="landing">
    <header class="landnav"><div class="landnav-inner"><a href="#home" aria-label="Tavanex home">${brand}</a>
      <nav aria-label="${tr('Product navigation')}"><a href="#market">${tr('Marketplace')}</a><a href="#provider">${tr('For providers')}</a><a href="#agents">${tr('Agent Hub')}</a><a href="#docs">${tr('Developer guides')}</a></nav>
      <div class="row">${btn(s.lang==='en'?'فارسی':'English','language','ghost','globe')}${link('Start demo','dashboard','bright')}</div></div></header>
    <main id="main" tabindex="-1">
      <section class="hero"><div class="hero-inner"><div class="hero-copy">
        <div class="eyebrow"><span class="eyebrow-line"></span>${dual('Managed GPU marketplace','بازار مدیریت‌شده GPU')}</div>
        <h1>${headline}<span>${subline}</span></h1>
        <p>${dual('Discover GPU capacity, run work in a persistent project, and release compute when you’re done. Share available infrastructure on your own terms.','ظرفیت GPU را پیدا کنید، در پروژه‌ای ماندگار کار کنید و پس از اتمام کار پردازش را آزاد کنید. زیرساخت آزاد خود را با شرایط دلخواه به اشتراک بگذارید.')}</p>
        <div class="row hero-actions">${link('Start demo','dashboard','bright')}${link('Explore GPUs','market','ghost','gpu')}</div>
        <p class="hero-assurance">${ico('shield')}${dual('Free interactive demo. No sign-in or payment required.','نمایش تعاملی رایگان، بدون نیاز به ورود یا پرداخت.')}</p>
      </div>${art()}</div>
      <div class="hero-bottom"><div>${ico('folder')}<span>${dual('Persistent project workspaces','فضاهای کاری ماندگار')}</span></div><div>${ico('gpu')}<span>${dual('Flexible GPU rental terms','شرایط اجاره انعطاف‌پذیر')}</span></div><div>${ico('agent')}<span>${dual('Scoped AI agent access','دسترسی محدود عامل هوشمند')}</span></div></div></section>
      <section class="land-section persona-section"><div class="land-section-heading"><div><div class="eyebrow">${dual('Get started','شروع کنید')}</div><h2>${dual('One platform, three ways to work.','یک پلتفرم، سه روش کار.')}</h2></div><p>${dual('Choose a workflow and explore the same marketplace from different perspectives.','یک گردش کار را انتخاب کنید و بازار را از دیدگاه‌های مختلف تجربه کنید.')}</p></div>
        <div class="persona-grid">
          <article class="persona-card"><span class="persona-icon">${ico('folder')}</span><h3>${dual('For researchers','برای پژوهشگران')}</h3><p>${dual('Compare GPUs, create a project, run experiments and keep your results.','GPUها را مقایسه کنید، پروژه بسازید و نتایج را حفظ کنید.')}</p>${link('Open sample project','project/'+sample.id,'persona-link','folder')}</article>
          <article class="persona-card"><span class="persona-icon">${ico('gpu')}</span><h3>${dual('For infrastructure providers','برای ارائه‌دهندگان زیرساخت')}</h3><p>${dual('Publish available hardware with your own rates, schedules and sharing rules.','سخت‌افزار آزاد را با قیمت، زمان‌بندی و شرایط خود منتشر کنید.')}</p>${link('Provider Console','provider','persona-link','gpu')}</article>
          <article class="persona-card"><span class="persona-icon">${ico('agent')}</span><h3>${dual('For AI agents','برای عامل‌های هوشمند')}</h3><p>${dual('Delegate project operations within permissions, approval rules and spending limits.','عملیات پروژه را با مجوزها و سقف هزینه مشخص واگذار کنید.')}</p>${link('Agent Hub','agents','persona-link','agent')}</article>
        </div>
      </section>
      <div class="land-muted"><section class="land-section market-preview"><div class="land-section-heading"><div><div class="eyebrow">${dual('Discover capacity','کشف ظرفیت')}</div><h2>${dual('Find the right GPU for your workload.','GPU مناسب برای کار خود را پیدا کنید.')}</h2></div>${link('Explore GPUs','market','primary','gpu')}</div><p class="intro">${dual('Compare memory, hourly price and rental terms. Filter by the needs of your next experiment.','حافظه، قیمت ساعتی و شرایط اجاره را مقایسه کنید.')}</p>
      <div class="land-offers">${offers.slice(0,3).map(o=>offerCard(o,true)).join('')}</div><small class="land-disclosure">${dual('Sample marketplace inventory and prices in toman/hour.','موجودی و قیمت نمونه بازار به تومان در ساعت.')}</small></section></div>
      <section class="land-section land-feature workspace-feature"><div><div class="eyebrow">${dual('Projects, made portable','پروژه‌های قابل انتقال')}</div><h2>${dual('Your project stays. Compute comes and goes.','پروژه شما ماندگار است. پردازش می‌آید و می‌رود.')}</h2><p class="intro">${dual('Keep code, data, environments and checkpoints together while changing hardware as your needs evolve.','کد، داده، محیط اجرا و نقاط بازیابی را حفظ کنید و سخت‌افزار را مطابق نیاز تغییر دهید.')}</p>${link('Open sample project','project/'+sample.id,'primary','folder')}</div>
      <div class="life-visual panel"><div class="life-workspace"><span class="project-symbol">${ico('folder')}</span><div><strong>Atlas workspace</strong><small>train.py · config.yaml · checkpoints</small></div><span class="pill neutral">${tr('Persistent')}</span></div><div class="life-connection"></div><div class="life-resources"><div><span class="resource-device">${ico('gpu')}</span><strong>RTX 4090</strong><small>Development</small></div><span class="life-swap" aria-hidden="true">${ico('activity')}</span><div><span class="resource-device">${ico('gpu')}</span><strong>A100 SXM</strong><small>Training</small></div></div><div class="life-caption">${ico('check')}${dual('Switch rented hardware while preserving project assets.','سخت‌افزار اجاره‌ای را تغییر دهید و فایل‌های پروژه را حفظ کنید.')}</div></div></section>
      <div class="land-muted"><section class="land-section land-feature provider-feature"><div class="provider-visual"><img src="assets/gpu-infrastructure.webp" alt="Illustrative GPU server racks in a data center" loading="lazy" width="960" height="640"><div class="hardware-overlay"><div class="row"><span class="hardware-icon">${ico('gpu')}</span><div><strong>${dual('Capacity sharing','اشتراک ظرفیت')}</strong><small>${dual('Illustrative provider schedule','زمان‌بندی نمایشی ارائه‌دهنده')}</small></div></div><div class="availability-track"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="chart-labels"><span>${dual('Internal use','استفاده داخلی')}</span><span>${dual('Rental availability','آماده اجاره')}</span></div></div></div><div><div class="eyebrow">${dual('For infrastructure owners','برای صاحبان زیرساخت')}</div><h2>${dual('Unlock capacity. Keep control.','ظرفیت را آزاد کنید و کنترل را حفظ کنید.')}</h2><p class="intro">${dual('Set availability and rates, retain time for internal use, honor existing bookings and track utilization and earnings.','زمان دسترسی و قیمت را تعیین کنید، زمان استفاده داخلی را حفظ کنید و درآمد را پیگیری کنید.')}</p>${link('Provider Console','provider','primary','gpu')}</div></section></div>
      <section class="land-section land-feature agent-feature"><div><div class="eyebrow">${dual('Agent-native computing','پردازش عامل‌محور')}</div><h2>${dual('Let agents manage compute with your permission.','مدیریت پردازش را با مجوز خود به عامل‌ها بسپارید.')}</h2><p class="intro">${dual('Grant project-specific authority, define spending limits and review approvals. Revoke access whenever you need.','مجوزهای محدود به پروژه و سقف هزینه تعیین کنید و در هر زمان دسترسی را لغو کنید.')}</p><div class="row">${link('Agent Hub','agents','primary','agent')}${link('Developer guides','docs','text','book')}</div></div><div class="panel agent-preview"><div class="between"><div class="row"><span class="persona-icon">${ico('agent')}</span><div><h3>${dual('Research assistant','دستیار پژوهشی')}</h3><small>Atlas workspace</small></div></div><span class="pill neutral">${tr('Illustrative')}</span></div><div class="rule"></div><div class="grant-preview"><div>${ico('check')}<strong>${dual('Read workspace','خواندن فضای کاری')}</strong><span class="pill">${tr('Allowed')}</span></div><div>${ico('shield')}<strong>${dual('Allocate compute','تخصیص پردازش')}</strong><span class="pill warn">${tr('Approval required')}</span></div><div>${ico('wallet')}<strong>${tr('Spending limit')}</strong><b>120,000 <small>toman</small></b></div></div><div class="note">${ico('shield')} ${dual('Every authorized action is recorded.','هر عملیات مجاز ثبت می‌شود.')}</div></div></section>
      <section class="land-cta"><div><h2>${dual('See your next project take shape.','پروژه بعدی خود را تجربه کنید.')}</h2><p>${dual('Explore the complete browser-local product demo.','نسخه نمایشی کامل محصول را در مرورگر تجربه کنید.')}</p></div>${link('Start demo','dashboard','bright')}</section>
    </main><footer class="land-footer">${brand}<span>Tavanex · Sharif University of Technology · SRE MVP</span><div class="row"><a href="#docs">${tr('Developer guides')}</a><a href="#support">${tr('Support')}</a></div></footer></div>`;
}

function listProjects(limit = null) {
  return s.projects.slice(0, limit ?? s.projects.length).map(p => {
    const rental = store.active(p.id),
      latest = p.jobs[0];
    return `<article class="panel project-card"><div class="project-card-head"><span class="project-symbol">${ico('folder')}</span>${pill(rental?.status||'Workspace ready')}</div>
      <div class="project-card-title"><a href="#project/${p.id}"><h3>${esc(p.name)}</h3></a><p>${esc(p.description||'Persistent computational workspace')}</p></div>
      <div class="project-facts"><span title="${esc(p.environment)}">${ico('terminal')}${esc(p.environment)}</span><span>${ico('file')}${num(p.files.length)} ${tr('files')}</span><span>${ico('activity')}${num(p.jobs.length)} ${tr('experiments')}</span></div>
      ${latest?`<div class="project-latest"><small>${tr('Latest experiment')}</small><strong>${esc(latest.name)}</strong>${pill(latest.status)}</div>`:''}
      <div class="card-footer"><small>${rental?esc(rental.model):tr('No compute attached')}</small>${link('Open project','project/'+p.id,'primary')}</div></article>`;
  }).join('');
}

function activity(limit = 6, type = '') {
  const es = s.events.filter(e => !type || e.type === type).slice(0, limit);
  return es.length ? `<div class="timeline">${es.map(e=>`<div class="timeline-item"><span class="timeline-icon">${ico(e.type==='agent'?'agent':e.type==='compute'?'gpu':e.type==='job'?'activity':e.type==='provider'?'gpu':'bell')}</span><div><strong style="font-size:.87rem">${esc(e.message)}</strong><p>${date(e.at)}</p></div></div>`).join('')}</div>` : empty('No activity', 'Actions will appear here.');
}

function dashboard() {
  const active = s.rentals.filter(r => ['Active', 'Scheduled', 'Provisioning'].includes(r.status));
  const jobs = s.projects.flatMap(p => p.jobs.map(j => ({
    ...j,
    pid: p.id
  })));
  const first = s.projects.find(p => store.active(p.id)) || s.projects[0];
  const rental = store.active(first.id),
    hasResult = first.files.some(f => f.type === 'Artifact');
  const stage = rental?.status === 'Active' ? (hasResult ? 'results' : 'run') : rental ? 'provision' : hasResult ? 'results' : 'attach';
  const next = {
    attach: [dual('Find compute for your project', 'پردازش مناسب پروژه را پیدا کنید'), dual('Your sample workspace is ready. Choose a GPU to start a rental.', 'فضای کاری نمونه آماده است. برای شروع اجاره GPU انتخاب کنید.'), btn('Browse GPU offers', 'browseForProject', 'primary', 'gpu', `data-pid="${first.id}"`)],
    provision: [dual('Your reservation is in progress', 'رزرو شما در حال انجام است'), dual('Open your project to follow resource availability.', 'پروژه را برای پیگیری دسترسی منبع باز کنید.'), btn('View compute', 'openStudio', 'primary', 'gpu', `data-pid="${first.id}" data-tab="Compute"`)],
    run: [dual('Ready to run an experiment', 'آماده اجرای آزمایش'), dual('Your compute is attached. Submit a demo workload and inspect its logs.', 'پردازش متصل است. یک کار نمایشی ثبت و گزارش‌ها را بررسی کنید.'), btn('Run experiment', 'run', 'primary', 'terminal', `data-pid="${first.id}"`)],
    results: [dual('Review your experiment results', 'نتایج آزمایش را مشاهده کنید'), dual('Download an output or release compute when finished.', 'خروجی را دانلود یا پردازش را آزاد کنید.'), btn('View artifacts', 'openStudio', 'primary', 'download', `data-pid="${first.id}" data-tab="Artifacts"`)]
  } [stage];
  const remaining = store.remaining(),
    held = store.held(),
    spent = store.spent(),
    budgetPercent = s.budget ? Math.min(100, (held + spent) / s.budget * 100) : 0;
  return `<div class="dashboard-heading">${heading('Overview',dual('Manage your projects, resources and activity.','پروژه‌ها، منابع و فعالیت‌ها را مدیریت کنید.'),btn('New project','newProject','primary','plus')+link('Explore GPUs','market','','gpu'))}</div>
    <div class="grid g4 metric-grid">${metric('Projects',num(s.projects.length),dual('Persistent workspaces','فضاهای کاری ماندگار'),'folder')}${metric('Active compute',num(active.length),dual('Active and upcoming rentals','اجاره‌های فعال و آینده'),'gpu')}${metric('Available budget',num(remaining)+' <small>'+tr('Toman')+'</small>',dual('Demo budget available','بودجه نمایشی در دسترس'),'wallet')}${metric('Experiments',num(jobs.length),dual('Submitted demo jobs','کارهای نمایشی ثبت‌شده'),'activity')}</div>
    <section class="dashboard-start"><div class="start-main"><div class="eyebrow">${dual('Continue your workspace','ادامه فضای کاری')}</div><h2>${next[0]}</h2><p>${next[1]}</p><div class="row">${next[2]}${link('Open project','project/'+first.id,'text','folder')}</div></div><div class="start-steps"><div class="start-step ${first.files.length?'done':''}"><span>${ico(first.files.length?'check':'folder')}</span><div><strong>${tr('Create workspace')}</strong><small>${num(first.files.length)} ${tr('files')}</small></div></div><div class="start-step ${rental?'done':'current'}"><span>${ico(rental?'check':'gpu')}</span><div><strong>${tr('Attach compute')}</strong><small>${rental?esc(rental.model):tr('Choose a GPU')}</small></div></div><div class="start-step ${hasResult?'done':rental?'current':''}"><span>${ico(hasResult?'check':'activity')}</span><div><strong>${tr('Run experiment')}</strong><small>${hasResult?tr('Results ready'):tr('Save your outputs')}</small></div></div></div></section>
    <div class="section-head between dashboard-section"><div><h2>${tr('Your projects')}</h2><p>${dual('Pick up where you left off.','از همان‌جا ادامه دهید.')}</p></div>${link('View all','projects','text')}</div>
    <div class="grid g3 project-grid">${listProjects(3)}${s.projects.length<3?`<button class="panel project-add" data-action="newProject"><span class="project-symbol">${ico('plus')}</span><strong>${tr('New project')}</strong><small>${dual('Create a workspace','ایجاد فضای کاری')}</small></button>`:''}</div>
    <div class="dashboard-bottom widecols">${section('Compute reservations',dual('Current and upcoming rentals.','اجاره‌های جاری و آینده.'),active.length?rentalsTable(active):`<div class="inline-empty"><span class="metric-icon">${ico('gpu')}</span><div><h3>${tr('No active compute')}</h3><p>${dual('Choose a GPU when you need it.','در صورت نیاز GPU انتخاب کنید.')}</p></div>${link('Explore GPUs','market','text')}</div>`,link('Marketplace','market','text'))}
      ${section('Budget overview',dual('Simulated usage for this workspace.','مصرف شبیه‌سازی‌شده فضای کاری.'),`<div class="budget-meter"><strong>${money(remaining)}</strong><small>${tr('remaining')}</small><div class="budget-track"><i style="width:${s.budget?Math.min(100,spent/s.budget*100):0}%"></i><b style="width:${s.budget?Math.min(100,held/s.budget*100):0}%"></b></div><div class="budget-legend"><span><i></i>${tr('Used')} ${money(spent)}</span><span><i></i>${tr('Reserved')} ${money(held)}</span></div><p class="small">${num(budgetPercent)}% ${dual('committed or used','تعهد یا مصرف شده')}</p></div>`,link('Billing','billing','text'))}</div>
    <div class="dashboard-bottom">${section('Recent activity',dual('Latest workspace events.','آخرین رویدادهای فضای کاری.'),activity(4),link('Notifications','notifications','text'))}</div>`;
}

function projects() {
  return heading('Projects', dual('Keep files, environments and results across rentals.', 'فایل‌ها، محیط‌ها و نتایج را در اجاره‌های مختلف حفظ کنید.'), btn('New project', 'newProject', 'primary', 'plus')) + `<div class="section-head between"><h2>${num(s.projects.length)} ${tr('projects')}</h2><small>${tr('Persistent workspaces')}</small></div><div class="grid g3 project-grid">${listProjects()}<button class="panel project-add" data-action="newProject"><span class="project-symbol">${ico('plus')}</span><strong>${tr('New project')}</strong><small>${dual('Create a workspace','ایجاد فضای کاری')}</small></button></div>`;
}

function offerAvailability(o) {
  if (!o.available) return 'Unavailable';
  const start = now(),
    end = start + 60000;
  const internal = o.blockStart && start < o.blockEnd && o.blockStart < end;
  return internal || store.overlaps(o.id, start, end) ? 'Reserved now' : 'Available';
}

function offerCard(o, publicPage = false) {
  const status = offerAvailability(o),
    selected = compare.has(o.id);
  const action = o.available ? btn(status === 'Reserved now' ? 'Schedule GPU' : 'Book GPU', 'book', 'primary', 'gpu', `data-id="${o.id}"`) : btn('Offer details', 'details', '', '', `data-id="${o.id}"`);
  const memory = o.gpus > 1 ? `${o.vram} GB total` : `${o.vram} GB`;
  return `<article class="panel offer ${selected?'offer-selected':''}">
    <div class="offer-top"><span class="gpu-icon">${ico('gpu')}</span><div class="offer-name"><h3>${esc(o.model)}</h3><small>${esc(o.provider)} · ${esc(o.region)}</small></div>${pill(status)}</div>
    <div class="offer-price"><div class="price">${num(o.price)} <small>${tr('toman/h')}</small></div><span class="term-badge ${o.mode==='Interruptible'?'interruptible':''}">${ico(o.mode==='Guaranteed'?'shield':'clock')}${tr(o.mode)}</span></div>
    <div class="offer-specs"><div class="spec">${tr('GPU memory')}<strong>${memory}</strong></div><div class="spec">${tr('GPU count')}<strong>${o.gpus}</strong></div><div class="spec">${tr('CPU / RAM')}<strong>${o.cpu} vCPU / ${o.ram} GB</strong></div><div class="spec">${tr('Storage')}<strong>${o.storage} GB</strong></div></div>
    <div class="offer-bottom"><div class="offer-reliability"><span>${ico('activity')} ${tr('Reliability (demo)')}</span><strong>${o.reliability?o.reliability+'%':tr('New offer')}</strong></div>
    ${publicPage?btn('View offer','details','primary','gpu',`data-id="${o.id}"`): `<div class="offer-actions"><label class="choice compare-choice"><input type="checkbox" data-compare="${o.id}" ${selected?'checked':''}> ${tr('Compare')}</label><div class="row">${o.available?btn('Details','details','text','','data-id="'+o.id+'"'):''}${action}</div></div>`}</div>
  </article>`;
}

function marketplace() {
  let offers = s.offers.filter(o => (!filters.search || (o.model + ' ' + o.provider + ' ' + o.region).toLowerCase().includes(filters.search.toLowerCase())) && o.vram >= Number(filters.vram) && (!filters.budget || o.price <= Number(filters.budget)) && (filters.mode === 'All' || o.mode === filters.mode) && (!filters.availableOnly || offerAvailability(o) === 'Available'));
  offers.sort((a, b) => filters.sort === 'price' ? a.price - b.price : filters.sort === 'memory' ? b.vram - a.vram : Number(offerAvailability(b) === 'Available') - Number(offerAvailability(a) === 'Available') || Number(b.mode === 'Guaranteed') - Number(a.mode === 'Guaranteed') || a.price - b.price);
  const selectedProject = s.projects.find(p => p.id === marketProject);
  const chosen = s.offers.filter(o => compare.has(o.id));
  const activeFilters = filters.search || Number(filters.vram) || filters.mode !== 'All' || filters.sort !== 'recommended' || filters.budget || filters.availableOnly;
  const context = selectedProject ? `<div class="market-context"><span class="metric-icon">${ico('folder')}</span><div><strong>${dual('Attaching compute to','اتصال پردازش به')} ${esc(selectedProject.name)}</strong><small>${dual('This workspace will be preselected at checkout.','این فضای کاری در رزرو از پیش انتخاب می‌شود.')}</small></div><div class="row">${link('Open project','project/'+selectedProject.id,'text')}${btn('Clear','clearMarketProject','icon','close')}</div></div>` : '';
  return heading('Marketplace', dual('Compare GPU capacity, rental terms and hourly pricing.', 'ظرفیت GPU، شرایط اجاره و قیمت ساعتی را مقایسه کنید.'), btn('Workload recommendation', 'recommend', 'primary', 'search')) + context + `
    <div class="panel market-filter-panel"><form id="filters" class="filters ${filtersExpanded?'filters-expanded':''}" aria-label="${tr('Filter offers')}">${field('Search GPU or provider','search',{value:filters.search,cls:'search',placeholder:dual('Search model, provider or location','جستجوی مدل، ارائه‌دهنده یا مکان')})}${field('Minimum VRAM','vram',{options:[['0','Any memory'],['16','16 GB+'],['24','24 GB+'],['48','48 GB+'],['80','80 GB+']],value:filters.vram})}${field('Rental terms','mode',{options:['All','Guaranteed','Interruptible'],value:filters.mode})}${field('Sort by','sort',{options:[['recommended','Recommended'],['price','Lowest price'],['memory','Highest memory']],value:filters.sort})}</form>
      <div class="market-filter-footer"><div class="mobile-filter-control">${btn(filtersExpanded?'Hide filters':'Filters','toggleMarketFilters','','settings',`aria-expanded="${filtersExpanded}" aria-controls="filters"`)}</div><label class="choice market-available"><input type="checkbox" data-available-only ${filters.availableOnly?'checked':''}> ${tr('Available now only')}</label><div class="row">${activeFilters?btn('Clear filters','clearFilters','text','close'):''}<small>${dual('Availability is rechecked at booking.','دسترس‌پذیری در زمان رزرو دوباره بررسی می‌شود.')}</small></div></div>
      ${filters.workload?`<div class="recommendation-note"><span class="metric-icon">${ico('search')}</span><div><strong>${esc(filters.workload)}</strong><p>${filters.vram} GB+ VRAM · ${tr('Max')} ${money(filters.budget)}/h. ${dual('Suggested shortlist; validate actual workload compatibility.','فهرست پیشنهادی؛ سازگاری واقعی کار را بررسی کنید.')}</p></div>${btn('Clear recommendation','clearFilters','text')}</div>`:''}
    </div>
    <div class="section-head between market-results"><div><h2>${num(offers.length)} ${dual('GPU offers','پیشنهاد GPU')}</h2><small>${dual('Illustrative inventory','موجودی نمایشی')} · ${num(offers.filter(o=>offerAvailability(o)==='Available').length)} ${tr('available now')}</small></div>${chosen.length?`<span class="pill neutral">${num(chosen.length)} ${tr('selected')}</span>`:''}</div>
    <div class="grid g3 offer-grid">${offers.length?offers.map(o=>offerCard(o)).join(''):`<section class="panel market-empty">${empty('No matching GPUs','Change your filters or budget.',btn('Clear filters','clearFilters','primary'))}</section>`}</div>
    ${chosen.length?`<div class="comparebar" role="region" aria-label="${tr('Compare GPU offers')}"><div class="compare-summary"><strong>${num(chosen.length)} ${tr('selected for comparison')}</strong><small>${chosen.length<2?dual('Select one more offer to compare.','یک پیشنهاد دیگر را برای مقایسه انتخاب کنید.'):esc(chosen.map(o=>o.model).join(' · '))}</small></div><div class="row">${btn('Clear','clearCompare','ghost')}${btn('Compare','compare','bright','',chosen.length<2?'disabled':'')}</div></div>`:''}`;
}

function rentalsTable(rs) {
  return `<div class="tablewrap"><table><thead><tr><th>GPU</th><th>Project</th><th>Status</th><th>Ends</th><th>Authorized estimate</th><th>Action</th></tr></thead><tbody>${rs.map(r=>`<tr><td><strong>${esc(r.model)}</strong></td><td>${esc(store.getProject(r.pid).name)}</td><td>${pill(r.status)}</td><td>${date(r.end)}</td><td>${money(r.cost)}</td><td>${link('Open project','project/'+r.pid,'text')}</td></tr>`).join('')}</tbody></table></div>`;
}


const sampleLoss = [1.18, 0.91, 0.75, 0.64, 0.52, 0.44, 0.37, 0.31, 0.27, 0.24];

function experimentTrace(job) {
  const count = Math.max(0, Math.min(sampleLoss.length, Math.floor(job.progress / 10)));
  return sampleLoss.slice(0, count);
}

function experimentLog(job) {
  const training = experimentTrace(job).map((loss, i) => `[demo] Epoch ${i+1}/10 · illustrative loss ${loss.toFixed(2)}`);
  return [...job.logs.slice(0, 3), ...training, ...job.logs.slice(3), `[demo] ${job.status} · progress ${job.progress}%`].join('\n');
}

function experimentResult(project, job) {
  const artifact = project.files.find(f => f.type === 'Artifact' && f.name.endsWith(`-${job.id.slice(0,5)}-results.json`));
  if (!artifact) return null;
  try {
    const result = JSON.parse(artifact.content);
    return result.illustrative === true && Number.isFinite(result.accuracy) && Number.isFinite(result.loss) ? {
      ...result,
      artifact
    } : null;
  } catch {
    return null;
  }
}

function experimentHardware(job) {
  return s.rentals.find(r => r.id === job.rentalId)?.model || dual('Previous allocation', 'تخصیص قبلی');
}

function runActions(project, job) {
  const data = `data-pid="${project.id}" data-id="${job.id}"`;
  return btn('Logs', 'logs', '', 'terminal', data) + (job.status === 'Running' ? btn('Cancel job', 'cancelJob', 'danger', '', data) : ['Failed', 'Interrupted'].includes(job.status) ? btn('Retry', 'retry', 'primary', '', data) : job.status === 'Completed' ? btn('View artifacts', 'projectTab', 'primary', 'download', 'data-tab="Artifacts"') : '');
}

function experimentMonitor(project, job) {
  const trace = experimentTrace(job),
    result = experimentResult(project, job);
  const running = job.status === 'Running',
    finalSuccess = job.status === 'Completed',
    failed = ['Failed', 'Interrupted', 'Cancelled'].includes(job.status);
  const progress = Math.min(100, Math.max(0, job.progress));
  const last = trace.at(-1);
  const graph = sampleLoss.map((loss, i) => {
    const observed = i < trace.length;
    return `<div class="loss-column"><div class="loss-bar-area"><i class="loss-bar ${observed?'observed':''}" style="height:${loss/1.24*100}%" title="${tr('Epoch')} ${i+1}: ${observed?loss.toFixed(2):tr('Not reached')}"></i></div><span>${num(i+1)}</span></div>`;
  }).join('');
  return `<div class="experiment-monitor panel"><div class="run-monitor-head"><div class="run-identity"><span class="run-symbol">${ico('activity')}</span><div><small>${tr('Experiment details')}</small><h2>${esc(job.name)}</h2><p>${esc(experimentHardware(job))} · ${job.agentId?tr('Agent run'):tr('User run')} · ${date(job.started)}</p></div></div><div class="row">${pill(job.status)}${runActions(project,job)}</div></div>
  <div class="monitor-progress"><div><span>${tr('Job progress')}</span><strong>${num(progress)}%</strong></div><div class="progress" role="progressbar" aria-label="${tr('Job progress')}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:${progress}%"></i></div><small>${running?dual('Simulated job is running. Updates appear automatically.','کار نمایشی در حال اجراست و به‌صورت خودکار به‌روز می‌شود.'):finalSuccess?dual('Demo job completed and saved its results.','کار نمایشی تکمیل شد و نتایج آن ذخیره شده است.'):dual('The demo job stopped. Inspect logs or retry when ready.','کار نمایشی متوقف شد. گزارش‌ها را بررسی یا دوباره تلاش کنید.')}</small></div>
  <div class="monitor-stats"><div><small>${tr('Epoch')}</small><strong>${num(trace.length)} <small>/ 10</small></strong></div><div><small>${tr('Sample loss')}</small><strong>${last==null?'—':last.toFixed(2)}</strong></div><div><small>${tr('Sample accuracy')}</small><strong>${result?Math.round(result.accuracy*100)+'%':'—'}</strong></div><div><small>${tr('Saved outputs')}</small><strong>${result?2:0}</strong></div></div>
  <div class="monitor-detail"><div class="monitor-chart"><div class="between"><div><h3>${tr('Illustrative training loss')}</h3><small>${dual('Example trace, never measured on real hardware.','ردیابی نمونه، بدون اندازه‌گیری واقعی سخت‌افزار.')}</small></div><span class="pill neutral">${tr('Demo mode')}</span></div><div class="loss-chart" role="img" aria-label="${dual('Illustrative loss per completed epoch','خطای نمونه در هر دوره تکمیل‌شده')}"><div class="loss-axis"><span>1.2</span><span>0.8</span><span>0.4</span><span>0</span></div><div class="loss-plot">${graph}</div></div><div class="chart-axis-label">${tr('Epoch')}</div></div>
  <div class="monitor-log"><div class="monitor-log-head"><div class="row">${ico('terminal')}<strong>${tr('Execution log')}</strong></div><span>${running?tr('Updating'):tr('Archived')}</span></div><pre>${esc(experimentLog(job))}</pre></div></div>
  ${result?`<div class="monitor-result"><span class="metric-icon">${ico('check')}</span><div><h3>${tr('Experiment outputs saved')}</h3><small>${dual('Illustrative result metrics and checkpoint remain available after release.','معیارهای نمونه و نقطه بازیابی پس از آزادسازی در دسترس می‌مانند.')}</small></div>${btn('Download results','download','','download',`data-pid="${project.id}" data-name="${esc(result.artifact.name)}"`)}</div>`:failed?`<div class="note warning" style="margin-top:16px">${dual('The experiment ended before saving successful results. Review the logs for details.','آزمایش پیش از ذخیره نتایج موفق پایان یافت. گزارش‌ها را بررسی کنید.')}</div>`:''}</div>`;
}

function experimentWorkspace(project) {
  const jobs = project.jobs;
  if (!jobs.length) {
    return section('Experiments', dual('Submit a workload, observe its progress and retrieve saved outputs.', 'یک کار را ثبت کنید، پیشرفت را مشاهده و خروجی را دریافت کنید.'), `<div class="onboard-panel experiment-onboard"><div class="onboard-copy"><span class="onboard-icon">${ico('activity')}</span><h2>${tr('Run your first experiment')}</h2><p>${dual('Try the browser-local training workflow with an attached GPU reservation.','گردش کار آموزش نمایشی را با رزرو GPU متصل تجربه کنید.')}</p>${store.active(project.id)?.status==='Active'?btn('Run experiment','run','primary','terminal',`data-pid="${project.id}"`):btn('Attach compute','attach','primary','gpu',`data-pid="${project.id}"`)}</div><div class="onboard-steps"><div><span>${ico('terminal')}</span><div><strong>${tr('Submit job')}</strong><small>${tr('Choose an experiment scenario')}</small></div></div><div><span>${ico('activity')}</span><div><strong>${tr('Monitor progress')}</strong><small>${dual('View the demo losses and logs','مشاهده خطاها و گزارش‌های نمایشی')}</small></div></div><div><span>${ico('download')}</span><div><strong>${tr('Retrieve artifacts')}</strong><small>${dual('Download results and checkpoints','دریافت خروجی‌ها و نقاط بازیابی')}</small></div></div></div></div>`);
  }
  const current = jobs.find(j => j.id === selectedExperiment) || jobs.find(j => j.status === 'Running') || jobs[0];
  const completed = jobs.filter(j => experimentResult(project, j));
  return `<div class="experiments-head between"><div><h2>${tr('Experiments')}</h2><p>${dual('Monitor simulated jobs, review logs and compare saved results.','کارهای نمایشی را پایش کنید، گزارش‌ها و نتایج ذخیره‌شده را مقایسه کنید.')}</p></div><div class="row">${completed.length>1?btn('Compare results','compareRuns','','activity',`data-pid="${project.id}"`):''}${btn('Run experiment','run','primary','terminal',`data-pid="${project.id}"`)}</div></div>
    ${experimentMonitor(project,current)}<div class="dashboard-bottom">${section('Experiment history',dual('Select a run to inspect its metrics and logs.','یک اجرا را برای بررسی معیارها و گزارش‌ها انتخاب کنید.'),`<div class="run-list">${jobs.map(j=>`<button type="button" class="run-list-item ${j.id===current.id?'selected':''}" aria-pressed="${j.id===current.id}" data-action="selectExperiment" data-id="${j.id}"><span class="metric-icon">${ico('activity')}</span><span class="run-list-name"><strong>${esc(j.name)}</strong><small>${esc(experimentHardware(j))} · ${date(j.started)}</small></span><span class="run-list-progress">${num(j.progress)}%<span class="progress"><i style="width:${j.progress}%"></i></span></span>${pill(j.status)}</button>`).join('')}</div>`)}</div>`;
}

function compareExperimentResults(pid) {
  const p = store.getProject(pid),
    completed = p.jobs.map(job => ({
      job,
      result: experimentResult(p, job)
    })).filter(x => x.result);
  if (completed.length < 2) {
    show('Compare results', empty('Two completed runs required', 'Complete two illustrative experiments to compare their saved metrics.'));
    return;
  }
  show('Compare results', `<div class="note">${dual('Metrics come from saved illustrative result files. They do not represent measured performance.','معیارها از فایل‌های نتایج نمایشی ذخیره‌شده خوانده می‌شوند و عملکرد واقعی را نشان نمی‌دهند.')}</div><div class="tablewrap" style="margin-top:14px"><table><thead><tr><th>${tr('Experiment')}</th><th>GPU</th><th>${tr('Accuracy')}</th><th>${tr('Loss')}</th><th>${tr('Epochs')}</th><th>${tr('Result')}</th></tr></thead><tbody>${completed.map(({job,result})=>`<tr><td><strong>${esc(job.name)}</strong><br><small>${date(job.started)}</small></td><td>${esc(experimentHardware(job))}</td><td>${Math.round(result.accuracy*100)}%</td><td>${result.loss.toFixed(2)}</td><td>${num(result.epochs)}</td><td>${btn('Download','download','text','download',`data-pid="${p.id}" data-name="${esc(result.artifact.name)}"`)}</td></tr>`).join('')}</tbody></table></div>`, true);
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
    const artifacts = p.files.filter(f => ['Artifact', 'Checkpoint'].includes(f.type));
    const latest = p.jobs[0];
    const nextAction = r?.status === 'Active' ? btn('Run experiment', 'run', 'primary', 'terminal', `data-pid="${p.id}"`) : r ? btn('View compute', 'projectTab', 'primary', 'gpu', 'data-tab="Compute"') : btn('Browse GPU offers', 'browseForProject', 'primary', 'gpu', `data-pid="${p.id}"`);
    const lifecycle = [{
        icon: 'folder',
        title: tr('Workspace ready'),
        description: `${num(p.files.length)} ${tr('files')} · ${esc(p.environment)}`,
        complete: true,
        action: btn('Files & data', 'projectTab', 'text', '', 'data-tab="Files & data"')
      },
      {
        icon: 'gpu',
        title: r ? esc(r.model) : tr('No active compute'),
        description: r ? `${tr(r.status)} · ${money(r.cost)} ${tr('authorized')}` : dual('Choose a resource that matches your workload.', 'منبعی متناسب با کار خود انتخاب کنید.'),
        complete: Boolean(r),
        action: r ? btn('View compute', 'projectTab', 'text', '', 'data-tab="Compute"') : btn('Quick attach', 'attach', 'text', '', 'data-pid="' + p.id + '"')
      },
      {
        icon: 'activity',
        title: tr('Experiments and results'),
        description: `${num(p.jobs.length)} ${tr('experiments')} · ${num(artifacts.length)} ${tr('saved outputs')}`,
        complete: artifacts.length > 0,
        action: btn('Experiments', 'projectTab', 'text', '', 'data-tab="Experiments"')
      }
    ];
    body = `<div class="studio-overview">
      <div class="grid g3 metric-grid">${metric('Files & data',num(p.files.length),dual('Saved workspace files','فایل‌های فضای کاری'),'folder')}${metric('Experiments',num(p.jobs.length),dual('Submitted demo jobs','کارهای نمایشی ثبت‌شده'),'activity')}${metric('Active compute',r?esc(r.model):tr('Detached'),r?tr(r.status):tr('Attach a GPU when ready'),'gpu')}</div>
      <div class="widecols studio-columns">${section('Project lifecycle',dual('Project assets remain available even when rented compute is released.','فایل‌های پروژه پس از آزادسازی پردازش اجاره‌ای نیز در دسترس هستند.'),`<div class="studio-lifecycle">${lifecycle.map((step,i)=>`<div class="lifecycle-step ${step.complete?'complete':''}"><div class="lifecycle-index"><span>${ico(step.complete?'check':step.icon)}</span>${i<lifecycle.length-1?'<i></i>':''}</div><div class="lifecycle-body"><strong>${step.title}</strong><p>${step.description}</p>${step.action}</div></div>`).join('')}</div><div class="studio-next"><div><strong>${r?.status==='Active'?tr('Ready to run'):r?tr('Reservation in progress'):tr('Ready to attach compute')}</strong><small>${r?.status==='Active'?dual('Submit a job and monitor progress.','کار را ثبت و پیشرفت را پیگیری کنید.'):dual('Choose a resource and review rental terms.','منبع را انتخاب و شرایط اجاره را بررسی کنید.')}</small></div>${nextAction}</div>`)}
      ${section('Recent project files',dual('Files and outputs saved in this workspace.','فایل‌ها و خروجی‌های ذخیره‌شده در فضای کاری.'),p.files.length?`<div class="compact-files">${p.files.slice(0,5).map(f=>`<div class="list-item"><span class="metric-icon file-symbol">${ico('file')}</span><div class="item-main"><strong>${esc(f.name)}</strong><p>${esc(f.type)} · ${num(new Blob([f.content]).size)} B</p></div>${btn('Details','viewFile','text','','data-pid="'+p.id+'" data-name="'+esc(f.name)+'"')}</div>`).join('')}</div>`:empty('No files yet','Upload a file or import a Git repository.'),btn('Upload file','upload','','upload',`data-pid="${p.id}"`))}</div>
      ${latest?section('Latest experiment',dual('Return to logs and saved results.','به گزارش‌ها و نتایج ذخیره‌شده بازگردید.'),`<div class="latest-experiment"><span class="metric-icon">${ico('activity')}</span><div><h3>${esc(latest.name)}</h3><small>${date(latest.started)}</small></div>${pill(latest.status)}<div class="row">${btn('Logs','logs','','terminal',`data-pid="${p.id}" data-id="${latest.id}"`)}${btn('View artifacts','projectTab','primary','','data-tab="Artifacts"')}</div></div>`):''}
    </div>`;
  } else if (tab === 'Files & data' || tab === 'Artifacts') {
    const files = tab === 'Artifacts' ? p.files.filter(f => ['Artifact', 'Checkpoint'].includes(f.type)) : p.files;
    body = section(tab, tab === 'Artifacts' ? 'Download illustrative results or resume an experiment from a checkpoint.' : 'Files stay in your browser. Git imports store an illustrative repository reference; no network request.', files.length ? `<div class="tablewrap"><table><thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Actions</th></tr></thead><tbody>${files.map(f=>`<tr><td>${ico('file')} ${esc(f.name)}</td><td>${esc(f.type)}</td><td>${num(new Blob([f.content]).size)} B</td><td>${btn('Details','viewFile','text','',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}${btn('Download','download','text','download',`data-pid="${p.id}" data-name="${esc(f.name)}"`)}${f.type==='Checkpoint'?btn('Resume','resume','primary','',`data-pid="${p.id}" data-name="${esc(f.name)}"`):''}</td></tr>`).join('')}</tbody></table></div>` : empty('No files yet', 'Upload a file or run an experiment.'), tab === 'Files & data' ? btn('Upload file', 'upload', '', 'upload', `data-pid="${p.id}"`) + btn('Import Git', 'gitImport', 'primary', 'link', `data-pid="${p.id}"`) : '');
  } else if (tab === 'Environment') {
    body = section('Environment', 'Reproducible configuration stored with your workspace.', `<form data-form="environment" data-pid="${p.id}">${field('Prepared environment','environment',{options:['PyTorch 2.5 · Python 3.11','TensorFlow 2.16 · Python 3.11','CUDA 12.4 · Python 3.12','Custom container'],value:p.environment})}<div class="note">Environment selection is recorded in this demo. Private compute supports reviewed Python/CUDA environments, SSH and notebooks.</div><div class="modal-actions"><button class="btn primary" type="submit">${tr('Save')}</button></div></form><pre>environment: ${esc(p.environment)}\nworkspace: ${esc(p.id)}\npersistence: browser demonstration\n</pre>`);
  } else if (tab === 'Compute') {
    body = r ? `<div class="widecols">${section('Connected resource','Temporary compute reservation',`<div class="between"><div class="row"><div class="gpu-icon">${ico('gpu')}</div><div><h2>${esc(r.model)}</h2><p>${esc(r.provider)} · ${tr(r.mode)}</p></div></div>${pill(r.status)}</div><div class="rule"></div><div class="grid g2">${metric('Rental estimate',money(r.cost),'Authorized demonstration spend','wallet')}${metric('Ends',esc(date(r.end)),'Window duration '+r.hours+' h','clock')}</div><div class="rule"></div><div class="row">${r.status==='Active'?btn('Extend rental','extend','','clock',`data-id="${r.id}"`)+btn('Run experiment','run','primary','terminal',`data-pid="${p.id}"`):''}${btn(r.status==='Scheduled'?'Cancel reservation':'Release compute','release','danger','power',`data-id="${r.id}"`)}${r.status==='Provisioning'?btn('Simulate failure','provisionFailure','danger','',`data-id="${r.id}"`):''}${r.mode==='Interruptible'?btn('Simulate interruption','interrupt','danger','',`data-id="${r.id}"`):''}</div>`)}${section('Execution access','Illustrative access sessions',`<div class="stack">${['JupyterLab','SSH session','Terminal'].map(n=>`<div class="list-item"><span class="metric-icon">${ico('terminal')}</span><div class="item-main"><strong>${n}</strong><p>Demonstration session</p></div>${btn('Open','session','','',`data-pid="${p.id}" data-kind="${n}"`)}</div>`).join('')}</div>`)}</div>` : `<section class="panel studio-empty-compute"><div class="onboard-copy"><span class="onboard-icon">${ico('gpu')}</span><h2>${tr('No active compute')}</h2><p>${dual('Your project and files are ready. Attach a GPU when your experiment needs one.','پروژه و فایل‌ها آماده هستند. در زمان نیاز آزمایش، GPU متصل کنید.')}</p><div class="row">${btn('Browse GPU offers','browseForProject','primary','gpu',`data-pid="${p.id}"`)}${btn('Quick attach','attach','','',`data-pid="${p.id}"`)}</div></div><div class="onboard-example"><div class="attachment-intro"><span class="project-symbol">${ico('folder')}</span><div><strong>${esc(p.name)}</strong><small>${num(p.files.length)} ${tr('files')} · ${tr('Persistent')}</small></div>${pill('Detached')}</div><div class="note">${ico('shield')} ${dual('Release compute at any time while retaining the workspace.','پردازش را در هر زمان آزاد کنید و فضای کاری را حفظ کنید.')}</div></div></section>`;
    if (r) {
      const usage = store.usage(r),
        offer = s.offers.find(o => o.id === r.offerId);
      const job = p.jobs.find(j => j.status === 'Running');
      const utilization = r.status === 'Active' ? (job ? 55 + job.progress % 38 : 4) : 0;
      const memory = r.status === 'Active' ? (job ? Math.round(offer.vram * .71) : 1) : 0;
      body += `<div style="height:16px"></div>${section('Resource monitoring','Illustrative GPU samples and simulated minute-level usage; no physical telemetry.',`<div class="grid g4">${metric('GPU utilization',utilization+'%','Illustrative sample','activity')}${metric('GPU memory',memory+' / '+offer.vram+' <small>GB</small>','Illustrative sample','gpu')}${metric('Accumulated charges',money(usage.amount),usage.minutes+' demo minutes','wallet')}${metric('Remaining budget',money(store.remaining()),'Organization available authorization','shield')}</div><div class="note" style="margin-top:14px">Connectivity: ${r.status==='Active'?'simulated connected':esc(r.status)} · The charge estimate updates with demo elapsed time.</div>`)}`;
    }
  } else if (tab === 'Experiments') {
    body = experimentWorkspace(p);
  } else {
    body = section('Authorized agents', 'Project-specific grants and activity.', s.agents.filter(a => a.pid === p.id).map(a => agentCard(a)).join('') || empty('No agents authorized', 'Create a scoped agent grant to operate this workspace.'), btn('New agent', 'newAgent', 'primary', 'agent', `data-pid="${p.id}"`));
  }
  const tabIcons = {
    'Overview': 'home',
    'Files & data': 'folder',
    'Environment': 'terminal',
    'Compute': 'gpu',
    'Experiments': 'activity',
    'Artifacts': 'download',
    'Agents': 'agent'
  };
  return `<div class="studio-title"><div class="studio-header"><div class="studio-identity"><span class="studio-symbol">${ico('folder')}</span><div><div class="studio-kicker"><a href="#projects">${tr('Projects')}</a><span>/</span>${tr('Project Studio')}</div><h1>${esc(p.name)}</h1><p>${esc(p.description||tr('Persistent workspace'))}</p></div></div><div class="row page-actions">${pill(r?.status||'Detached')}${btn('Edit project','editProject','','settings',`data-pid="${p.id}"`)}${r?btn('View compute','projectTab','primary','gpu','data-tab="Compute"'):btn('Attach compute','attach','primary','gpu',`data-pid="${p.id}"`)}</div></div></div>
    <nav class="tabs studio-tabs" aria-label="${tr('Project sections')}">${tabs.map(t=>`<button type="button" class="tab ${tab===t?'active':''}" data-action="projectTab" data-tab="${t}" ${tab===t?'aria-current="page"':''}>${ico(tabIcons[t])}<span>${esc(tr(t))}</span>${t==='Files & data'&&p.files.length?`<small>${num(p.files.length)}</small>`:''}</button>`).join('')}</nav><div class="studio-body">${body}</div>`;
}


function toLocalDateTime(timestamp) {
  if (!timestamp) return '';
  const value = new Date(timestamp),
    local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function providerCalendar(offers, showAction = true) {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  const start = day.getTime(),
    hour = 3600000,
    days = 7,
    slotsPerDay = 4;
  const labels = Array.from({
    length: days
  }, (_, i) => new Date(start + i * 24 * hour).toLocaleDateString(s.lang === 'fa' ? 'fa-IR' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }));
  const colors = {
    booked: 'Booked',
    internal: 'Internal use',
    unavailable: 'Unpublished',
    available: 'Available',
    elapsed: 'Elapsed'
  };
  return `<div class="provider-calendar"><div class="calendar-legend">${Object.entries(colors).map(([kind,label])=>`<span><i class="calendar-cell ${kind}"></i>${tr(label)}</span>`).join('')}</div><div class="calendar-scroll" tabindex="0" aria-label="${tr('Resource availability calendar')}"><table class="calendar-table"><thead><tr><th scope="col">${tr('Resource')}</th>${labels.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}${showAction?`<th scope="col">${tr('Action')}</th>`:''}</tr></thead><tbody>${offers.map(o=>`<tr><th scope="row"><strong>${esc(o.model)}</strong><small>${esc(o.provider)}</small></th>${Array.from({length:days},(_,d)=>`<td><div class="calendar-day">${Array.from({length:slotsPerDay},(_,slot)=>{const from=start+(d*24+slot*6)*hour,to=from+6*hour;const kind=to<=now()?'elapsed':store.overlaps(o.id,from,to)?'booked':o.blockStart&&from<o.blockEnd&&o.blockStart<to?'internal':o.available?'available':'unavailable';const label=`${date(from)} – ${date(to)} · ${tr(colors[kind])}`;return `<i class="calendar-cell ${kind}" role="img" aria-label="${esc(label)}" title="${esc(label)}"></i>`;}).join('')}</div></td>`).join('')}${showAction?`<td>${btn('Availability','availability','text','clock',`data-id="${o.id}"`)}</td>`:''}</tr>`).join('')}</tbody></table></div><small class="calendar-footnote">${dual('Each block represents six hours in your browser’s local time. Any overlapping reservation or internal-use window marks that block.','هر خانه شش ساعت در زمان محلی مرورگر است. رزرو یا استفاده داخلی همپوشان آن خانه را مشخص می‌کند.')}</small></div>`;
}

function availabilityModal(offer) {
  show('Resource availability', form('availability', `<div class="booking-offer"><span class="gpu-icon">${ico('gpu')}</span><div><h3>${esc(offer.model)}</h3><small>${esc(offer.provider)}</small></div>${pill(offer.available?'Available':'Unpublished')}</div>${field('Publication','published',{options:[['yes','Published'],['no','Unpublished']],value:offer.available?'yes':'no'})}<div class="form-divider between"><h3>${tr('Internal-use window')}</h3>${btn('Clear window','clearAvailabilityWindow','text','close')}</div><div class="form-two">${field('Internal use starts','start',{type:'datetime-local',value:toLocalDateTime(offer.blockStart)})}${field('Internal use ends','end',{type:'datetime-local',value:toLocalDateTime(offer.blockEnd)})}</div><div class="note">${ico('shield')} ${dual('A new internal-use window cannot overlap an existing reservation. Unpublishing prevents new bookings and retains existing rentals.','بازه استفاده داخلی جدید نمی‌تواند با رزرو موجود همپوشانی داشته باشد. لغو انتشار رزروهای جدید را مسدود و اجاره‌های موجود را حفظ می‌کند.')}</div><div class="form-divider"><h3>${tr('Current schedule')}</h3></div>${providerCalendar([offer],false)}`, 'Save', `data-id="${offer.id}"`), true);
}

function provider() {
  const owned = s.offers.filter(o => o.owner),
    rs = s.rentals.filter(r => owned.some(o => o.id === r.offerId));
  const published = owned.filter(o => o.available),
    active = rs.filter(r => r.status === 'Active');
  const receipts = s.receipts.filter(r => owned.some(o => s.rentals.find(x => x.id === r.rentalId)?.offerId === o.id));
  const earnings = receipts.reduce((sum, r) => sum + store.netReceipt(r).providerNet, 0),
    commission = receipts.reduce((sum, r) => sum + store.netReceipt(r).commission, 0);
  const onboarding = `<section class="onboard-panel provider-onboarding"><div class="onboard-copy"><span class="onboard-icon">${ico('gpu')}</span><h2>${dual('Connect your first resource','اولین منبع خود را متصل کنید')}</h2><p>${dual('Publish a simulated GPU offer with your own price, schedule and safety settings.','یک پیشنهاد GPU نمایشی با قیمت، زمان‌بندی و تنظیمات ایمنی خود منتشر کنید.')}</p>${btn('Connect hardware','connectHardware','primary','plus')}<small>${dual('Demo resources require no software installation.','منابع نمایشی نیازی به نصب نرم‌افزار ندارند.')}</small></div><div class="onboard-example"><div class="onboard-steps"><div><span>${ico('gpu')}</span><div><strong>${dual('Configure hardware','پیکربندی سخت‌افزار')}</strong><small>GPU · VRAM · CPU · RAM</small></div></div><div><span>${ico('clock')}</span><div><strong>${dual('Set availability and rates','تنظیم زمان دسترسی و قیمت')}</strong><small>${dual('Guaranteed or interruptible rental','اجاره تضمینی یا وقفه‌پذیر')}</small></div></div><div><span>${ico('grid')}</span><div><strong>${dual('Publish to marketplace','انتشار در بازار')}</strong><small>${dual('Track bookings and earnings','پیگیری رزروها و درآمد')}</small></div></div></div></div></section>`;
  const inventory = owned.length ? `<div class="grid g2 provider-grid">${owned.map(o=>`<article class="panel provider-card"><div class="between"><div class="row"><div class="gpu-icon">${ico('gpu')}</div><div><h3>${esc(o.model)}</h3><small>${esc(o.provider)} · ${o.vram} GB VRAM</small></div></div>${pill(o.available?'Available':'Unpublished')}</div><div class="provider-card-facts"><div><small>${tr('Hourly price')}</small><strong>${money(o.price)}</strong></div><div><small>${tr('Rental type')}</small><strong>${tr(o.mode)}</strong></div><div><small>${tr('Safety policy')}</small><strong>${o.safety||85}°C</strong></div></div><div class="provider-health"><span>${ico('activity')}</span><small>${dual('Hardware health is illustrative. No live temperature reading.','وضعیت سخت‌افزار نمایشی است و دمای واقعی خوانده نمی‌شود.')}</small></div><div class="provider-window"><span>${ico('clock')}</span><div><strong>${tr('Internal use')}</strong><small>${o.blockStart?`${date(o.blockStart)} – ${date(o.blockEnd)}`:dual('No restricted window','بدون بازه محدود')}</small></div></div><div class="provider-card-actions row">${btn('Availability','availability','','clock',`data-id="${o.id}"`)}${btn('Edit price','editOffer','','wallet',`data-id="${o.id}"`)}${btn('Disconnect demo','disconnect','danger text','power',`data-id="${o.id}"`)}</div></article>`).join('')}</div>` : empty('No resources yet', 'Connect a demo GPU to create an offer.');
  return heading('Provider Console', dual('Publish resources and manage availability, rentals and earnings.', 'منابع را منتشر کرده و دسترسی، اجاره و درآمد را مدیریت کنید.'), owned.length ? btn('Connect hardware', 'connectHardware', 'primary', 'plus') : '') +
    (!owned.length ? onboarding : '') + `<div class="grid g4 metric-grid">${metric('Published resources',num(published.length),tr('Demo inventory'),'gpu')}${metric('Connected hardware',num(owned.length),tr('Configured resources'),'activity')}${metric('Active rentals',num(active.length),tr('Current rental windows'),'clock')}${metric('Provider earnings',num(earnings)+' <small>'+tr('Toman')+'</small>',tr('Illustrative, unpaid'),'wallet')}</div>
    ${owned.length?`<div class="provider-inventory">${section('Hardware inventory',dual('Manage demo resources and their sharing policies.','منابع نمایشی و سیاست‌های اشتراک را مدیریت کنید.'),inventory,btn('Connect hardware','connectHardware','','plus'))}</div>`:''}
    ${owned.length?`<div class="dashboard-bottom">${section('Availability calendar',dual('Seven days of actual browser-local rental and internal-use windows.','هفت روز بازه رزرو و استفاده داخلی ثبت‌شده در مرورگر.'),providerCalendar(owned))}</div>`:''}
    <div class="dashboard-bottom widecols">${section('Rentals & calendar',dual('Existing guaranteed reservations are protected.','رزروهای تضمینی جاری محافظت می‌شوند.'),rs.length?rentalsTable(rs):`<div class="inline-empty"><span class="metric-icon">${ico('clock')}</span><div><h3>${tr('No rentals')}</h3><p>${dual('Published resources can be booked in Marketplace.','منابع منتشرشده در بازار قابل رزرو هستند.')}</p></div>${link('Marketplace','market','text')}</div>`)}
    ${section('Provider earnings',dual('Derived from your local demo receipts.','برگرفته از رسیدهای نمایشی محلی.'),`<div class="provider-stat"><span>${tr('Currently rented')}</span><strong>${active.length} / ${owned.length}</strong></div><div class="progress" style="margin:10px 0 13px"><i style="width:${owned.length?Math.min(100,active.length/owned.length*100):0}%"></i></div><div class="list-item"><span>${tr('Completed receipts')}</span><strong>${receipts.length}</strong></div><div class="list-item"><span>${tr('Commission (demo 10%)')}</span><strong>${money(commission)}</strong></div><div class="list-item"><span>${tr('Net earnings')}</span><strong>${money(earnings)}</strong></div><div class="note" style="margin-top:12px">${dual('Illustrative receipts. No payouts or real settlement occur.','رسیدهای نمایشی؛ بدون پرداخت یا تسویه واقعی.')}</div>`,link('Billing','billing','text'))}</div>`;
}


function approvalReview(requestId) {
  const q = s.approvals.find(q => q.id === requestId);
  if (!q || q.status !== 'Pending') throw Error('Request is no longer pending.');
  const a = s.agents.find(a => a.id === q.agentId),
    o = s.offers.find(o => o.id === q.offerId),
    project = store.getProject(q.pid);
  const newLimit = Math.max(a.limit, a.used + q.cost),
    increase = newLimit - a.limit;
  const priceChanged = !o.available || store.quote(o, q.hours) !== q.cost;
  const available = store.remaining() >= q.cost;
  const grantActive = a.status === 'Active' && a.expiry > now();
  const body = `<div class="approval-review"><div class="booking-offer"><span class="agent-symbol">${ico('agent')}</span><div><h3>${esc(a.name)}</h3><small>${esc(project.name)}</small></div>${pill(q.status)}</div><div class="approval-request-device"><span class="gpu-icon">${ico('gpu')}</span><div><small>${tr('Requested resource')}</small><strong>${esc(o.model)} · ${q.hours} h</strong><p>${esc(o.provider)} · ${tr(o.mode)}</p></div></div><div class="booking-summary"><div class="between"><span>${tr('Requested authorization')}</span><strong>${money(q.cost)}</strong></div><div class="between"><span>${tr('Previously authorized usage')}</span><strong>${money(a.used)}</strong></div><div class="between"><span>${tr('Current agent limit')}</span><strong>${money(a.limit)}</strong></div><div class="rule"></div><div class="between booking-total"><div><strong>${tr('Agent limit after approval')}</strong><small>${increase?dual('Additional authorization required','نیازمند افزایش مجوز'):dual('Within the current authorization','در محدوده مجوز فعلی')}</small></div><strong>${money(newLimit)}</strong></div><div class="between"><span>${tr('Organization budget after hold')}</span><strong>${money(Math.max(0,store.remaining()-q.cost))}</strong></div></div>${!grantActive?`<div class="note warning">${dual('The agent grant has expired or been revoked. Create a new grant before allocating compute.','مجوز عامل منقضی یا لغو شده است. پیش از تخصیص پردازش مجوز جدید ایجاد کنید.')}</div>`:priceChanged?`<div class="note warning">${dual('Offer availability or price has changed. Deny this request and ask the agent to submit a new quote.','قیمت پیشنهاد تغییر کرده است. درخواست را رد کرده و از عامل بخواهید برآورد جدید ارسال کند.')}</div>`:!available?`<div class="note warning">${dual('The workspace has insufficient available budget for this request.','بودجه در دسترس برای این درخواست کافی نیست.')}</div>`:`<div class="note">${ico('shield')} ${dual('Approving this request reserves illustrative compute and increases the agent limit only when needed.','تأیید درخواست، پردازش نمایشی را رزرو کرده و سقف عامل را فقط در صورت نیاز افزایش می‌دهد.')}</div>`}</div>`;
  show('Review agent request', form('approve', body, 'Approve request', `data-id="${q.id}"`));
  if (!grantActive || priceChanged || !available) modal.querySelector('button[type=submit]').disabled = true;
}

function agentCard(a) {
  const status = a.status === 'Revoked' ? 'Revoked' : a.expiry <= now() ? 'Expired' : 'Active';
  const project = store.getProject(a.pid),
    remaining = Math.max(0, a.limit - a.used);
  return `<article class="panel agent-card"><div class="between"><div class="row"><span class="agent-symbol">${ico('agent')}</span><div><h3>${esc(a.name)}</h3><a class="small" href="#project/${a.pid}">${esc(project.name)}</a></div></div>${pill(status)}</div>
  <div class="agent-budget"><div class="between"><small>${tr('Authorized amount')}</small><strong>${money(a.used)} / ${money(a.limit)}</strong></div><div class="progress"><i style="width:${a.limit?Math.min(100,a.used/a.limit*100):0}%"></i></div><small>${money(remaining)} ${tr('remaining')}</small></div>
  <div class="row agent-scopes" aria-label="${tr('Permission scopes')}">${a.scopes.map(x=>`<span class="pill neutral">${esc(x)}</span>`).join('')}</div><div class="agent-meta"><span>${ico('shield')}${esc(tr(a.mode))}</span><span>${ico('clock')}${tr('Expires')} ${date(a.expiry)}</span></div>
  <div class="card-footer">${status==='Active'?btn('Agent operations','agentOps','primary','terminal',`data-id="${a.id}"`)+btn('Revoke access','revoke','danger text','',`data-id="${a.id}"`):`<span class="small">${dual('Grant cannot authorize new operations.','مجوز نمی‌تواند عملیات جدید را تأیید کند.')}</span>`}</div></article>`;
}

function agents() {
  const active = s.agents.filter(a => a.status === 'Active' && a.expiry > now()),
    pending = s.approvals.filter(a => a.status === 'Pending');
  const onboarding = `<section class="onboard-panel agent-onboarding"><div class="onboard-copy"><span class="onboard-icon">${ico('agent')}</span><h2>${dual('Give an agent a limited grant','به عامل مجوز محدود بدهید')}</h2><p>${dual('Choose a workspace, select allowed operations and control how much an agent can spend.','فضای کاری، عملیات مجاز و سقف هزینه عامل را تعیین کنید.')}</p>${btn('New agent','newAgent','primary','plus')}<small>${dual('Demo grants stay within this browser.','مجوزهای نمایشی در همین مرورگر باقی می‌مانند.')}</small></div><div class="onboard-example"><div class="example-grant"><div class="between"><strong>${dual('Example authorization','مجوز نمونه')}</strong><span class="pill neutral">${tr('Illustrative')}</span></div><div class="list-item"><span>${ico('folder')} ${tr('Authorized project')}</span><strong>Atlas</strong></div><div class="list-item"><span>${ico('shield')} ${tr('Permission scopes')}</span><span class="pill">read · execute</span></div><div class="list-item"><span>${ico('wallet')} ${tr('Spending limit')}</span><strong>120,000 toman</strong></div><div class="note">${ico('check')} ${dual('Explicit approval is required when the limit is exceeded.','در صورت عبور از سقف، تأیید صریح لازم است.')}</div></div></div></section>`;
  const requests = s.approvals.length ? s.approvals.map(q => `<div class="list-item approval-item"><div class="item-main"><strong>${esc(s.agents.find(a=>a.id===q.agentId)?.name)} · ${esc(s.offers.find(o=>o.id===q.offerId)?.model)}</strong><p>${money(q.cost)} · ${esc(store.getProject(q.pid).name)} · ${q.hours} h</p></div><div class="row">${pill(q.status)}${q.status==='Pending'?btn('Approve','approve','primary','',`data-id="${q.id}"`)+btn('Deny','deny','danger','',`data-id="${q.id}"`):''}</div></div>`).join('') : `<div class="inline-empty"><span class="metric-icon">${ico('shield')}</span><div><h3>${tr('No approval requests')}</h3><p>${tr('Agent requests outside limits appear here.')}</p></div></div>`;
  return heading('Agent Hub', dual('Authorize project operations, track spending and review approvals.', 'عملیات پروژه را مجاز کنید، هزینه‌ها و تأییدها را بررسی کنید.'), s.agents.length ? btn('New agent', 'newAgent', 'primary', 'plus') : '') +
    (!s.agents.length ? onboarding : '') + `<div class="grid g3 metric-grid">${metric('Active agents',num(active.length),tr('Scoped demonstration grants'),'agent')}${metric('Pending approvals',num(pending.length),tr('User authorization required'),'shield')}${metric('Agent spend',num(s.agents.reduce((sum,a)=>sum+a.used,0))+' <small>'+tr('Toman')+'</small>',tr('Authorized demo amounts'),'wallet')}</div>
    ${s.agents.length?`<div class="dashboard-bottom">${section('Connected agents',dual('Grants are scoped to one project and selected operations.','مجوزها به یک پروژه و عملیات انتخاب‌شده محدود هستند.'),`<div class="grid g2 agent-grid">${s.agents.map(agentCard).join('')}</div>`,btn('New agent','newAgent','','plus'))}</div>`:''}
    <div class="dashboard-bottom widecols">${section('Approval requests',dual('Review requested spending before allocating resources.','پیش از تخصیص منابع هزینه درخواستی را بررسی کنید.'),requests)}${section('Agent activity',dual('A local record of authorized operations.','سابقه محلی عملیات مجاز.'),activity(6,'agent'))}</div>
    <div class="dashboard-bottom">${section('Integration setup',dual('API, CLI and MCP are supported by the separate reviewed private platform.','API، CLI و MCP توسط پلتفرم خصوصی جداگانه پشتیبانی می‌شوند.'),`<div class="integration-row"><div><span class="metric-icon">${ico('terminal')}</span><div><strong>Python SDK / API</strong><small>Private deployment</small></div></div><div><span class="metric-icon">${ico('agent')}</span><div><strong>MCP server</strong><small>Scoped private grant</small></div></div></div>`,link('Developer guides','docs','primary','book'))}</div>`;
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
  const pageTitle = route === 'home' ? dual('Power, shared.', 'قدرت، مشترک.') : route.startsWith('project/') ? (s.projects.find(p => p.id === route.slice(8))?.name || tr('Project Studio')) : tr(navName(route));
  document.title = `${pageTitle} | Tavanex`;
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
  syncNavigationAccessibility();
  keepActiveStudioTabVisible();
  if (store.storageFailed) app.querySelector('.demo-strip').append(' · Browser storage unavailable');
}

function syncNavigationAccessibility() {
  const nav = document.querySelector('.sidebar');
  if (nav) nav.inert = window.matchMedia('(max-width:760px)').matches && !menu;
}

function keepActiveStudioTabVisible() {
  const nav = document.querySelector('.studio-tabs');
  const active = nav?.querySelector('.tab.active');
  if (!active) return;
  const bounds = nav.getBoundingClientRect(),
    current = active.getBoundingClientRect();
  if (current.left < bounds.left) nav.scrollLeft += current.left - bounds.left - 5;
  else if (current.right > bounds.right) nav.scrollLeft += current.right - bounds.right + 5;
}
window.matchMedia('(max-width:760px)').addEventListener('change', () => {
  syncNavigationAccessibility();
  keepActiveStudioTabVisible();
});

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
    show('Offer unavailable', `<div class="note warning">${tr('This GPU is unavailable for new rentals.')}</div><p>${dual('Choose another listing or return to the marketplace.','پیشنهاد دیگری را انتخاب کنید یا به بازار برگردید.')}</p><div class="modal-actions">${btn('Close','close')}${link('Explore GPUs','market','primary')}</div>`);
    return;
  }
  const chosen = s.projects.find(p => p.id === (pid || marketProject)) || s.projects.find(p => !store.active(p.id)) || s.projects[0];
  const options = s.projects.map(p => [p.id, `${p.name}${store.active(p.id)?' · '+tr('Has active rental'):''}`]);
  const remaining = store.remaining();
  show('Reserve ' + o.model, form('book', `<div class="booking-offer"><span class="gpu-icon">${ico('gpu')}</span><div><h3>${esc(o.model)}</h3><small>${o.vram} GB VRAM · ${esc(o.provider)}</small></div>${pill(offerAvailability(o))}</div>
    <div class="checkout-grid"><div class="booking-form">${field('Project','pid',{options,value:chosen.id})}
    <div id="booking-project-note" class="booking-project-note" aria-live="polite"></div>
    <div class="field"><label for="f-hours">${tr('Duration (hours)')}</label><div class="duration-options" role="group" aria-label="${tr('Choose rental duration')}">${[[.25,'15 min'],[1,'1 hour'],[4,'4 hours'],[8,'8 hours']].map(([hours,label])=>`<button type="button" class="duration-choice ${hours===1?'selected':''}" data-action="durationPreset" data-hours="${hours}" aria-pressed="${hours===1}">${tr(label)}</button>`).join('')}</div><input id="f-hours" name="hours" type="number" value="1" min="0.25" max="168" step="0.25" required></div>
    ${field('Start','start',{type:'datetime-local',help:dual('Leave blank for on-demand. Choose a date and time to schedule ahead.','برای اجاره فوری خالی بگذارید. برای زمان‌بندی، تاریخ و زمان انتخاب کنید.')})}<p id="booking-window-note" class="small booking-project-note" aria-live="polite"></p></div>
    <div class="checkout-side"><div class="booking-summary"><div class="between"><span>${tr('Hourly rate')}</span><strong>${money(o.price)}/h</strong></div><div class="between"><span>${tr('Available budget')}</span><strong>${money(remaining)}</strong></div><div class="rule"></div><div class="between booking-total"><div><strong>${tr('Estimated authorization')}</strong><small>${dual('Simulated maximum for selected duration','حداکثر نمایشی برای مدت انتخابی')}</small></div><strong id="quote">${money(o.price)}</strong></div><p class="small" id="booking-budget-note" aria-live="polite"></p></div>
    <div class="booking-terms"><div class="row">${ico(o.mode==='Guaranteed'?'shield':'clock')}<strong>${tr(o.mode)} ${tr('rental')}</strong></div><p>${o.mode==='Guaranteed'?dual('Your booking window is protected from provider schedule edits.','بازه رزرو شما در برابر تغییر برنامه ارائه‌دهنده محافظت می‌شود.'):dual('The provider may interrupt access. Saved project assets remain.','ارائه‌دهنده ممکن است دسترسی را قطع کند؛ فایل‌های پروژه حفظ می‌شوند.')}</p><p>${dual('Usage is simulated and metering stops on release.','مصرف شبیه‌سازی می‌شود و هزینه‌سنجی هنگام آزادسازی متوقف می‌شود.')}</p></div></div></div>
    <label class="choice terms-choice"><input type="checkbox" required name="terms">${dual('I understand the demo rental terms.','شرایط اجاره نمایشی را می‌پذیرم.')}</label>`, 'Confirm reservation', `data-id="${o.id}"`), true);
  updateBookingEstimate();
}

function updateBookingEstimate() {
  const formEl = modal.querySelector('[data-form=book]');
  if (!formEl) return;
  const o = s.offers.find(x => x.id === formEl.dataset.id),
    h = Number(formEl.elements.hours.value),
    project = formEl.elements.pid.value;
  const quote = modal.querySelector('#quote'),
    budgetNote = modal.querySelector('#booking-budget-note'),
    projectNote = modal.querySelector('#booking-project-note'),
    windowNote = modal.querySelector('#booking-window-note');
  const start = formEl.elements.start.value ? new Date(formEl.elements.start.value).getTime() : now(),
    end = start + h * 3600000;
  const occupied = store.overlaps(o.id, start, end) || Boolean(o.blockStart && start < o.blockEnd && o.blockStart < end);
  const invalidTime = !Number.isFinite(start) || start < now() - 60000;
  windowNote.textContent = invalidTime ? dual('Choose a current or future start time.', 'زمان شروع فعلی یا آینده انتخاب کنید.') : occupied ? dual('This rental window is unavailable. Choose another start time or GPU.', 'این بازه اجاره در دسترس نیست. زمان یا GPU دیگری انتخاب کنید.') : '';
  const current = store.active(project),
    submit = formEl.querySelector('button[type=submit]');
  projectNote.textContent = current ? dual('This project already has a reservation. Release it or choose another project.', 'این پروژه رزرو دارد. آن را آزاد کنید یا پروژه دیگری را انتخاب کنید.') : '';
  formEl.querySelectorAll('[data-action=durationPreset]').forEach(b => {
    const active = Number(b.dataset.hours) === h;
    b.classList.toggle('selected', active);
    b.setAttribute('aria-pressed', String(active));
  });
  try {
    const amount = store.quote(o, h),
      remaining = store.remaining() - amount;
    quote.textContent = money(amount);
    budgetNote.textContent = remaining < 0 ? dual('This estimate exceeds your available budget.', 'این برآورد از بودجه در دسترس بیشتر است.') : dual('Available after authorization: ', 'بودجه باقی‌مانده پس از مجوز: ') + money(remaining);
    budgetNote.classList.toggle('negative', remaining < 0);
    submit.disabled = Boolean(current) || remaining < 0 || occupied || invalidTime;
  } catch {
    quote.textContent = '—';
    budgetNote.textContent = dual('Enter a duration between 15 minutes and 7 days.', 'مدت بین ۱۵ دقیقه و ۷ روز را وارد کنید.');
    submit.disabled = true;
  }
}

function newAgent(pid) {
  const scopes = [
    ['read', 'Read workspace files'],
    ['discover', 'Find GPU offers'],
    ['allocate', 'Request compute'],
    ['execute', 'Run and inspect jobs'],
    ['artifacts', 'Retrieve outputs'],
    ['release', 'Release resources']
  ];
  show('New agent', form('newAgent', `<p class="form-intro">${dual('Choose what this agent can do and define its spending authority.','عملیات مجاز و سقف هزینه عامل را تعیین کنید.')}</p>${field('Agent name','name',{required:true,placeholder:'Research assistant'})}${field('Authorized project','pid',{options:projectOptions(),value:pid||s.projects[0].id})}<fieldset class="scope-fieldset"><legend>${tr('Permission scopes')}</legend><div class="scope-grid">${scopes.map(([scope,desc])=>`<label class="scope-option"><input type="checkbox" name="scope" value="${scope}" checked><span><strong>${esc(scope)}</strong><small>${tr(desc)}</small></span></label>`).join('')}</div></fieldset><div class="form-divider"><h3>${dual('Spending & expiry','هزینه و مدت اعتبار')}</h3></div><div class="form-two">${field('Spending limit (toman)','limit',{type:'number',value:120000,min:0,required:true})}${field('Authorization (days)','days',{type:'number',value:7,min:1,max:90,required:true})}</div>${field('Authorization mode','mode',{options:['Approval','Budget autonomy'],help:dual('Approval requires review for allocations. Budget autonomy permits operations within the grant limit.','تأیید برای تخصیص نیازمند بررسی است. خودمختاری، عملیات در محدوده سقف را مجاز می‌کند.')})}<div class="note">${ico('shield')} ${dual('Demo grants contain no usable external credentials.','مجوزهای نمایشی هیچ اعتبارنامه خارجی قابل استفاده‌ای ندارند.')}</div>`, 'Create grant'));
}

function agentOps(a) {
  const operationOptions = [
    ['discover', 'Discover compatible GPU'],
    ['read', 'Inspect authorized project files'],
    ['allocate', 'Request compute allocation'],
    ['execute', 'Execute experiment'],
    ['logs', 'Inspect experiment logs'],
    ['retry', 'Retry failed experiment'],
    ['artifacts', 'Retrieve artifacts'],
    ['release', 'Release compute']
  ];
  show('Agent operations', `<div class="booking-offer"><span class="agent-symbol">${ico('agent')}</span><div><h3>${esc(a.name)}</h3><small>${esc(store.getProject(a.pid).name)}</small></div><div><small>${tr('Remaining budget')}</small><strong>${money(Math.max(0,a.limit-a.used))}</strong></div></div>${form('agentOperation',field('Operation','op',{options:operationOptions})+`<div class="agent-operation-hint note" id="agent-operation-hint"></div><div data-agent-fields="allocate">${field('GPU for allocation','offerId',{options:offerOptions()})}${field('Hours for allocation','hours',{type:'number',value:1,min:.25,max:168,step:.25})}</div><div data-agent-fields="execute">${field('Experiment name','name',{value:'Agent experiment'})}${field('Experiment scenario','scenario',{options:[['success','Complete with illustrative results'],['failure','Simulate out of memory']]})}</div>`,'Run operation',`data-id="${a.id}"`)}<div id="agent-output"></div>`);
  updateAgentOperationFields();
}

function updateAgentOperationFields() {
  const f = modal.querySelector('[data-form=agentOperation]');
  if (!f) return;
  const op = f.elements.op.value;
  const a = s.agents.find(a => a.id === f.dataset.id),
    scope = ['logs', 'retry'].includes(op) ? 'execute' : op;
  const hints = {
    discover: 'List available illustrative GPU offers.',
    read: 'Inspect files authorized for this project.',
    allocate: 'Review a GPU reservation. Budget and approval rules still apply.',
    execute: 'Submit a simulated experiment on attached compute.',
    logs: 'Inspect recent experiment logs.',
    retry: 'Retry a failed or interrupted demo experiment.',
    artifacts: 'Retrieve saved project artifacts.',
    release: 'Release compute while retaining workspace files.'
  };
  f.querySelectorAll('[data-agent-fields]').forEach(el => el.hidden = el.dataset.agentFields !== op);
  const hint = f.querySelector('#agent-operation-hint');
  hint.textContent = tr(hints[op] || '');
  if (a && !a.scopes.includes(scope)) hint.textContent = dual('This operation requires an additional scope.', 'این عملیات به دامنه دسترسی اضافی نیاز دارد.');
}


function sessionPreview(pid, kind) {
  if (store.active(pid)?.status !== 'Active') throw Error('An active rental is required.');
  const project = store.getProject(pid),
    r = store.active(pid);
  const heading = `<div class="session-header"><span class="gpu-icon">${ico('gpu')}</span><div><h3>${esc(project.name)}</h3><small>${esc(r.model)} · ${esc(project.environment)}</small></div>${pill('Illustrative')}</div>`;
  const notice = `<div class="note session-notice">${ico('shield')} ${dual('Browser-local preview. No notebook, SSH connection or command is executed on a server.','پیش‌نمایش محلی مرورگر؛ هیچ دفترچه، اتصال SSH یا فرمانی در سرور اجرا نمی‌شود.')}</div>`;
  const runButton = btn('Run experiment', 'run', 'primary', 'terminal', `data-pid="${pid}"`);
  if (kind === 'JupyterLab') {
    const code = project.files.find(f => f.type === 'Code'),
      job = project.jobs.find(j => j.status === 'Completed'),
      result = job ? experimentResult(project, job) : null;
    show('Notebook workspace preview', heading + notice + `<div class="notebook-preview"><aside class="notebook-files"><h3>${tr('Workspace files')}</h3>${project.files.slice(0,8).map(f=>`<button type="button" class="notebook-file ${f===code?'selected':''}" data-action="viewFile" data-pid="${pid}" data-name="${esc(f.name)}">${ico('file')}<span>${esc(f.name)}</span></button>`).join('')||`<small>${tr('No files yet')}</small>`}</aside><div class="notebook-main"><div class="notebook-toolbar"><div class="row"><span class="pill">${tr('Demo kernel')}</span><small>${esc(project.environment)}</small></div>${runButton}</div><div class="notebook-cell"><small>${tr('Source preview')} · ${esc(code?.name||'notebook.py')}</small><pre>${esc(code?.content.slice(0,3000)||'# Add project code before submitting a simulated job.')}</pre></div><div class="notebook-output"><strong>${tr('Illustrative output')}</strong><pre>${result?esc(JSON.stringify({illustrative:true,accuracy:result.accuracy,loss:result.loss,epochs:result.epochs},null,2)):dual('[demo] Submit an illustrative job to retrieve results.','[demo] یک کار نمایشی ثبت کنید تا نتایج را دریافت کنید.')}</pre></div></div></div><div class="modal-actions">${btn('Close','close') }${runButton}</div>`, true);
    return;
  }
  if (kind === 'SSH session') {
    show('SSH access preview', heading + notice + `<div class="ssh-preview"><h3>${tr('Connection template')}</h3><p>${dual('A reviewed private installation would provide its own short-lived access details. This is an unusable example.','نسخه خصوصی بررسی‌شده اطلاعات دسترسی کوتاه‌مدت خود را ارائه می‌کند. این فقط نمونه‌ای غیرقابل استفاده است.')}</p><label for="ssh-template">${tr('Example command')}</label><div class="ssh-command"><textarea id="ssh-template" readonly rows="2">ssh -p &lt;port&gt; &lt;user&gt;@&lt;host&gt;</textarea>${btn('Copy template','copySSH','','file')}</div><div class="grid g2"><div class="panel"><small>${tr('Access duration')}</small><h3>${r.hours} h</h3><p>${tr('Rental window')}</p></div><div class="panel"><small>${tr('Authentication')}</small><h3>${tr('Scoped access')}</h3><p>${dual('Placeholder only','فقط نمونه')}</p></div></div></div><div class="modal-actions">${btn('Close','close')}${runButton}</div>`, true);
    return;
  }
  show('Terminal preview', heading + notice + `<div class="terminal-preview"><div class="terminal-toolbar"><div class="row">${ico('terminal')}<strong>tavanex@demo:/workspace</strong></div><span>${tr('Local simulation')}</span></div><pre id="terminal-output" role="log" aria-live="polite">Tavanex workspace preview\nType help to list supported demonstration commands.\n</pre><form data-form="terminalCommand" data-pid="${pid}" class="terminal-input-row"><label for="terminal-command" class="terminal-prompt">$</label><input id="terminal-command" name="command" type="text" autocomplete="off" spellcheck="false" placeholder="help" aria-label="${tr('Demo command')}" required maxlength="250"><button class="btn primary" type="submit">${tr('Submit')}</button></form></div><div class="terminal-commands"><small>${tr('Try')}</small>${['help','pwd','ls','status'].map(command=>btn(command,'terminalPreset','text','',`data-command="${command}"`)).join('')}</div><div class="modal-actions">${btn('Close','close')}${runButton}</div>`, true);
}

function terminalCommand(pid, raw) {
  const command = raw.trim();
  if (!command) return;
  const project = store.getProject(pid),
    r = store.active(pid),
    output = document.querySelector('#terminal-output');
  if (!output) return;
  let result;
  if (command === 'clear') {
    output.textContent = '';
    return;
  }
  if (command === 'help') result = 'Supported demo commands: help, pwd, ls, status, cat <filename>, clear.\nUse Run experiment to demonstrate an execution workflow.';
  else if (command === 'pwd') result = '/workspace';
  else if (command === 'ls') result = project.files.map(f => f.name).join('  ') || '(empty workspace)';
  else if (command === 'status') result = `[demo] ${r?.status||'Detached'} · ${r?.model||'No resource'} · ${project.name}`;
  else if (command.startsWith('cat ')) {
    const file = project.files.find(f => f.name === command.slice(4).trim());
    result = file ? file.content.slice(0, 3000) : 'Demo file not found.';
  } else result = 'This command is not supported in the browser-local preview. No code was executed. Type help.';
  output.textContent += `\n$ ${command}\n${result}\n`;
  output.scrollTop = output.scrollHeight;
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
    if (menu) document.querySelector('.sidebar-close')?.focus();
    else document.querySelector('.menu-toggle')?.focus();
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
    window.scrollTo(0, 0);
    document.querySelector('.studio-tabs .active')?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest'
    });
  },
  openStudio: d => {
    tab = d.tab || 'Overview';
    navigate('project/' + d.pid);
  },
  browseForProject: d => {
    marketProject = d.pid;
    modal.close();
    navigate('market');
  },
  clearMarketProject: () => {
    marketProject = null;
    render();
  },
  toggleMarketFilters: () => {
    filtersExpanded = !filtersExpanded;
    render();
    document.querySelector('[data-action=toggleMarketFilters]')?.focus();
  },
  durationPreset: d => {
    const input = modal.querySelector('#f-hours');
    if (input) {
      input.value = d.hours;
      updateBookingEstimate();
    }
  },
  clearFilters: () => {
    filters = {
      search: '',
      vram: 0,
      mode: 'All',
      sort: 'recommended',
      workload: '',
      budget: 0,
      availableOnly: false
    };
    render();
  },
  clearCompare: () => {
    compare.clear();
    render();
  },
  compare: () => {
    const os = s.offers.filter(o => compare.has(o.id));
    show('Compare GPU offers', `<div class="tablewrap"><table><thead><tr><th>Specification</th>${os.map(o=>`<th>${esc(o.model)}</th>`).join('')}</tr></thead><tbody>${[['Provider','provider'],['GPU memory','vram'],['CPU','cpu'],['RAM','ram'],['Storage','storage'],['Price / hour','price'],['Rental terms','mode'],['Reliability (demo)','reliability']].map(([l,k])=>`<tr><th>${l}</th>${os.map(o=>`<td>${esc(k==='price'?money(o[k]):k==='reliability'&&o[k]!=null?o[k]+'%':k==='cpu'?o[k]+' vCPU':['vram','ram','storage'].includes(k)?o[k]+' GB':o[k]??'New')}</td>`).join('')}</tr>`).join('')}<tr><th>Reserve</th>${os.map(o=>`<td>${(o.available?btn('Book GPU','book','primary','',`data-id="${o.id}"`):pill('Unavailable'))}</td>`).join('')}</tr></tbody></table></div>`, true);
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
    show(o.model, `<div class="between"><div class="row"><span class="gpu-icon">${ico('gpu')}</span><div><h3>${esc(o.provider)}</h3><p>${esc(o.region)} · ${tr(o.mode)}</p></div></div>${pill(offerAvailability(o))}</div><div class="rule"></div><div class="grid g2">${[['GPU memory',o.vram+' GB'],['GPUs',o.gpus],['CPU',o.cpu+' vCPU'],['RAM',o.ram+' GB'],['Storage',o.storage+' GB'],['Hourly rate',money(o.price)]].map(([k,v])=>`<div><small>${k}</small><h3>${esc(v)}</h3></div>`).join('')}</div><div class="rule"></div><p>Illustrative offer. Supports prepared CUDA/PyTorch environments. Reliability ${o.reliability?o.reliability+'% (fictional example)':'not yet measured'}. Rental availability is checked at confirmation.</p><div class="modal-actions">${(o.available?btn('Book GPU','book','primary','',`data-id="${o.id}"`):pill('Unavailable'))}</div>`);
  },
  book: d => booking(s.offers.find(o => o.id === d.id), d.pid || marketProject),
  attach: d => show('Attach compute', form('attach', `<div class="attachment-intro"><span class="project-symbol">${ico('folder')}</span><div><h3>${esc(store.getProject(d.pid).name)}</h3><small>${dual('Your files and results stay in this workspace.','فایل‌ها و نتایج در این فضای کاری می‌مانند.')}</small></div></div>${field('GPU offer','offerId',{options:offerOptions()})}<div class="note">${dual('Select an available GPU for quick booking, or compare specifications and price in the marketplace.','برای رزرو سریع GPU انتخاب کنید یا مشخصات و قیمت‌ها را در بازار مقایسه کنید.')}</div><div class="row" style="margin-top:12px">${btn('Browse GPU offers','browseForProject','','gpu',`data-pid="${d.pid}"`)}</div>`, 'Review rental', `data-pid="${d.pid}"`)),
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
  selectExperiment: d => {
    selectedExperiment = d.id;
    render();
    document.querySelector('.experiment-monitor')?.scrollIntoView({
      block: 'start',
      behavior: 'auto'
    });
  },
  compareRuns: d => compareExperimentResults(d.pid),
  retry: d => {
    const j = store.getProject(d.pid).jobs.find(j => j.id === d.id);
    selectedExperiment = store.run(d.pid, j.name + ' · retry').id;
    tab = 'Experiments';
    finish('Retry submitted');
  },
  resume: d => {
    selectedExperiment = store.run(d.pid, 'Resume ' + d.name).id;
    tab = 'Experiments';
    finish('Checkpoint recovery demo submitted');
  },
  logs: d => {
    const j = store.getProject(d.pid).jobs.find(j => j.id === d.id);
    show('Experiment logs', `<div class="between"><h3>${esc(j.name)}</h3>${pill(j.status)}</div><pre class="terminal">${esc(experimentLog(j))}</pre><p class="small">Illustrative logs; no measured GPU utilization.</p><div class="modal-actions">${btn('Refresh logs','logs','','activity',`data-pid="${d.pid}" data-id="${d.id}"`)}</div>`);
  },
  cancelJob: d => confirm('Cancel job', 'The demo job stops. Files and compute reservation remain.', 'cancelJob', `data-pid="${d.pid}" data-id="${d.id}"`),
  session: d => sessionPreview(d.pid, d.kind),
  terminalPreset: d => {
    const f = modal.querySelector('[data-form=terminalCommand]');
    if (f) {
      terminalCommand(f.dataset.pid, d.command);
      f.elements.command.focus();
    }
  },
  copySSH: async () => {
    const command = modal.querySelector('#ssh-template');
    if (!command) return;
    command.select();
    try {
      await navigator.clipboard.writeText(command.value);
      notify('Example command copied');
    } catch {
      if (document.execCommand('copy')) notify('Example command copied');
      else notify('Select the template text to copy.');
    }
  },
  connectHardware: () => show('Connect hardware', form('connectHardware', `<p class="form-intro">${dual('Create a sample resource and set the terms for its availability.','یک منبع نمونه بسازید و شرایط دسترسی آن را تعیین کنید.')}</p><div class="form-divider"><h3>${dual('Hardware identity','هویت سخت‌افزار')}</h3></div>${field('Provider name','provider',{required:true,value:'Demo research lab'})}${field('GPU model','model',{required:true,value:'RTX 4080'})}<div class="form-divider"><h3>${dual('Capacity & safety','ظرفیت و ایمنی')}</h3></div><div class="form-two">${field('VRAM (GB)','vram',{type:'number',value:16,min:1,required:true})}${field('GPU count','gpus',{type:'number',value:1,min:1,required:true})}${field('CPU cores','cpu',{type:'number',value:12,min:1,required:true})}${field('RAM (GB)','ram',{type:'number',value:64,min:1,required:true})}${field('Storage (GB)','storage',{type:'number',value:250,min:1,required:true})}${field('Max GPU temperature °C','safety',{type:'number',value:80,min:40,max:90,required:true})}</div><div class="form-divider"><h3>${dual('Rental terms','شرایط اجاره')}</h3></div><div class="form-two">${field('Hourly price (toman)','price',{type:'number',value:32000,min:1,required:true})}${field('Rental terms','mode',{options:['Guaranteed','Interruptible']})}</div><div class="note">${dual('Published demo resources are added to your local marketplace immediately.','منابع نمایشی منتشرشده فوراً به بازار محلی شما اضافه می‌شوند.')}</div><label class="choice terms-choice"><input type="checkbox" name="authorized" required> ${dual('I am authorized to provide this illustrative resource.','من مجاز به ارائه این منبع نمایشی هستم.')}</label>`, 'Publish demo resource')),
  availability: d => availabilityModal(s.offers.find(o => o.id === d.id)),
  clearAvailabilityWindow: () => {
    const f = modal.querySelector('[data-form=availability]');
    if (f) {
      f.elements.start.value = '';
      f.elements.end.value = '';
    }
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
  approve: d => approvalReview(d.id),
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
  terminalCommand: (f, d) => {
    terminalCommand(d.pid, f.command);
    const input = modal.querySelector('#terminal-command');
    if (input) {
      input.value = '';
      input.focus();
    }
  },
  reset: () => {
    store.reset();
    compare.clear();
    filters = {
      search: '',
      vram: 0,
      mode: 'All',
      sort: 'recommended',
      workload: '',
      budget: 0,
      availableOnly: false
    };
    s = store.state;
    tab = 'Overview';
    marketProject = null;
    filtersExpanded = false;
    selectedExperiment = null;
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
    selectedExperiment = store.run(d.pid, f.name, f.scenario === 'failure').id;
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
      output = jobs.length ? jobs.map(j => `<h3>${esc(j.name)} · ${esc(j.status)}</h3><pre>${esc(experimentLog(j))}</pre>`).join('') : empty('No experiments', 'No logs are available yet.');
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
  if (e.target.closest('[data-form=book]') && ['hours', 'pid', 'start'].includes(e.target.name)) updateBookingEstimate();
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-available-only]')) {
    filters.availableOnly = e.target.checked;
    render();
    return;
  }
  if (e.target.closest('[data-form=book]')) updateBookingEstimate();
  if (e.target.closest('[data-form=agentOperation]') && e.target.name === 'op') updateAgentOperationFields();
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
document.querySelector('.skip')?.addEventListener('click', e => {
  e.preventDefault();
  document.querySelector('#main')?.focus();
});
document.addEventListener('click', e => {
  const navLink = e.target.closest('.sidebar a[href]');
  if (menu && navLink?.getAttribute('href') === location.hash) {
    menu = false;
    render();
    document.querySelector('#main')?.focus();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu && !modal.open) {
    menu = false;
    render();
    document.querySelector('.menu-toggle')?.focus();
  }
});
window.addEventListener('hashchange', () => {
  modal.close();
  menu = false;
  if (!location.hash.startsWith('#project/')) tab = 'Overview';
  if (!location.hash.startsWith('#market')) marketProject = null;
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
