export type PaymentState = "pending" | "paid" | "partially_refunded" | "refunded" | "disputed" | "failed";
export type DepositState = "pending" | "registered" | "authorized" | "escrowed" | "released" | "claim_pending" | "partially_recovered" | "recovered" | "unrecoverable";
export type EarningsState = "pending" | "eligible" | "payout_pending" | "paid_out" | "suspended";
export type DepositMode = "registration" | "authorization" | "escrow" | "guarantee";
export function quote(rentalMinor: number, depositMinor: number, commissionBps: number, mode: DepositMode) {
  if (![rentalMinor, depositMinor, commissionBps].every(Number.isSafeInteger) || rentalMinor < 0 || depositMinor < 0 || commissionBps < 0 || commissionBps > 10000) throw new Error("Invalid quote");
  const commissionMinor = Number((BigInt(rentalMinor) * BigInt(commissionBps) + BigInt(5000)) / BigInt(10000));
  const customerChargeMinor = rentalMinor + (mode === "escrow" ? depositMinor : 0);
  if (!Number.isSafeInteger(customerChargeMinor)) throw new Error("Invalid total");
  return { rentalMinor, depositMinor, commissionMinor, ownerGrossMinor: rentalMinor - commissionMinor, customerChargeMinor, authorizedMinor: mode === "authorization" ? depositMinor : 0 };
}
