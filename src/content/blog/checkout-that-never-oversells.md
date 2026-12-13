---
title: 'A checkout that never oversells the last T-shirt'
description: 'How ThreadCart reserves stock with conditional updates, avoids deadlocks, snapshots prices and rolls back cleanly when a payment fails.'
pubDate: 2026-12-13
tags: [postgres, node, fastify, ecommerce, concurrency]
project: threadcart
---

ThreadCart is a small T-shirt store: products with colour and size variants, a cart, checkout,
and an admin view for orders. The interesting part is the checkout, because it's where money and
stock meet.

## Reserve stock with one conditional update

Instead of reading the stock, checking it in JavaScript and writing it back (a race), each line
of the order runs a single statement:

```sql
UPDATE variants v SET stock = v.stock - $2
  FROM products p
 WHERE v.id = $1 AND p.id = v.product_id AND p.active AND v.stock >= $2
```

If it updates a row, the shirts are ours. If it updates nothing, they're sold out (or the product
was hidden) and the whole transaction rolls back. A `CHECK (stock >= 0)` constraint is the safety
net underneath.

## Lock in a fixed order

Two shoppers buying the same two shirts in opposite order can deadlock: each holds one row and
waits for the other. The fix is boring and effective: sort the order lines by variant id before
updating, so every checkout locks rows in the same order.

## Orders remember what you paid

Order items store the title, colour, size and unit price *at the time of purchase*. Changing a
price tomorrow doesn't rewrite yesterday's invoices.

## Payments as an interface

Checkout calls a `PaymentProvider` interface. The built-in test provider approves everything;
Stripe or Razorpay would plug in at the same spot. The tests inject a provider that declines on
demand: the customer gets a `402`, and the stock reservation and the order disappear together,
because they're in the same transaction.

Like StayNest, checkout accepts an `Idempotency-Key`, so a retried request returns the same order
instead of charging twice.

## An order lifecycle that restocks

Orders move through a small state machine (paid → shipped → delivered, or cancelled). Cancelling
puts the stock back; illegal moves such as shipping a cancelled order are rejected.

## Testing the race

One integration test sends 10 shoppers after the last 3 shirts at once. Exactly 3 orders succeed,
the other 7 get a `409` saying the items are no longer available, and exactly 3 shirts are sold,
never more.
