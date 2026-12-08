<!--
Example: an investigation written for engineers.
Pattern: the first paragraph gives the cause, the fix, and what the reader must do; the second
says why it matters now. The reasoning is paragraphs, with code names because the readers are
engineers. It is long enough that a reader jumps between the cause and the fix, so those two get
headings, and each heading states its section's point. What is not confirmed and why other fixes
lost are a sentence or two each, not sections. One embedded visual shows what prose would make
the reader assemble.
The incident, names, numbers, and the visual's URL are placeholders. Copy the shape, not the
subject or the sentences.
-->

One slow customer endpoint delays every webhook on its worker, because a stalled request holds its delivery slot for the full 30-second timeout and then retries at once. Giving each endpoint its own queue fixes this. I recommend shipping it this week and need a review of the change below.

On March 3, webhooks for about 1,200 accounts arrived up to 40 minutes late, and support has six tickets about it. Smaller stalls of a few minutes happen most days.

## One silent endpoint filled all eight slots on its worker

Each worker in `webhooks/dispatcher.ts` takes deliveries from a shared queue and sends up to eight at once. When an endpoint stops answering, each request to it waits 30 seconds, fails, and goes straight back on the queue. At 14:02 on March 3, `hooks.example-shop.com` stopped answering, and within a minute its retries held all eight slots on worker 3. Every other account on that worker waited behind them.

![Delivery slots on worker 3 during the stall](https://ampcode.com/artifacts/example-delivery-slots)

The worker logs confirm it. From 14:03 to 14:41, worker 3 sent 1,906 requests, and 1,870 of them went to that one endpoint.

## A queue per endpoint stops one customer from blocking the rest

Each endpoint gets its own queue with at most two requests in flight, and workers take from the queues in turn. A silent endpoint then fills only its own two slots while other accounts keep moving. Retries back off exponentially from 10 seconds, so a dead endpoint costs a few requests a minute instead of hundreds. The change is about 300 lines in `dispatcher.ts` and the queue schema, behind the `per-endpoint-queues` flag.

Raising the limit to 32 slots would only delay the stall, since an endpoint retrying without backoff fills 32 slots in four seconds. Cutting the timeout to 5 seconds would drop real deliveries to the 8% of accounts with slow but healthy endpoints.

We have not load-tested the scheduler beyond 5,000 endpoints; production has 3,400. We estimate each queue costs 2 KB of Redis memory, and if it costs more, the `webhook_queue_bytes` dashboard will climb in the first hour of the rollout.
