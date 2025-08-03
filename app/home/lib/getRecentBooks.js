export async function getRecentBooks() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/products`,
      {
        cache: "force-cache",
      }
    );
  
    if (!res.ok) {
      throw new Error("خطا در دریافت کتاب‌ها");
    }
  
    const data = await res.json();
  
    if (!Array.isArray(data)) {
      throw new Error("فرمت داده‌ها نامعتبر است");
    }
  
    // مرتب‌سازی محصولات بر اساس تاریخ ایجاد (جدیدترین در بالا) و گرفتن ۱۰ مورد
    return data
  }
  