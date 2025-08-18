"use client";

import PaymentResult from "@/app/components/common/PaymentResult";

export default function WalletFailPage() {
  return <PaymentResult status="fail" redirectTo="/user/wallet" />;
}
