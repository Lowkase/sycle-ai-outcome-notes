# AI Notes — Prototype Spec

Portfolio piece. Showcases the existing AI Notes feature set, redesigned in the
prototype's design system, with targeted improvements to Recording History.
All AI is simulated and scripted (no network, no keys).

## Navigation
- New **Scheduler** module (module dropdown + sidebar), read-only Day/Week view
  by provider. Clicking an appointment opens its **Appointment Outcome**.
- Each Appointment Outcome is its own entity per visit, with its own notes.
- A **Reset demo** control restores pristine data.

## Appointment Outcome
- Patient header (name, phone, last purchase) and Status select.
- Appointment details (clinic, provider, date/time, type, length, referral
  fields) — mostly static, working selects.
- **Save / Complete**: sets the appointment to Completed; the Scheduler reflects it.
- Note sections: **History**, **Appointment Results**, **Recommendations**.

### Per-note toolbar
- B / I / lists / copy, **Quick notes** (`[shortcut]` expansion + menu),
  **Summarize** with format picker, **Dictate**.
- Formats: **Narrative, SOAP, Bulleted, BIRP**.
- **Dictate**: raw words stream into the note's original text while speaking;
  summarizing is a separate, deliberate click. Dictate is disabled while a full
  appointment recording holds the microphone.
- **Summarize** works on any text — typed, dictated, or a raw recording.
- **Original ⇄ AI toggle**: each note keeps its source text, so the user can flip
  between Original and the AI version (also after save — originals are retained,
  like raw recordings). Discard AI reverts to the original. Re-summarizing in
  another format always works from the original; editing the original flags the
  AI version as "Original edited".
- "AI-generated" badge on notes AI has written.

### Full appointment recording
- **Record Appointment** → setup popover: mic picker + level meter, and a choice
  of **Summarized** or **Raw transcript**.
- While recording: timer (n / 30:00), level meter, Stop, Cancel.
- A **persistent recording pill** (timer + Stop) follows the user across the app.
- On stop: Transcribing… → content is routed into History / Results /
  Recommendations. If a note already has text, the output is **appended below a
  divider** ("— From recording 10:42 AM"). A toast confirms.
- The raw transcript is always kept.

### Recording History (improved)
- Scope defaults to the current visit; a filter widens it to **all of this
  patient's visits**.
- Each recording shows timestamp, clinician, duration, and mode (summarized/raw).
- **Search** with in-place hit highlighting and next/prev.
- Easy copy: copy the whole transcript, copy a selection, and **insert a selection
  into a chosen note**.
- Speaker labels (Audiologist / Patient) visually distinct; [sound events] muted.

## Demo data
- 3 fully scripted visits: **Hearing Evaluation**, **Hearing Aid Fitting**,
  **Follow-up / Adjustment**. Each has a transcript, routed raw sections, and
  summaries in all 4 formats.
- Other appointments open blank; recording on them reuses a script.
- Simulated delays are kept short so the demo moves fast.

## Implementation map
- `data-notes.js` — providers, formats, quick notes, scripts, schedule, seed recordings
- `screens/scheduler.js` — Day/Week calendar, hero callout, Reset demo
- `screens/outcome.js` — Outcome page, note editor, simulated summarizer
- `screens/recorder.js` — full recording flow, routing into notes, top-bar pill
- `screens/recording-history.js` — search, scope, section filter, copy / insert
