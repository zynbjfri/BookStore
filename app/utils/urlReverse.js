// بررسی اینکه متن حاوی حروف فارسی است یا خیر
export function isPersian(text) {
  return /[\u0600-\u06FF]/.test(text);
}

// معکوس کردن بخش‌های فارسی در URL بدون تغییر بخش‌های انگلیسی
export function reverseUrlSegmentsIfPersian(url) {
  const trimmed = url.replace(/^\/|\/$/g, ''); // حذف / اضافی ابتدا و انتها
  const segments = trimmed.split('/');         // تقسیم به بخش‌ها

  // پیدا کردن شاخص بخش‌های فارسی
  let result = [];
  let buffer = [];

  const flushBuffer = () => {
    if (buffer.length) {
      result.push(...buffer.reverse());
      buffer = [];
    }
  };

  for (const segment of segments) {
    if (isPersian(segment)) {
      buffer.push(segment); // فارسی‌ها رو ذخیره می‌کنیم
    } else {
      flushBuffer();        // قبل از انگلیسی‌ها، فارسی‌های قبلی رو معکوس کن
      result.push(segment); // انگلیسی‌ها رو همان‌طور اضافه کن
    }
  }

  flushBuffer(); // باقی‌مانده فارسی‌ها رو اضافه کن

  return '/' + result.join('/');
}


export function joinUrl(parentUrl = "", childPart = "") {
  const cleanParent = parentUrl.replace(/\/+$/, ""); // حذف / آخر
  const cleanChild = childPart.replace(/^\/+/, "");  // حذف / اول
  if (!cleanParent) return `/${cleanChild}`;
  if (!cleanChild) return cleanParent;
  return `${cleanParent}/${cleanChild}`;
}
