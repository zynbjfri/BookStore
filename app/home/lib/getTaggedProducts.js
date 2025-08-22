export async function getTaggedProducts(tag, filters = {}, sortOrder = "asc") {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products/byTag?q=${encodeURIComponent(tag)}`, {
      cache: "no-cache",
    });
  
    if (!res.ok) throw new Error("خطا در دریافت محصولات");
  
    let data = await res.json();
  
    if (!Array.isArray(data)) throw new Error("فرمت داده‌ها نامعتبر است");
  
    // فیلترها
    if (filters.minPrice) data = data.filter(p => p.price >= Number(filters.minPrice));
    if (filters.maxPrice) data = data.filter(p => p.price <= Number(filters.maxPrice));
    if (filters.category) data = data.filter(p => p.category === filters.category);
    if (filters.author) data = data.filter(p => p.author.includes(filters.author));
  
    // مرتب‌سازی
    switch (sortOrder) {
      case "priceAsc":
        data.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        data.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        break;
    }
  
    return data;
  }
  