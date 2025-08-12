export async function getCategories() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/categories`);
    if (!res.ok) throw new Error("خطا در دریافت دسته‌ها");
    const categories = await res.json();
    return categories;
  }
  
  export async function getProducts() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`);
    if (!res.ok) throw new Error("خطا در دریافت محصولات");
    const products = await res.json();
    return products;
  }
  