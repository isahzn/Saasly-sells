# SaaslySells — Product Brief

## 1. Product Overview

**SaaslySells** is an AI-powered, real-time cold-calling copilot designed to help freelancers, beginners, salespeople, small-business owners, and agencies make sales calls with more confidence.

It listens to a live sales conversation and provides short, relevant suggestions on the user's laptop—helping them respond to objections, avoid awkward silence, ask better questions, and keep the conversation moving.

**Core promise:** Make cold calls less intimidating and give the caller useful words to say in the moment.

## 2. Problem

Cold calling is difficult, especially for inexperienced callers. Common pain points include:

- Fear of rejection and nervousness.
- Freezing when a prospect asks an unexpected question.
- Not knowing how to respond to objections.
- Losing track of the conversation or forgetting what to ask.
- Difficulty learning sales skills while actively making calls.

Existing scripts can be rigid and hard to use in a dynamic conversation. SaaslySells aims to offer context-aware support instead of forcing callers to follow a script.

## 3. Target Users

### Primary
- Freelancers trying to find clients.
- Beginners learning outbound sales.
- Solo service providers and small-business owners.

### Secondary
- Small sales teams.
- Agencies doing prospecting and outreach.
- Experienced salespeople who want an on-call assistant.

## 4. Main User Experience

1. The user prepares a prospect/lead and their goal for the call.
2. The user connects their phone audio to their laptop (USB-C, Bluetooth, or another supported audio route).
3. SaaslySells captures the call audio, with the user's appropriate consent and compliance with applicable recording/transcription laws.
4. Speech recognition converts the conversation into text.
5. The AI uses the conversation context and the user's offer/lead information to suggest concise, relevant responses.
6. Suggestions appear live on the laptop so the user can quickly adapt and speak naturally.
7. The user can review the call and improve their approach afterward, if review features are included.

The copilot should support the caller—not take over the call or make the caller sound robotic.

## 5. MVP Features

### Live Call Copilot
- Live transcription of the conversation.
- Context-aware suggested replies.
- Objection-handling suggestions.
- Suggested follow-up questions.
- Help recovering from silence or an unexpected question.
- Short, easy-to-scan suggestions designed for use during a call.
- A low-latency experience.

### Lead / Call Context
Allow the user to provide information that helps the AI respond accurately:
- Prospect name and company.
- Prospect role or industry.
- Lead notes and relevant context.
- The user's business, service, or product.
- Ideal customer profile (ICP).
- Call objective.
- Relevant offer, pricing, and boundaries.
- Common objections and preferred approach.

### Call Setup
- Start, pause, and end a call session.
- Choose or configure the audio input.
- Display connection/audio status clearly.
- Make setup simple enough for a beginner.

### Post-Call (Potential MVP / Later Scope)
- Call summary.
- Key prospect needs and objections.
- Suggested follow-up.
- Notes and outcomes.
- A searchable call history.

## 6. Platform Strategy

- **First:** Web/desktop experience, optimized for use on a laptop during calls.
- **Later:** Mobile app, if validated demand and technical constraints justify it.

The central workflow is phone-to-laptop audio: the user speaks and listens through their phone while SaaslySells processes the conversation and displays assistance on their laptop. USB-C and Bluetooth are potential connection methods; actual compatibility needs testing across devices.

## 7. AI & Technical Direction

Potential architecture and tools:

- **Speech-to-text (ASR):** MAI Transcribe 2 in production; Parakeet TDT locally during development via OpenWhispr. Keep the ASR boundary provider-agnostic.
- **AI response generation:** Models accessed through OpenRouter, including Claude or other suitable models. Freebuff may be used for experimentation or development, subject to availability and reliability.
- **Application:** Web-first frontend.
- **Data:** SQLite for an early local-first prototype; consider a hosted database such as Supabase if/when multi-user accounts, syncing, and production needs justify it.
- **Audio:** Phone audio routed to the laptop through a supported wired or wireless connection.
- **Core optimization:** Minimize end-to-end latency, keep suggestions brief, and preserve enough conversation context to avoid irrelevant advice.

Technology choices are provisional and should be validated with an MVP rather than treated as fixed.

## 8. Product Principles

- **Fast:** Suggestions must arrive quickly enough to be useful during a live call.
- **Practical:** Give the caller a phrase or action they can use immediately, not a lecture.
- **Context-aware:** Suggestions should reflect the user's offer, prospect, call goal, and conversation.
- **Natural:** Help the caller speak in their own voice; avoid overly scripted or generic replies.
- **Beginner-friendly:** Setup and interface should be clear without sales-tech knowledge.
- **Trustworthy:** Do not invent details about the user's business, prices, guarantees, or prospect.
- **Privacy-conscious:** Explain what audio/transcripts are processed and stored, provide clear controls, and design around applicable consent and legal requirements.

## 9. Pricing Hypotheses

Pricing has not been validated. Ideas discussed include:

- **Subscription:** approximately **US$19/month**.
- **Credits / usage-based:** a pack of roughly **100 calls**.
- Earlier exploratory pricing ideas included **US$20 for 100 calls** or **US$100 for 1,500 calls**.

These are hypotheses, not confirmed prices. The definition of a “call,” expected duration, AI/audio costs, and willingness to pay need testing.

An early cost estimate discussed was approximately **US$0.075 per call**, but this is not a verified cost and will vary based on call length, transcription, model choice, usage, and infrastructure.

## 10. Go-to-Market Hypothesis

The initial marketing strategy is short-form video demonstrating the problem and the product in realistic cold-call situations.

Tentative launch plan:
1. Produce approximately 20 short videos before launch.
2. Publish consistently to test hooks, audiences, and messaging.
3. Collect paid pre-orders or another strong commitment to validate demand.
4. Launch once the product is useful and the demand signal is credible.
5. Continue publishing daily content after launch.

The earlier content target was roughly three videos per day for a week, followed by one video per day. The goal is to validate whether the product solves a real pain—not merely to accumulate views.

## 11. Key Risks

- **Latency:** Slow transcription or AI responses make live suggestions useless.
- **Audio setup friction:** Phone-to-laptop routing may be confusing or inconsistent.
- **Accuracy:** Misheard speech can produce irrelevant or harmful suggestions.
- **Overreliance:** Callers may read suggestions word-for-word and sound unnatural.
- **Privacy and compliance:** Audio capture/transcription requires transparent handling and compliance with applicable laws and consent rules.
- **Cost:** Long calls or frequent model use may make pricing unprofitable.
- **Demand:** People may like the concept but not pay, or may prefer scripts, role-play, or post-call coaching.
- **Scope creep:** CRM integrations, analytics, mobile apps, and team features could delay proving the core live-copilot value.

## 12. MVP Success Criteria

The MVP should prove these things:

- A user can set up a call without substantial technical help.
- Live transcription is sufficiently accurate in realistic calls.
- Suggestions are fast enough to use.
- Suggestions are genuinely relevant and actionable.
- Users feel more capable and less likely to freeze.
- Users return for multiple calls.
- Some users are willing to pay for the product.

Possible metrics:
- Setup completion rate.
- Time from speech to suggestion.
- Suggestion usefulness rating.
- Calls assisted per user per week.
- Repeat usage / retention.
- Trial-to-paid or pre-order conversion.
- Cost per assisted call and gross margin.

## 13. Out of Scope for the First MVP

Unless customer validation makes them essential, avoid initially building:

- Full CRM functionality.
- Complex team dashboards.
- Automated dialing.
- AI speaking directly to prospects.
- A large library of sales courses.
- Extensive integrations.
- A native mobile app before the web workflow is validated.

## 14. Immediate Next Steps

1. Build a basic prototype that captures and transcribes call audio.
2. Test phone-to-laptop audio routing on real devices.
3. Measure transcription and suggestion latency.
4. Test live suggestions on simulated and real-world practice calls.
5. Interview potential users and observe them using the prototype.
6. Validate willingness to pay before investing in a polished platform.
7. Define data retention, consent, and privacy controls before handling real calls.

---

## One-Sentence Positioning

**SaaslySells is a real-time AI cold-calling copilot that listens to your conversation and helps you know what to say next—so you can make calls with more confidence.**

## Status

This brief captures the current concept and prior planning. Features, technology, pricing, costs, and launch strategy are provisional until tested and validated.
