// app/api/order/verify/route.js
import { verifyPayment } from "@/lib/zarinpal";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const Authority = searchParams.get("Authority");
  const Status = searchParams.get("Status");

  const amount = 50000; // اینو باید از دیتابیس بگیری

  if (Status !== "OK") {
    return new Response("پرداخت لغو شد", { status: 400 });
  }

  const result = await verifyPayment(Authority, amount);

  if (result.status === "success") {
    // اینجا سفارش رو ثبت نهایی کن
    return new Response(`پرداخت موفق. کد رهگیری: ${result.ref_id}`);
  } else {
    return new Response("پرداخت ناموفق", { status: 400 });
  }
}
