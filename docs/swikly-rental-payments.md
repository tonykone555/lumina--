# YNOT rental payments foundation
Preview: /rentals/payments. No live checkout, transfer or deposit collection is enabled.
## Integration gates
- Verify GET /v1/me using server-side credentials and exact official authentication header; do not log response identities or credentials.
- Confirm sandbox base URL and token, request payload, callback verification, deposit modes, refund and release semantics.
- Persist bookings with immutable server-priced minor-unit amounts, ISO currency, owner/customer IDs, provider request/payment/deposit IDs and separate payment/deposit/earnings states.
- Use transactional double-entry ledger, verified callbacks plus reconciliation, idempotency keys, access controls and audit logs. Never treat a registered deposit as cash or guaranteed recovery.
- Earnings are pending until inspection and refund/dispute checks; actual custody and settlement are determined by provider agreements. Never issue third-party transfers until legal and provider approval.
- Test partial refund, failed reclaim, chargeback, duplicate callbacks, return acceptance and payout reconciliation before enabling live checkout.
- Existing Stripe shopping flow remains untouched. Standard Swikly API only for initial testing; marketplace permission, supported countries and actual insurance coverage remain unconfirmed.
