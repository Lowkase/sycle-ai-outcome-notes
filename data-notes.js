// AI Notes — Scheduler, Appointment Outcome and scripted AI content.
// Loaded after data.js and before state.js so the schedule, outcomes and
// recordings live inside INITIAL_DATA (and reset with it).

// ─── Providers & appointment types ──────────────────────────────────────────────
const NOTE_PROVIDERS = [
  { id: "lj", name: "Dr. Lynette James", short: "L. James", color: "primary" },
  { id: "rk", name: "Dr. Rachel Kim",    short: "R. Kim",   color: "sky" },
  { id: "np", name: "Dr. Nick Price",    short: "N. Price", color: "amber" }
];

const APPT_TYPES = {
  "Hearing Evaluation":  { length: 60, script: "eval" },
  "Hearing Aid Fitting": { length: 60, script: "fit" },
  "Follow-Up":           { length: 30, script: "fu" },
  "Hearing Aid Check":   { length: 30, script: "fu" },
  "Consultation":        { length: 45, script: "eval" },
  "Tinnitus Consult":    { length: 45, script: "eval" }
};

const NOTE_SECTIONS = [
  { key: "history", label: "History" },
  { key: "results", label: "Appointment Results" },
  { key: "recs",    label: "Recommendations" }
];

const NOTE_FORMATS = [
  { key: "narrative", label: "Narrative", hint: "Clinical prose" },
  { key: "soap",      label: "SOAP",      hint: "Subjective · Objective · Assessment · Plan" },
  { key: "bulleted",  label: "Bulleted",  hint: "Scannable key points" },
  { key: "birp",      label: "BIRP",      hint: "Behavior · Intervention · Response · Plan" }
];

const QUICK_NOTES = [
  { key: "otos",  label: "Otoscopy normal",      text: "Otoscopy: ear canals clear, tympanic membranes intact bilaterally." },
  { key: "tymp",  label: "Tympanometry Type A",  text: "Tympanometry: Type A bilaterally." },
  { key: "hhie",  label: "HHIE-S administered",  text: "HHIE-S administered; score: __/40." },
  { key: "clean", label: "Device clean & check", text: "Cleaned and checked devices; replaced wax guards and domes." },
  { key: "hp",    label: "Hearing protection",   text: "Counseled on hearing protection and safe listening habits." },
  { key: "fu3m",  label: "Follow-up 3 months",   text: "Follow-up in 3 months, sooner if concerns arise." }
];

// ─── Scripted appointment recordings ────────────────────────────────────────────
// Lines: [speaker, text, section]. Speaker A = audiologist, P = patient,
// ~ = ambient sound event. {name} is replaced with the patient's honorific + surname.
const NOTE_SCRIPTS = {
  eval: {
    label: "Hearing Evaluation",
    lines: [
      ["A", "Hi {name}, welcome. How are you doing today?", "history"],
      ["P", "Doing well, thanks. A little nervous, honestly.", "history"],
      ["A", "That's completely normal. I'll walk you through everything step by step. Can I start with a few questions about your hearing?", "history"],
      ["P", "Sure.", "history"],
      ["A", "Have you noticed difficulty hearing in certain situations, like noisy places or on the phone?", "history"],
      ["P", "Mostly restaurants, or when there's a lot of background noise. The phone is getting harder too.", "history"],
      ["A", "How about ringing in your ears — tinnitus?", "history"],
      ["P", "Sometimes, especially at night when it's quiet.", "history"],
      ["A", "Any ear infections or surgeries in the past?", "history"],
      ["P", "No, nothing like that.", "history"],
      ["A", "Any medical conditions or medications that could affect your hearing?", "history"],
      ["P", "I take blood pressure medication, but nothing else.", "history"],
      ["A", "Thanks. Next I'll look in your ears with the otoscope. You might feel a little cool air.", "results"],
      ["~", "Otoscope in use — light clicking and tapping", "results"],
      ["A", "Your ear canals and eardrums look healthy. Nothing unusual.", "results"],
      ["P", "That's a relief.", "results"],
      ["A", "Now the hearing test. Press this button whenever you hear a tone, even a faint one.", "results"],
      ["~", "Series of tones alternating between ears; patient pressing button", "results"],
      ["A", "Good. Now a quick speech test — I'll say a word and you repeat it back.", "results"],
      ["~", "Audiologist reads words: \"cat… balloon… telephone…\" Patient repeats each", "results"],
      ["A", "Very good. I can see a slight dip in your high frequencies in both ears. That's very common, and it explains why background noise is hard.", "results"],
      ["P", "Is that serious?", "results"],
      ["A", "It's mild at this point.", "results"],
      ["A", "Do you have any questions about the results?", "recs"],
      ["P", "Would you recommend hearing aids now, or should I wait?", "recs"],
      ["A", "With mild loss like yours you can manage for now. Let's recheck in six months, and if things get harder we'll talk about options.", "recs"],
      ["A", "In the meantime, try to limit long exposure to loud noise — earplugs for concerts or yard work.", "recs"],
      ["P", "Got it. Can I get a copy of the results?", "recs"],
      ["A", "Of course, I'll print one for you before you leave.", "recs"]
    ],
    summaries: {
      history: {
        narrative: "Patient reports difficulty hearing in noisy environments, especially restaurants, with increasing difficulty on the phone. Reports occasional tinnitus, mostly at night. Denies history of ear infections or ear surgery. Takes blood pressure medication; no other conditions affecting hearing.",
        bullets: ["Difficulty hearing in noisy environments, especially restaurants; phone use becoming harder", "Occasional tinnitus, mostly at night", "No history of ear infections or surgeries", "Medications: blood pressure medication; no other conditions affecting hearing"],
        soap: { S: "Reports difficulty in background noise (restaurants) and on the phone. Occasional tinnitus at night.", O: "No history of otologic infection or surgery. Current medication: antihypertensive.", A: "History consistent with gradual-onset difficulty in complex listening environments.", P: "Proceed with otoscopy, pure-tone and speech testing." },
        birp: { B: "Patient presented slightly anxious but cooperative; reports difficulty in noisy settings and on the phone, with occasional tinnitus at night.", I: "Clinician explained the evaluation process and gathered case history.", R: "Patient engaged, answered all questions, and appeared more at ease.", P: "Complete otoscopy and audiometric testing." }
      },
      results: {
        narrative: "Otoscopy revealed clear ear canals and healthy tympanic membranes bilaterally. Pure-tone audiometry showed a mild high-frequency hearing loss in both ears. Speech recognition was good; the patient repeated all presented words accurately. Findings are consistent with mild, likely age-related, bilateral high-frequency hearing loss, which explains the reported difficulty in noisy environments.",
        bullets: ["Otoscopic exam: ear canals and eardrums healthy; no abnormalities", "Pure-tone test: mild high-frequency hearing loss in both ears", "Speech recognition: repeated words accurately", "Overall: mild, likely age-related loss; explains difficulty in noise"],
        soap: { S: "Patient asked whether the findings are serious.", O: "Otoscopy WNL bilaterally. Pure-tone: mild high-frequency SNHL bilaterally. Speech recognition good.", A: "Mild bilateral high-frequency hearing loss, likely age-related; consistent with reported difficulty in noise.", P: "Review results and recommendations with patient." },
        birp: { B: "Patient completed otoscopy, pure-tone and speech testing with reliable responses.", I: "Clinician performed testing and explained the high-frequency dip and its link to difficulty in noise.", R: "Patient expressed relief at normal otoscopy and asked about severity.", P: "Discuss management options." }
      },
      recs: {
        narrative: "Hearing aids are not required at this time given the mild degree of loss; options will be revisited if difficulty increases. Recommend a follow-up hearing check in six months to monitor for changes, and avoiding prolonged exposure to loud noise with hearing protection for concerts and yard work. Patient was given a copy of the results.",
        bullets: ["Follow-up hearing check in six months to monitor changes", "Avoid prolonged loud noise; use earplugs for concerts and yard work", "Hearing aids not required now; reconsider if difficulty increases", "Patient given copy of results for reference"],
        soap: { S: "Patient asked whether hearing aids are recommended now.", O: "Mild bilateral high-frequency hearing loss.", A: "Amplification not indicated at this time.", P: "Recheck in 6 months. Hearing protection counseling provided. Copy of results given to patient." },
        birp: { B: "Patient asked about hearing aid candidacy and requested a copy of results.", I: "Clinician recommended monitoring, counseled on noise protection, and provided results.", R: "Patient understood and agreed with the plan.", P: "Schedule 6-month recheck; revisit amplification if difficulty increases." }
      }
    }
  },

  fit: {
    label: "Hearing Aid Fitting",
    lines: [
      ["A", "Good morning {name}. Today's the big day — your new hearing aids are in.", "history"],
      ["P", "I'm excited. Since the test I've noticed even more how much I miss in work meetings.", "history"],
      ["A", "That's exactly what we'll work on. Any changes to your ears or health since last time?", "history"],
      ["P", "No, nothing new. My left ear still feels like the weaker one.", "history"],
      ["A", "That matches your results — moderate loss on the left, mild-to-moderate on the right.", "history"],
      ["A", "I'm going to place the devices and a thin probe tube to measure what the hearing aid actually delivers in your ear canal.", "results"],
      ["~", "Real ear measurement tones playing", "results"],
      ["A", "Right side is right on target. The left is a bit low in the high pitches, so I'll bring that up.", "results"],
      ["~", "Clicks as gain is adjusted on the left device", "results"],
      ["A", "How does my voice sound now?", "results"],
      ["P", "Clearer. A little tinny, maybe, but I can hear you really well.", "results"],
      ["A", "That tinny quality is normal at first. Your brain will adjust over four to six weeks.", "results"],
      ["A", "Let's try some background noise.", "results"],
      ["~", "Café noise playing through speaker", "results"],
      ["P", "It's better than before, but still busy.", "results"],
      ["A", "Let's practice putting them in and taking them out.", "recs"],
      ["~", "Patient inserts and removes each device", "recs"],
      ["A", "Perfect. These are rechargeable — set them in the charger every night and wipe them with the cloth.", "recs"],
      ["P", "Easy enough.", "recs"],
      ["A", "Wear them all day if you can, starting in quieter places. We'll see you in three weeks to fine-tune.", "recs"],
      ["P", "Sounds good. Thank you!", "recs"]
    ],
    summaries: {
      history: {
        narrative: "Patient presented for initial hearing aid fitting following a recent evaluation. Reports increased awareness of difficulty following conversation in work meetings. No changes in otologic or general health since last visit. Perceives the left ear as weaker, consistent with the prior audiogram (right mild-to-moderate, left moderate SNHL).",
        bullets: ["Here for initial hearing aid fitting", "Increasing difficulty following conversation in work meetings", "No changes in ear or general health since last visit", "Left ear perceived as weaker — consistent with audiogram"],
        soap: { S: "Reports difficulty in work meetings; left ear feels weaker. No health changes.", O: "Prior audiogram: right mild-to-moderate SNHL, left moderate SNHL.", A: "Appropriate candidate for bilateral amplification.", P: "Proceed with fitting and verification." },
        birp: { B: "Patient arrived motivated for fitting; reports difficulty in meetings.", I: "Clinician reviewed history and prior results.", R: "Patient expressed enthusiasm and readiness.", P: "Fit and verify bilateral devices." }
      },
      results: {
        narrative: "Bilateral devices fitted and verified with real ear measurements. The right ear met prescriptive targets. The left ear was under target in the high frequencies; high-frequency gain was increased and re-verified. Patient reported improved clarity with a slightly tinny quality, expected during acclimatization. In simulated background noise, the patient reported improvement over unaided listening but continued difficulty.",
        bullets: ["Real ear measurements completed bilaterally", "Right: at prescriptive target", "Left: high-frequency gain increased to meet target", "Speech clearer; slight tinny quality (expected)", "Improved but still challenging in background noise"],
        soap: { S: "Speech sounds clearer, slightly tinny. Background noise still busy.", O: "REM completed bilaterally. Right at target; left high-frequency gain increased to target.", A: "Successful initial bilateral fitting; output consistent with targets.", P: "Acclimatization counseling; follow-up in 3 weeks." },
        birp: { B: "Patient responded to verification and live-speech checks.", I: "Clinician performed REM and adjusted left high-frequency gain.", R: "Patient reported clearer speech, a mild tinny quality, and improvement in noise.", P: "Monitor during acclimatization." }
      },
      recs: {
        narrative: "Patient demonstrated correct insertion and removal of both devices. Reviewed nightly charging and daily cleaning. Advised full-day wear, beginning in quieter environments, with acclimatization expected over four to six weeks. Follow-up appointment in three weeks for fine-tuning.",
        bullets: ["Insertion and removal demonstrated independently", "Charge nightly; wipe devices daily with cloth", "Wear all day, starting in quieter settings", "Acclimatization expected over 4–6 weeks", "Follow-up in 3 weeks for fine-tuning"],
        soap: { S: "Patient comfortable with handling.", O: "Independent insertion and removal demonstrated.", A: "Adequate device handling skills.", P: "Charge nightly, clean daily, full-day wear; return in 3 weeks." },
        birp: { B: "Patient practiced device handling.", I: "Clinician taught insertion, removal, charging and cleaning.", R: "Patient performed all tasks independently.", P: "3-week fine-tuning visit." }
      }
    }
  },

  fu: {
    label: "Follow-Up",
    lines: [
      ["A", "Hi {name}, how have the first few weeks gone?", "history"],
      ["P", "Pretty good overall. I'm wearing them about ten hours a day.", "history"],
      ["A", "That's great. Anything bothering you?", "history"],
      ["P", "My own voice sounds boomy, like I'm talking in a barrel. And wind outside is really loud.", "history"],
      ["A", "What about restaurants?", "history"],
      ["P", "Better than before, but the clatter of dishes is sharp.", "history"],
      ["A", "Any soreness or discomfort?", "history"],
      ["P", "The right one rubs a little by the end of the day.", "history"],
      ["A", "Let me check your ears first.", "results"],
      ["~", "Otoscope in use", "results"],
      ["A", "A little redness in the right canal, no wax buildup. I'll swap to a smaller dome.", "results"],
      ["A", "The data logging shows you're averaging nine point eight hours a day. Excellent.", "results"],
      ["A", "For the boomy voice, I'll open the vent and reduce the low frequencies.", "results"],
      ["~", "Adjustment clicks", "results"],
      ["A", "Say a few words for me.", "results"],
      ["P", "Testing, one two three. Oh — that's much more natural.", "results"],
      ["A", "I'm also turning on wind noise reduction and softening those sharp sounds.", "results"],
      ["~", "Dishes clattering played through speaker", "results"],
      ["P", "That's a lot more comfortable.", "results"],
      ["A", "I've added a restaurant program — press the button once to switch.", "recs"],
      ["P", "Okay, one press.", "recs"],
      ["A", "Keep wearing them like you are. If the right ear stays sore, call us and we'll take a look.", "recs"],
      ["A", "Let's see you in three months, unless something comes up.", "recs"],
      ["P", "Perfect, thanks.", "recs"]
    ],
    summaries: {
      history: {
        narrative: "Patient seen for first follow-up after bilateral hearing aid fitting. Reports approximately ten hours of daily use. Concerns include occlusion (own voice sounds boomy), excessive wind noise outdoors, and sharp transient sounds such as dish clatter in restaurants. Reports mild discomfort in the right ear by the end of the day.",
        bullets: ["~10 hours/day wear time", "Own voice sounds boomy (occlusion)", "Wind noise loud outdoors", "Sharp transient sounds in restaurants", "Right ear rubs by end of day"],
        soap: { S: "Boomy own voice, loud wind noise, sharp dish clatter; right ear discomfort late in day. ~10 h/day use.", O: "Reported use consistent with full-time wear.", A: "Occlusion and transient-noise complaints typical of early acclimatization; possible fit issue on right.", P: "Verify fit; adjust venting, low-frequency gain and noise features." },
        birp: { B: "Patient reports good adherence with specific sound-quality concerns.", I: "Clinician reviewed experience since fitting.", R: "Patient described concerns clearly.", P: "Adjust fitting." }
      },
      results: {
        narrative: "Otoscopy showed mild redness in the right ear canal without cerumen; dome changed to a smaller size. Data logging confirmed an average of 9.8 hours of use per day. Vent opened and low-frequency gain reduced to address occlusion; patient reported a more natural own voice. Wind noise reduction enabled and transient noise softened; patient reported improved comfort with simulated dish noise.",
        bullets: ["Right canal mildly red, no cerumen — dome downsized", "Data logging: 9.8 hrs/day average", "Vent opened, low-frequency gain reduced — own voice natural", "Wind noise reduction enabled", "Transient noise softened — dish clatter comfortable"],
        soap: { S: "Own voice \"much more natural\" after adjustment.", O: "Right canal mild erythema, no cerumen. Datalog 9.8 h/day. Vent opened; LF gain reduced; wind and transient noise reduction enabled.", A: "Occlusion and noise complaints resolved in clinic. Right dome size contributing to irritation.", P: "Smaller right dome fitted; monitor comfort." },
        birp: { B: "Patient responded to live speech and simulated noise checks.", I: "Clinician adjusted venting, gain and noise features; changed right dome.", R: "Patient reported a natural own voice and better comfort in noise.", P: "Add restaurant program; monitor right ear." }
      },
      recs: {
        narrative: "Added a restaurant program accessible with a single button press; patient demonstrated switching. Continue current full-time wear. Patient to call if right-ear soreness persists. Next follow-up in three months.",
        bullets: ["Restaurant program added (single press)", "Continue full-time wear", "Call if right ear soreness persists", "Follow-up in 3 months"],
        soap: { S: "Patient pleased with adjustments.", O: "Program switching demonstrated.", A: "Well-adjusted user with good adherence.", P: "Continue use; call if soreness persists; return in 3 months." },
        birp: { B: "Patient practiced switching programs.", I: "Clinician added restaurant program and reviewed next steps.", R: "Patient switched programs independently.", P: "3-month follow-up." }
      }
    }
  }
};

// ─── Scripted single-note dictation (clinician shorthand) ───────────────────────
const NOTE_DICTATIONS = {
  history: {
    text: "pt in for annual, c/o more trouble in restaurants/groups x6mo. denies otalgia, drainage, dizziness. intermittent tinnitus L > R, worse at night. no new meds.",
    summaries: {
      narrative: "Patient presented for an annual hearing evaluation reporting six months of increasing difficulty in restaurants and group settings. Denies ear pain, drainage, or dizziness. Reports intermittent tinnitus, left greater than right, worse at night. No new medications.",
      bullets: ["Annual evaluation", "Increasing difficulty in restaurants and groups × 6 months", "Denies otalgia, drainage, dizziness", "Intermittent tinnitus, L > R, worse at night", "No new medications"],
      soap: { S: "Six months of increasing difficulty in restaurants and groups; intermittent tinnitus L > R, worse at night.", O: "Denies otalgia, otorrhea, vertigo. No new medications.", A: "Progressive difficulty in complex listening environments.", P: "Complete audiometric evaluation." },
      birp: { B: "Patient reports increased difficulty in groups and nighttime tinnitus.", I: "Clinician obtained case history.", R: "Patient provided a complete history.", P: "Proceed with testing." }
    }
  },
  results: {
    text: "otos clear bilat, TMs intact, tymps type A both. aud = mild sloping to mod-sev SNHL bilat >2k, stable vs last yr but L 4k down 10dB. WRS 92% R 88% L.",
    summaries: {
      narrative: "Otoscopy clear bilaterally with intact tympanic membranes; tympanometry Type A in both ears. Audiometry shows mild sloping to moderately-severe sensorineural hearing loss above 2 kHz bilaterally, stable compared with last year except a 10 dB decrease at 4 kHz in the left ear. Word recognition 92% right, 88% left.",
      bullets: ["Otoscopy clear; TMs intact bilaterally", "Tympanometry: Type A, both ears", "Mild sloping to mod-severe SNHL >2 kHz bilaterally", "Stable vs last year; left 4 kHz down 10 dB", "WRS: 92% R, 88% L"],
      soap: { S: "Patient reports increasing difficulty in groups.", O: "Otoscopy clear, TMs intact. Tymps Type A AU. Mild sloping to mod-severe SNHL >2 kHz AU; L 4 kHz ↓10 dB vs last year. WRS 92% R / 88% L.", A: "Bilateral high-frequency SNHL, largely stable; isolated left 4 kHz shift warrants monitoring.", P: "Discuss amplification; recheck left 4 kHz." },
      birp: { B: "Patient completed full test battery with reliable responses.", I: "Clinician performed otoscopy, tympanometry, audiometry and word recognition.", R: "Results largely stable with a left 4 kHz shift.", P: "Review recommendations." }
    }
  },
  recs: {
    text: "discussed amplification, pt wants trial. order bilat RIC rechargeable, fitting in 2 wks. recheck L 4k next visit. hearing protection counseling.",
    summaries: {
      narrative: "Amplification options were discussed and the patient elected a trial. Ordered bilateral rechargeable receiver-in-canal hearing aids, with fitting in two weeks. Recheck left 4 kHz threshold at next visit. Hearing protection counseling provided.",
      bullets: ["Patient elected hearing aid trial", "Ordered bilateral RIC rechargeable devices", "Fitting in 2 weeks", "Recheck left 4 kHz at next visit", "Hearing protection counseling provided"],
      soap: { S: "Patient wants to try hearing aids.", O: "Bilateral high-frequency SNHL.", A: "Candidate for bilateral amplification.", P: "Order bilateral RIC rechargeable; fit in 2 weeks; recheck L 4 kHz; hearing protection counseling." },
      birp: { B: "Patient expressed interest in amplification.", I: "Clinician discussed options and counseled on hearing protection.", R: "Patient elected a trial.", P: "Order devices; fitting in 2 weeks." }
    }
  }
};

// ─── Schedule builder (week of May 4–8, 2026) ───────────────────────────────────
const NOTES_DEMO_NOW = "2026-05-07T10:05:00";

function buildNotesSchedule() {
  const visits = [];
  const add = (v) => visits.push(Object.assign({ status: "Confirmed", honorific: null }, v, { length: APPT_TYPES[v.type].length }));

  // Hero visits — today, Thursday May 7
  add({ id: "v-eval", patientId: "p8", honorific: "Ms.", date: "2026-05-07", time: "10:00", providerId: "lj", type: "Hearing Evaluation", status: "Arrived", scripted: "eval", resource: "Testing Booth" });
  add({ id: "v-fit",  patientId: "p2", honorific: "Ms.", date: "2026-05-07", time: "11:00", providerId: "rk", type: "Hearing Aid Fitting", status: "Confirmed", scripted: "fit", resource: "Fitting Room 1" });
  add({ id: "v-fu",   patientId: "p7", honorific: "Mr.", date: "2026-05-07", time: "14:00", providerId: "np", type: "Follow-Up", status: "Confirmed", scripted: "fu", resource: "Fitting Room 2" });
  add({ id: "v-done", patientId: "p19", honorific: "Mr.", date: "2026-05-07", time: "08:30", providerId: "lj", type: "Follow-Up", status: "Completed", scripted: "fu", resource: "Fitting Room 1" });

  // Filler — deterministic so the calendar looks the same every load
  const fillerPatients = ["p1","p3","p4","p5","p6","p9","p10","p11","p12","p13","p14","p15","p16","p17","p18","p20","p21","p22","p23","p24","p25","p26","p27","p28","p29"];
  const types = ["Hearing Evaluation", "Follow-Up", "Hearing Aid Check", "Consultation", "Hearing Aid Fitting", "Tinnitus Consult", "Follow-Up"];
  const slots = ["08:00","08:30","09:00","09:30","10:00","10:30","11:00","11:30","13:00","13:30","14:00","14:30","15:00","15:30","16:00"];
  const days = ["2026-05-04","2026-05-05","2026-05-06","2026-05-07","2026-05-08"];
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let n = 0;

  days.forEach(date => {
    NOTE_PROVIDERS.forEach(prov => {
      let busyUntil = 0;
      slots.forEach(time => {
        const [h, m] = time.split(":").map(Number);
        const start = h * 60 + m;
        if (start < busyUntil) return;
        const taken = visits.some(v => v.date === date && v.providerId === prov.id && overlaps(v, start));
        if (taken) { busyUntil = start + 30; return; }
        if (rnd() < 0.42) return;
        const type = types[Math.floor(rnd() * types.length)];
        const len = APPT_TYPES[type].length;
        const end = start + len;
        if (end > 17 * 60 || visits.some(v => v.date === date && v.providerId === prov.id && overlapsRange(v, start, end))) return;
        const past = date < "2026-05-07" || (date === "2026-05-07" && end <= 10 * 60);
        let status;
        if (past) status = rnd() < 0.05 ? "No-Show" : "Completed";
        else status = rnd() < 0.7 ? "Confirmed" : "Not Confirmed";
        visits.push({
          id: "v" + (++n), patientId: fillerPatients[(n * 7) % fillerPatients.length], honorific: null,
          date, time, providerId: prov.id, type, length: len, status, scripted: null,
          resource: type.includes("Evaluation") ? "Testing Booth" : "Fitting Room 1"
        });
        busyUntil = end;
      });
    });
  });
  return visits;

  function toMin(v) { const [h, m] = v.time.split(":").map(Number); return h * 60 + m; }
  function overlaps(v, start) { return start >= toMin(v) && start < toMin(v) + APPT_TYPES[v.type].length; }
  function overlapsRange(v, s, e) { const vs = toMin(v), ve = vs + APPT_TYPES[v.type].length; return s < ve && e > vs; }
}

// ─── Text helpers for scripted content ──────────────────────────────────────────
const NOTE_SPEAKER_LABEL = { A: "Audiologist", P: "Patient" };

function noteLineToText(line) {
  const [spk, text] = line;
  if (spk === "~") return `[${text}]`;
  return `${spk}: ${text}`;
}

function scriptLinesFor(scriptKey, nameLabel) {
  return NOTE_SCRIPTS[scriptKey].lines.map(([s, t, sec]) => [s, t.replace(/\{name\}/g, nameLabel), sec]);
}

function rawSectionText(lines, section) {
  return lines.filter(l => l[2] === section).map(noteLineToText).join("\n");
}

function formatSummary(summary, format) {
  switch (format) {
    case "bulleted": return summary.bullets.map(b => "• " + b).join("\n");
    case "soap": return `Subjective: ${summary.soap.S}\n\nObjective: ${summary.soap.O}\n\nAssessment: ${summary.soap.A}\n\nPlan: ${summary.soap.P}`;
    case "birp": return `Behavior: ${summary.birp.B}\n\nIntervention: ${summary.birp.I}\n\nResponse: ${summary.birp.R}\n\nPlan: ${summary.birp.P}`;
    default: return summary.narrative;
  }
}

function makeRecording({ id, visitId, patientId, nameLabel, scriptKey, startedAt, clinician, durationSec, mode, visitType }) {
  const lines = scriptLinesFor(scriptKey, nameLabel);
  const step = durationSec / lines.length;
  return {
    id, visitId, patientId, startedAt, clinician, durationSec, mode,
    visitType: visitType || NOTE_SCRIPTS[scriptKey].label, scriptKey,
    lines: lines.map((l, i) => ({ spk: l[0], text: l[1], section: l[2], t: Math.round(i * step) }))
  };
}

// ─── Seed state ─────────────────────────────────────────────────────────────────
(function seedNotesData() {
  INITIAL_DATA.noteProviders = NOTE_PROVIDERS;
  INITIAL_DATA.schedule = buildNotesSchedule();
  INITIAL_DATA.outcomes = {};
  INITIAL_DATA.recordings = [
    // Beth Nguyen — evaluation in March (before today's fitting)
    makeRecording({ id: "rec-beth-eval", visitId: null, patientId: "p2", nameLabel: "Ms. Nguyen", scriptKey: "eval", startedAt: "2026-03-12T10:02:00", clinician: "Dr. Rachel Kim", durationSec: 2460, mode: "summarized" }),
    // George Liu — evaluation and fitting before today's follow-up
    makeRecording({ id: "rec-george-eval", visitId: null, patientId: "p7", nameLabel: "Mr. Liu", scriptKey: "eval", startedAt: "2026-03-26T13:31:00", clinician: "Dr. Nick Price", durationSec: 2580, mode: "raw" }),
    makeRecording({ id: "rec-george-fit", visitId: null, patientId: "p7", nameLabel: "Mr. Liu", scriptKey: "fit", startedAt: "2026-04-16T13:34:00", clinician: "Dr. Nick Price", durationSec: 2890, mode: "summarized" }),
    // Thomas Daly — today's completed follow-up
    makeRecording({ id: "rec-thomas-fu", visitId: "v-done", patientId: "p19", nameLabel: "Mr. Daly", scriptKey: "fu", startedAt: "2026-05-07T08:31:00", clinician: "Dr. Lynette James", durationSec: 1520, mode: "summarized" })
  ];

  // Thomas Daly's completed outcome — shows the end state of a recorded visit
  const tLines = scriptLinesFor("fu", "Mr. Daly");
  const notes = {};
  NOTE_SECTIONS.forEach(({ key }) => {
    notes[key] = {
      original: rawSectionText(tLines, key),
      ai: formatSummary(NOTE_SCRIPTS.fu.summaries[key], "soap"),
      format: "soap", view: "ai", aiSource: "recording", saved: true
    };
  });
  INITIAL_DATA.outcomes["v-done"] = { notes, saved: true, savedAt: "2026-05-07T09:04:00" };
})();
