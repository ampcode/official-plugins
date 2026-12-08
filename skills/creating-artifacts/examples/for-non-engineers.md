<!--
Example: the incident from investigation.md, written for a support team.
Pattern: the first sentences say what happened to customers and what the reader needs to know,
in words the reader uses. No code, file names, servers, queues, or timeouts: only what customers
saw and what support does. The text support will paste is a quote. It is a few short paragraphs
with no headings, because it fits on one screen.
The incident, names, dates, and the ticket tag are placeholders. Copy the shape, not the subject
or the sentences.
-->

On March 3, about 1,200 stores received their order notifications up to 40 minutes late. Every notification arrived, and stores do not need to do anything. A fix ships by Friday, March 8.

One store's own website stopped answering our notifications at 2:02 pm UTC. We kept trying to reach it, and the other stores that share its line waited behind it. The line cleared at 2:41 pm, and every delayed notification went out then.

If a store asks, you can reply with this:

> On March 3, between 2:02 and 2:41 pm UTC, some of your order notifications arrived late. All of them were delivered, and you don't need to do anything. We are changing how we send notifications so one store's problem can no longer delay yours.

Until March 8, short delays of a few minutes can still happen on busy days. If a store reports a delay longer than 10 minutes, tag the ticket `notification-delay` so engineering sees it the same day.
