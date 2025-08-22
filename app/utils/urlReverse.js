
// بررسی اینکه متن حاوی حروف فارسی است یا خیر
export function isPersian(text) {
  return /[\u0600-\u06FF]/.test(text);
}

// معکوس کردن بخش‌های URL فقط اگر فارسی باشد
export function reverseUrlSegmentsIfPersian(url) {
  const trimmed = url.replace(/^\/|\/$/g, ''); // حذف / اضافی ابتدا و انتها
  const segments = trimmed.split('/');          // تقسیم به بخش‌ها

  if (segments.some(isPersian)) {
    return '/' + segments.reverse().join('/');
  }

  return '/' + trimmed;
}
