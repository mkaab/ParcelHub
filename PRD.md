ParcelHub PRD: version 1.1
Kaab · 23 December 2026 · Draft
Summary
ParcelHub helps overseas Pakistanis get things from home. Tell us what you need: something to buy, something waiting at a relative’s house, or both. We collect it, check it, pack it and ship it. A product link is welcome but never required. Launch markets are the UK, US, Canada, Ireland and Australia.
Headline: What are you missing from home?
Problem
• Some Pakistani sellers, including small boutiques and local shops, do not ship abroad or are hard to pay from abroad.
• Buying from several shops means several shipping charges.
• Sending things usually depends on a relative buying, packing and posting them.
• Existing Lahore WhatsApp cargo agents and forwarders lack transparent landed pricing, photo verification, and a simple story-first experience.
These are assumptions to test with 10 to 15 overseas Pakistanis before building.
Users
• Shopper abroad: wants clothes, shoes, jewellery or home items for themselves.
• Gifter: sends something to family in another country, especially around Eid and weddings.
• Operator: quotes, buys, inspects and ships. At launch this is one person or a very small team.
Tell us your story
The home page opens with a conversation, not a link box. The customer writes or records a voice note in English, Urdu or Roman Urdu, for example: “Ammi has my winter shawls in Johar Town, and I also want two kurtas for my daughter for Eid.”
Three prompts help them start:
• Pick it up: “Someone at home has something for me.”
• Buy it for me: “I saw something, or I know what I want.” Links and screenshots are optional.
• A bit of both: one story, one parcel.
We then ask only for what is missing: who it is for, where to collect, who to call, when it is needed and any note to include. A person reads each story, replies with a summary and quote, and the customer confirms or corrects it.
Pickup rules
• Launch with pickups in Lahore only.
• The relative gets a WhatsApp message to agree a time slot. One free reschedule; repeated no-shows incur a re-pickup fee.
• Contents are opened, listed and photographed with the customer’s approval before shipping.
• The customer declares what is inside. Restricted items, such as medicines, liquids and some homemade food, are returned to the sender (at sender/customer cost) or removed.
Version 1 scope
In
• Story request by text or voice note, with optional links, screenshots and photos
• Pickup from family or friends in Lahore
• Buying from Pakistani online and fixed-price retail stores
• Quote prepared by a person
• Single upfront card payment
• Hub check, vacuum-packing (where suitable) and photo approval
• Consolidation, international shipping and tracking
• Gift option: different recipient, note, no prices in the parcel
• WhatsApp support
Out for now
• Automatic pricing
• Mobile app
• Marketplace or own catalogue
• Custom tailoring, stitched-to-measure orders, and in-person bazaar haggling
• Food, liquids, batteries, medicines and other restricted goods
• Destinations beyond the three launch markets
Customer journey
1.  Tell us your story and choose the destination.
2.  We reply within 12 hours with a summary and quote.
3.  Confirm and pay. The quote stays valid for 48 hours.
4.  We buy the items, collect them, or both.
5.  Items reach the Lahore hub and are checked. The customer approves photos.
6.  We pack everything into one parcel and ship it.
7.  The customer tracks it to the door with their tracking ID.
Requirements
Area	Requirement
Request	Accept text, voice, photos and optional URLs. Capture pickup address and contact. Flag restricted items before quoting.
Quote	Show item price, domestic delivery, service fee, shipping (including volumetric weight estimate) and estimated duties/taxes in GBP, USD, CAD, EUR or AUD.
Weight	Estimate actual and volumetric weight (L×W×H / 5000 cm) at quote time with a small buffer; vacuum-pack soft goods at the hub. Absorb minor variance; state the threshold where a larger difference triggers a top-up link or refund.
Payment	Single upfront card checkout. Automatically refund the item + its service fee if out of stock (offer substitute or partial refund on multi-item orders).
Approval	Send hub photos. If there is no reply in 48 hours, ship.
Tracking	No logins. A hard-to-guess tracking ID shows status only (quoted, paid, bought or collected, at hub, approved, shipped, delivered), with no names, addresses or photos.
Admin	One queue for quotes, purchases, hub checks and shipments, with margin per order.
Pages and design
• Home: “Tell us your story” box with voice note button, three prompts, how it works, price estimator
• Conversation and quote: follow-up questions, summary, checkout
• Track: enter a tracking ID to see status. No accounts or passwords. Photo approval opens from a private link sent on WhatsApp and email.
• Gifting
• Help: fees, duties, pickups, returns, restricted items
Design is mobile-first.
Role	Colour
Primary (headers, hero)	Teal #0F4C5C
Secondary (sections)	Peach #FFD8C2
Accent (buttons, key actions)	Coral #FF5A36
Pricing
Proposed starting point, to be tested: a service fee of 15% of item value with a minimum of USD 12, plus air courier shipping (capped at 10 kg per parcel for V1; over 10 kg quoted custom) with a 15–20% handling margin. Home pickups pay a flat USD 10 pickup fee (standalone or added to a shopping order). Duties and card/FX processing (~3–4% on total checkout value, since Stripe charges on pass-through item and shipping amounts too) must be accounted for in the quote so small orders do not run negative. Confirm consolidator vs. express courier rates (e.g. DHL, Leopards, PostEx, Pakistan Post) before fixing any price.
Customs and destination rules
• US: The USD 800 de minimis exemption was suspended in Aug 2025; every parcel requires customs entry, HTS codes, duties and carrier brokerage. Ship DDP (Delivered Duty Paid) to avoid border holds, and warn customers when fixed brokerage makes single low-value items uneconomical.
• UK: Duty-free up to GBP 135 (scheduled for abolition by Oct 2028), with VAT rules applying; personal gifts under GBP 39 are duty- and VAT-free.
• Canada: CAD 20 de minimis for parcels from Pakistan (apparel carries ~16–18% duty + GST/HST); personal gifts under CAD 60 are exempt.
Operations and risks
Risk	Response
US duties and brokerage on low-value parcels	Quote DDP upfront with HTS estimates; encourage bundling multiple items into one parcel.
UK VAT / buying-agent classification	Operate and invoice strictly as a buying agent (disbursement): itemise third-party receipts at cost and name the customer as buyer/importer of record so UK VAT applies only to the service fee, not pass-through goods.
Stripe account freeze (proxy buying / forwarding)	Get explicit Stripe pre-approval for the UK Ltd before scaling; keep clear terms, receipts and tracking proof; identify a backup processor.
Volumetric weight surprises	Vacuum-pack apparel at the hub and build a weight buffer into upfront quotes.
Wrong size or damaged item	Check at the hub. Publish a clear returns rule: seller policy applies, service fee kept unless the error is ours.
Counterfeit or prohibited goods	Refuse at quote stage and inspect at the hub.
Fraudulent card payments	Use 3DS/card verification and manually review large first orders.
Export and courier compliance	Confirm with a customs agent what a business needs to export personal parcels from Lahore.
Proposed technology
• Next.js website with a Postgres database
• Stripe for payments through a dedicated UK Ltd (pre-approved for personal shopping/forwarding); use manual payment links or Wise during the Weeks 3–4 pilot if Stripe approval is still pending
• Courier account with a Lahore consolidator/booking agent (e.g. SkyNet or bulk DHL/FedEx/TCS agent) for competitive per-kg rates
• WhatsApp Business and email notifications
Success measures for the first 90 days
These are proposed targets.
Measure	Target
Paid orders	100
Quote to payment	25%
Quote turnaround	under 12 hours
Payment to delivery	under 14 days
Repeat customers	20%
Contribution margin	positive on every order
Launch plan
1.  Weeks 1 to 2: interview users, get courier rates, confirm export rules.
2.  Weeks 3 to 4: run 10 orders by hand through WhatsApp, including at least 3 pickups.
3.  Weeks 5 to 8: build the website and admin queue.
4.  Week 9 onward: launch, starting with one market if demand points that way.
Open questions
• Which Lahore consolidator or courier gives the best DDP rate to the US, UK and Canada?
• What exact weight-delta threshold triggers a top-up vs. absorption on upfront quotes?
• How will GBP/USD Stripe payouts be converted to PKR to fund Lahore purchases and riders?
• Who runs the Lahore hub?
