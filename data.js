// Patient Comms Prototype — Mock Data
// Pristine initial state for reset
// Demo date: May 7, 2026

const INITIAL_DATA = {

  // ─── PATIENTS (14 — one per demo scenario) ────────────────────────────────────
  patients: [
    {
      id: "p1",
      firstName: "Aaron",
      lastName: "Fischer",
      phone: "(503) 555-1001",
      email: "a.fischer@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-08", time: "09:00", provider: "Dr. Lynette James", type: "Hearing Test", state: "Completed" },
      tags: ["Hearing Aid User", "Recalled"]
    },
    {
      id: "p2",
      firstName: "Beth",
      lastName: "Nguyen",
      phone: "(503) 555-1002",
      email: "b.nguyen@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-03-12", time: "10:00", provider: "Dr. Rachel Kim", type: "Hearing Aid Fitting", state: "Completed" },
      tags: ["Managed Care", "Hearing Aid User"]
    },
    {
      id: "p3",
      firstName: "Carlos",
      lastName: "Reyes",
      phone: "(503) 555-1003",
      email: "c.reyes@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-22", time: "14:00", provider: "Dr. Lynette James", type: "Follow-Up", state: "Completed" },
      tags: ["Workers Comp", "Interpreter Needed"]
    },
    {
      id: "p4",
      firstName: "Diana",
      lastName: "Park",
      phone: "(503) 555-1004",
      email: "d.park@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-02-18", time: "11:00", provider: "Dr. Rachel Kim", type: "Hearing Test", state: "Completed" },
      tags: ["Tinnitus", "Balance Issue"]
    },
    {
      id: "p5",
      firstName: "Edward",
      lastName: "Walsh",
      phone: "(503) 555-1005",
      email: "e.walsh@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-01", time: "08:30", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment", state: "Completed" },
      tags: ["Veteran", "Hearing Aid User", "Wheelchair"]
    },
    {
      id: "p6",
      firstName: "Fiona",
      lastName: "Ortega",
      phone: "(503) 555-1006",
      email: "f.ortega@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-03-05", time: "09:00", provider: "Dr. Rachel Kim", type: "Hearing Test", state: "Completed" },
      tags: ["New Patient", "Managed Care"]
    },
    {
      id: "p7",
      firstName: "George",
      lastName: "Liu",
      phone: "(503) 555-1007",
      email: "g.liu@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-10", time: "13:30", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment", state: "Completed" },
      tags: ["CI Referred", "High Value"]
    },
    {
      id: "p8",
      firstName: "Helen",
      lastName: "Wright",
      phone: "(503) 555-1008",
      email: "h.wright@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["New Patient"]
    },
    {
      id: "p9",
      firstName: "Ivan",
      lastName: "Brooks",
      phone: "(503) 555-1009",
      email: "i.brooks@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-03", time: "09:30", provider: "Dr. Lynette James", type: "Hearing Aid Fitting", state: "Completed" },
      tags: ["Managed Care", "Hearing Aid User"]
    },
    {
      id: "p10",
      firstName: "Julia",
      lastName: "Santos",
      phone: "(503) 555-1010",
      email: "j.santos@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-03-20", time: "15:00", provider: "Dr. Rachel Kim", type: "Follow-Up", state: "Completed" },
      tags: ["Insurance Pending", "Recalled"]
    },
    {
      id: "p11",
      firstName: "Kevin",
      lastName: "Marsh",
      phone: "(503) 555-1011",
      email: "k.marsh@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-15", time: "11:00", provider: "Dr. Lynette James", type: "Hearing Test", state: "Completed" },
      tags: ["Tinnitus", "Workers Comp"]
    },
    {
      id: "p12",
      firstName: "Laura",
      lastName: "Chen",
      phone: "(503) 555-1012",
      email: "l.chen@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-05-06", time: "10:00", provider: "Dr. Rachel Kim", type: "Tinnitus Consultation", state: "Completed" },
      tags: ["High Value", "CI Referred"]
    },
    {
      id: "p13",
      firstName: "Marcus",
      lastName: "Bell",
      phone: "(503) 555-1013",
      email: "m.bell@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-17", time: "09:00", provider: "Dr. Lynette James", type: "Hearing Aid Fitting", state: "Completed" },
      tags: ["Hearing Aid User", "Veteran"]
    },
    {
      id: "p14",
      firstName: "Michael",
      lastName: "Brown",
      phone: "(503) 555-1014",
      email: "m.brown@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-30", time: "10:30", provider: "Dr. Rachel Kim", type: "Follow-Up", state: "Completed" },
      tags: ["Balance Issue", "Interpreter Needed"]
    },
    {
      id: "p15",
      firstName: "Nancy",
      lastName: "Torres",
      phone: "(503) 555-1015",
      email: "n.torres@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-28", time: "10:00", provider: "Dr. Rachel Kim", type: "Hearing Test", state: "Completed" },
      tags: ["Managed Care"]
    },
    {
      id: "p16",
      firstName: "Oliver",
      lastName: "Haines",
      phone: "(503) 555-1016",
      email: "o.haines@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-05-02", time: "14:00", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment", state: "Completed" },
      tags: ["Hearing Aid User", "Recalled", "High Value"]
    },
    {
      id: "p17",
      firstName: "Rachel",
      lastName: "Pham",
      phone: "(503) 555-1017",
      email: "r.pham@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: { date: "2026-04-10", time: "09:00", provider: "Dr. Rachel Kim", type: "Hearing Test", state: "Completed" },
      tags: ["Recalled", "Hearing Aid User"]
    },
    {
      id: "p18",
      firstName: "Sandra",
      lastName: "Kwan",
      phone: "(503) 555-1018",
      email: "s.kwan@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["New Patient"]
    },
    {
      id: "p19",
      firstName: "Thomas",
      lastName: "Daly",
      phone: "(503) 555-1019",
      email: "t.daly@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Hearing Aid User"]
    },
    {
      id: "p20",
      firstName: "Ursula",
      lastName: "Mejia",
      phone: "(503) 555-1020",
      email: "u.mejia@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Tinnitus"]
    },
    {
      id: "p21",
      firstName: "Victor",
      lastName: "Stone",
      phone: "(503) 555-1021",
      email: "v.stone@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Hearing Aid User", "Recalled"]
    },
    {
      id: "p22",
      firstName: "Wendy",
      lastName: "Cole",
      phone: "(503) 555-1022",
      email: "w.cole@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["New Patient"]
    },
    {
      id: "p23",
      firstName: "Xavier",
      lastName: "Hunt",
      phone: "(503) 555-1023",
      email: "x.hunt@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Tinnitus"]
    },
    {
      id: "p24",
      firstName: "Yvonne",
      lastName: "Ray",
      phone: "(503) 555-1024",
      email: "y.ray@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Managed Care"]
    },
    {
      id: "p25",
      firstName: "Zachary",
      lastName: "Ford",
      phone: "(503) 555-1025",
      email: "z.ford@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Veteran"]
    },
    {
      id: "p26",
      firstName: "Angela",
      lastName: "Moss",
      phone: "(503) 555-1026",
      email: "a.moss@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["New Patient"]
    },
    {
      id: "p27",
      firstName: "Brian",
      lastName: "Okafor",
      phone: "(503) 555-1027",
      email: "b.okafor@email.com",
      consent: { sms: true, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Hearing Aid User"]
    },
    {
      id: "p28",
      firstName: "Claire",
      lastName: "Sutton",
      phone: "(503) 555-1028",
      email: "c.sutton@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Managed Care"]
    },
    {
      id: "p29",
      firstName: "Derek",
      lastName: "Lowe",
      phone: "(503) 555-1029",
      email: "d.lowe@email.com",
      consent: { sms: false, email: true, appointment: true, marketing: false, carrierStop: false },
      lastAppointment: null,
      tags: ["Tinnitus", "Recalled"]
    }
  ],

  // ─── APPOINTMENTS (17 — one per scenario; p6 & p7 get 2 each) ──────────────
  appointments: [
    {
      id: "a1",
      patientId: "p1",
      clinicId: "clinic1",
      date: "2026-05-12",
      time: "09:00",
      provider: "Dr. Lynette James",
      type: "Hearing Test",
      length: 30,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a2",
      patientId: "p2",
      clinicId: "clinic1",
      date: "2026-05-13",
      time: "10:00",
      provider: "Dr. Rachel Kim",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Confirmed",
      muted: false
    },
    {
      id: "a3",
      patientId: "p3",
      clinicId: "clinic1",
      date: "2026-05-12",
      time: "14:00",
      provider: "Dr. Lynette James",
      type: "Follow-Up",
      length: 30,
      state: "Cancelled",
      muted: false,
      needsReschedule: true
    },
    {
      id: "a4",
      patientId: "p4",
      clinicId: "clinic1",
      date: "2026-05-13",
      time: "11:00",
      provider: "Dr. Rachel Kim",
      type: "Hearing Test",
      length: 30,
      state: "Reschedule",
      muted: false
    },
    {
      id: "a5",
      patientId: "p5",
      clinicId: "clinic1",
      date: "2026-05-12",
      time: "08:30",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Adjustment",
      length: 45,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a6",
      patientId: "p6",
      clinicId: "clinic1",
      date: "2026-05-14",
      time: "09:00",
      provider: "Dr. Rachel Kim",
      type: "Hearing Test",
      length: 30,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a7",
      patientId: "p6",
      clinicId: "clinic1",
      date: "2026-05-14",
      time: "14:00",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a8",
      patientId: "p7",
      clinicId: "clinic1",
      date: "2026-05-15",
      time: "08:00",
      provider: "Dr. Rachel Kim",
      type: "Hearing Test",
      length: 30,
      state: "Confirmed",
      muted: false
    },
    {
      id: "a9",
      patientId: "p7",
      clinicId: "clinic1",
      date: "2026-05-15",
      time: "13:30",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Adjustment",
      length: 45,
      state: "Confirmed",
      muted: false
    },
    {
      id: "a10",
      patientId: "p8",
      clinicId: "clinic1",
      date: "2026-05-19",
      time: "10:00",
      provider: "Dr. Rachel Kim",
      type: "Consultation",
      length: 45,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a11",
      patientId: "p9",
      clinicId: "clinic1",
      date: "2026-05-13",
      time: "09:30",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Confirmed",
      muted: false
    },
    {
      id: "a12",
      patientId: "p10",
      clinicId: "clinic1",
      date: "2026-05-12",
      time: "15:00",
      provider: "Dr. Rachel Kim",
      type: "Follow-Up",
      length: 30,
      state: "Cancelled",
      muted: false
    },
    {
      id: "a13",
      patientId: "p11",
      clinicId: "clinic1",
      date: "2026-05-07",
      time: "11:00",
      provider: "Dr. Lynette James",
      type: "Hearing Test",
      length: 30,
      state: "No-Show",
      muted: false
    },
    {
      id: "a14",
      patientId: "p12",
      clinicId: "clinic1",
      date: "2026-05-06",
      time: "10:00",
      provider: "Dr. Rachel Kim",
      type: "Tinnitus Consultation",
      length: 45,
      state: "Completed",
      muted: false
    },
    {
      id: "a15",
      patientId: "p13",
      clinicId: "clinic1",
      date: "2026-05-15",
      time: "09:00",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a16",
      patientId: "p14",
      clinicId: "clinic1",
      date: "2026-05-14",
      time: "10:30",
      provider: "Dr. Rachel Kim",
      type: "Follow-Up",
      length: 30,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a17",
      patientId: "p17",
      clinicId: "clinic1",
      date: "2026-05-08",
      time: "10:00",
      provider: "Dr. Rachel Kim",
      type: "Follow-Up",
      length: 30,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a18",
      patientId: "p18",
      clinicId: "clinic1",
      date: "2026-05-10",
      time: "09:00",
      provider: "Dr. Lynette James",
      type: "Hearing Test",
      length: 30,
      state: "Reschedule",
      muted: false
    },
    {
      id: "a19",
      patientId: "p19",
      clinicId: "clinic1",
      date: "2026-05-11",
      time: "11:00",
      provider: "Dr. Rachel Kim",
      type: "Follow-Up",
      length: 30,
      state: "Reschedule",
      muted: false
    },
    {
      id: "a20",
      patientId: "p20",
      clinicId: "clinic1",
      date: "2026-05-09",
      time: "14:00",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Reschedule",
      muted: false
    },
    {
      id: "a21",
      patientId: "p21",
      clinicId: "clinic1",
      date: "2026-05-10",
      time: "10:30",
      provider: "Dr. Rachel Kim",
      type: "Hearing Aid Adjustment",
      length: 45,
      state: "Reschedule",
      muted: false
    },
    {
      id: "a22",
      patientId: "p22",
      clinicId: "clinic1",
      date: "2026-05-06",
      time: "09:00",
      provider: "Dr. Lynette James",
      type: "Hearing Test",
      length: 30,
      state: "No-Show",
      muted: false
    },
    {
      id: "a23",
      patientId: "p23",
      clinicId: "clinic1",
      date: "2026-05-05",
      time: "13:00",
      provider: "Dr. Rachel Kim",
      type: "Tinnitus Consultation",
      length: 45,
      state: "No-Show",
      muted: false
    },
    {
      id: "a24",
      patientId: "p24",
      clinicId: "clinic1",
      date: "2026-05-04",
      time: "10:00",
      provider: "Dr. Lynette James",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "No-Show",
      muted: false
    },
    {
      id: "a25",
      patientId: "p25",
      clinicId: "clinic1",
      date: "2026-05-03",
      time: "08:30",
      provider: "Dr. Rachel Kim",
      type: "Follow-Up",
      length: 30,
      state: "No-Show",
      muted: false
    },
    {
      id: "a26",
      patientId: "p26",
      clinicId: "clinic1",
      date: "2026-05-07",
      time: "10:00",
      provider: "Dr. Lynette James",
      type: "Hearing Test",
      length: 30,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a27",
      patientId: "p27",
      clinicId: "clinic1",
      date: "2026-05-07",
      time: "14:00",
      provider: "Dr. Rachel Kim",
      type: "Hearing Aid Fitting",
      length: 60,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a28",
      patientId: "p28",
      clinicId: "clinic1",
      date: "2026-05-08",
      time: "09:30",
      provider: "Dr. Lynette James",
      type: "Consultation",
      length: 45,
      state: "Not Confirmed",
      muted: false
    },
    {
      id: "a29",
      patientId: "p29",
      clinicId: "clinic1",
      date: "2026-05-08",
      time: "11:30",
      provider: "Dr. Rachel Kim",
      type: "Tinnitus Consultation",
      length: 45,
      state: "Not Confirmed",
      muted: false
    },

    // ─── HISTORICAL APPOINTMENTS (match patient.lastAppointment metadata) ──────────
    { id: "ah1",  patientId: "p1",  clinicId: "clinic1", date: "2026-04-08", time: "09:00", provider: "Dr. Lynette James", type: "Hearing Test",           length: 30, state: "Completed", muted: false },
    { id: "ah2",  patientId: "p2",  clinicId: "clinic1", date: "2026-03-12", time: "10:00", provider: "Dr. Rachel Kim",   type: "Hearing Aid Fitting",      length: 60, state: "Completed", muted: false },
    { id: "ah3",  patientId: "p3",  clinicId: "clinic1", date: "2026-04-22", time: "14:00", provider: "Dr. Lynette James", type: "Follow-Up",               length: 30, state: "Completed", muted: false },
    { id: "ah4",  patientId: "p4",  clinicId: "clinic1", date: "2026-02-18", time: "11:00", provider: "Dr. Rachel Kim",   type: "Hearing Test",             length: 30, state: "Completed", muted: false },
    { id: "ah5",  patientId: "p5",  clinicId: "clinic1", date: "2026-04-01", time: "08:30", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment",  length: 45, state: "Completed", muted: false },
    { id: "ah6",  patientId: "p6",  clinicId: "clinic1", date: "2026-03-05", time: "09:00", provider: "Dr. Rachel Kim",   type: "Hearing Test",             length: 30, state: "Completed", muted: false },
    { id: "ah7",  patientId: "p7",  clinicId: "clinic1", date: "2026-04-10", time: "13:30", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment",  length: 45, state: "Completed", muted: false },
    { id: "ah9",  patientId: "p9",  clinicId: "clinic1", date: "2026-04-03", time: "09:30", provider: "Dr. Lynette James", type: "Hearing Aid Fitting",     length: 60, state: "Completed", muted: false },
    { id: "ah10", patientId: "p10", clinicId: "clinic1", date: "2026-03-20", time: "15:00", provider: "Dr. Rachel Kim",   type: "Follow-Up",                length: 30, state: "Completed", muted: false },
    { id: "ah11", patientId: "p11", clinicId: "clinic1", date: "2026-04-15", time: "11:00", provider: "Dr. Lynette James", type: "Hearing Test",            length: 30, state: "Completed", muted: false },
    { id: "ah13", patientId: "p13", clinicId: "clinic1", date: "2026-04-17", time: "09:00", provider: "Dr. Lynette James", type: "Hearing Aid Fitting",     length: 60, state: "Completed", muted: false },
    { id: "ah14", patientId: "p14", clinicId: "clinic1", date: "2026-04-30", time: "10:30", provider: "Dr. Rachel Kim",   type: "Follow-Up",                length: 30, state: "Completed", muted: false },
    { id: "ah15", patientId: "p15", clinicId: "clinic1", date: "2026-04-28", time: "10:00", provider: "Dr. Rachel Kim",   type: "Hearing Test",             length: 30, state: "Completed", muted: false },
    { id: "ah16", patientId: "p16", clinicId: "clinic1", date: "2026-05-02", time: "14:00", provider: "Dr. Lynette James", type: "Hearing Aid Adjustment",  length: 45, state: "Completed", muted: false },
    { id: "ah17", patientId: "p17", clinicId: "clinic1", date: "2026-04-10", time: "09:00", provider: "Dr. Rachel Kim",   type: "Hearing Test",             length: 30, state: "Completed", muted: false }
  ],

  // ─── THREADS (17 — one per scenario) ─────────────────────────────────────────
  threads: [
    { id: "t1",  patientId: "p1",  starred: false, archived: false, unread: false },
    { id: "t2",  patientId: "p2",  starred: true,  archived: false, unread: false },
    { id: "t3",  patientId: "p3",  starred: false, archived: false, unread: true  },
    { id: "t4",  patientId: "p4",  starred: false, archived: false, unread: true  },
    { id: "t5",  patientId: "p5",  starred: false, archived: false, unread: true  },
    { id: "t6",  patientId: "p6",  starred: false, archived: false, unread: false },
    { id: "t7",  patientId: "p7",  starred: true,  archived: false, unread: false },
    { id: "t8",  patientId: "p8",  starred: false, archived: false, unread: false },
    { id: "t9",  patientId: "p9",  starred: false, archived: false, unread: false },
    { id: "t10", patientId: "p10", starred: false, archived: false, unread: true  },
    { id: "t11", patientId: "p11", starred: false, archived: false, unread: true  },
    { id: "t12", patientId: "p12", starred: false, archived: false, unread: false },
    { id: "t13", patientId: "p13", starred: false, archived: false, unread: false },
    { id: "t14", patientId: "p14", starred: true,  archived: false, unread: true  },
    { id: "t15", patientId: "p15", starred: false, archived: true,  unread: false },
    { id: "t16", patientId: "p16", starred: false, archived: true,  unread: false },
    { id: "t17", patientId: "p17", starred: false, archived: false, unread: false },
    { id: "t18", patientId: "p18", starred: false, archived: false, unread: true  },
    { id: "t19", patientId: "p19", starred: false, archived: false, unread: true  },
    { id: "t20", patientId: "p20", starred: false, archived: false, unread: true  },
    { id: "t21", patientId: "p21", starred: false, archived: false, unread: true  },
    { id: "t22", patientId: "p22", starred: false, archived: false, unread: false },
    { id: "t23", patientId: "p23", starred: false, archived: false, unread: false },
    { id: "t24", patientId: "p24", starred: false, archived: false, unread: false },
    { id: "t25", patientId: "p25", starred: false, archived: false, unread: false },
    { id: "t26", patientId: "p26", starred: false, archived: false, unread: false },
    { id: "t27", patientId: "p27", starred: false, archived: false, unread: false },
    { id: "t28", patientId: "p28", starred: false, archived: false, unread: false },
    { id: "t29", patientId: "p29", starred: false, archived: false, unread: false }
  ],

  // ─── MESSAGES ────────────────────────────────────────────────────────────────
  messages: [

    // ── t1: Aaron Fischer — System sends confirmation (no reply, still pending) ──
    { id: "m1", threadId: "t1", appointmentId: "a1", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Aaron, you have an upcoming Hearing Test at Portland Hearing Center on Tuesday, May 12 at 9:00 AM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:00", staffMember: null },

    // ── t2: Beth Nguyen — Confirmation → YES → Reminder ──────────────────────────
    { id: "m2", threadId: "t2", appointmentId: "a2", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Beth, you have an upcoming Hearing Aid Fitting at Portland Hearing Center on Wednesday, May 13 at 10:00 AM with Dr. Rachel Kim. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m3", threadId: "t2", appointmentId: "a2", direction: "inbound",  channel: "sms", messageEvent: "PATIENT_REPLY",           body: "YES", status: "delivered", timestamp: "2026-05-06T09:22:00", staffMember: null },
    { id: "m4", threadId: "t2", appointmentId: "a2", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Thank you, Beth! Your Hearing Aid Fitting on May 13 at 10:00 AM is confirmed. We look forward to seeing you! Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T09:22:30", staffMember: null },
    { id: "m5", threadId: "t2", appointmentId: "a2", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_REMINDER",    body: "Hi Beth, just a reminder that your Hearing Aid Fitting is tomorrow, May 13 at 10:00 AM at Portland Hearing Center. See you soon! Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:00", staffMember: null },

    // ── t3: Carlos Reyes — Confirmation → NO → Cancelled ─────────────────────────
    { id: "m6",  threadId: "t3", appointmentId: "a3", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Carlos, you have an upcoming Follow-Up at Portland Hearing Center on Tuesday, May 12 at 2:00 PM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m7",  threadId: "t3", appointmentId: "a3", direction: "inbound",  channel: "sms", messageEvent: "PATIENT_REPLY",           body: "NO", status: "delivered", timestamp: "2026-05-06T11:40:00", staffMember: null },
    { id: "m8",  threadId: "t3", appointmentId: "a3", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CANCELLED",   body: "We've received your cancellation for the Follow-Up on May 12 at 2:00 PM. Please call us at (503) 555-0100 if you'd like to reschedule. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T11:40:30", staffMember: null },

    // ── t4: Diana Park — Confirmation → NEW → Reschedule request ─────────────────
    { id: "m9",  threadId: "t4", appointmentId: "a4", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION",  body: "Hi Diana, you have an upcoming Hearing Test at Portland Hearing Center on Wednesday, May 13 at 11:00 AM with Dr. Rachel Kim. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m10", threadId: "t4", appointmentId: "a4", direction: "inbound",  channel: "sms", messageEvent: "PATIENT_REPLY",            body: "NEW", status: "delivered", timestamp: "2026-05-06T14:05:00", staffMember: null },
    { id: "m11", threadId: "t4", appointmentId: "a4", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "We've received your request to reschedule your Hearing Test on May 13 at 11:00 AM. Our team will contact you shortly to find a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T14:05:30", staffMember: null },

    // ── t5: Edward Walsh — Confirmation delivery FAILURE ─────────────────────────
    { id: "m12", threadId: "t5", appointmentId: "a5", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Edward, you have an upcoming Hearing Aid Adjustment at Portland Hearing Center on Tuesday, May 12 at 8:30 AM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "failed", timestamp: "2026-05-07T08:00:00", staffMember: null },

    // ── t6: Fiona Ortega — Multi-appt confirmation (2 appts same day, no reply) ──
    { id: "m13", threadId: "t6", appointmentId: "a6", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Fiona, you have 2 appointments on Thursday, May 14 at Portland Hearing Center: Hearing Test at 9:00 AM with Dr. Rachel Kim and Hearing Aid Fitting at 2:00 PM with Dr. Lynette James. Please reply YES to confirm both, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:00", staffMember: null },

    // ── t7: George Liu — Multi-appt confirmation → YES → 2 reminders ─────────────
    { id: "m14", threadId: "t7", appointmentId: "a8", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi George, you have 2 appointments on Friday, May 15 at Portland Hearing Center: Hearing Test at 8:00 AM with Dr. Rachel Kim and Hearing Aid Adjustment at 1:30 PM with Dr. Lynette James. Please reply YES to confirm both, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m15", threadId: "t7", appointmentId: "a8", direction: "inbound",  channel: "sms", messageEvent: "PATIENT_REPLY",           body: "YES", status: "delivered", timestamp: "2026-05-06T10:15:00", staffMember: null },
    { id: "m16", threadId: "t7", appointmentId: "a8", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Thank you, George! Both appointments on May 15 are confirmed. See you then! Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T10:15:30", staffMember: null },
    { id: "m17", threadId: "t7", appointmentId: "a8", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_REMINDER",    body: "Hi George, just a reminder: your Hearing Test is tomorrow, May 15 at 8:00 AM at Portland Hearing Center. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:00", staffMember: null },
    { id: "m18", threadId: "t7", appointmentId: "a9", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_REMINDER",    body: "Also a reminder: your Hearing Aid Adjustment is tomorrow, May 15 at 1:30 PM at Portland Hearing Center. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:30", staffMember: null },

    // ── t8: Helen Wright — Staff creates appointment (clean, just the created msg) ─
    { id: "m19", threadId: "t8", appointmentId: "a10", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CREATED", body: "Hi Helen, a Consultation has been scheduled for you at Portland Hearing Center on Tuesday, May 19 at 10:00 AM with Dr. Rachel Kim. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T09:00:00", staffMember: "Front Desk" },

    // ── t9: Ivan Brooks — Staff edits appt → state changed to CONFIRMED ───────────
    { id: "m20", threadId: "t9", appointmentId: "a11", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Ivan, you have an upcoming Hearing Aid Fitting at Portland Hearing Center on Wednesday, May 13 at 9:30 AM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m21", threadId: "t9", appointmentId: "a11", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Ivan, your Hearing Aid Fitting on May 13 at 9:30 AM has been confirmed by our staff. We look forward to seeing you! Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T09:00:00", staffMember: "Front Desk" },

    // ── t10: Julia Santos — Staff edits appt → state changed to CANCELLED ─────────
    { id: "m22", threadId: "t10", appointmentId: "a12", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Julia, you have an upcoming Follow-Up at Portland Hearing Center on Tuesday, May 12 at 3:00 PM with Dr. Rachel Kim. Please reply to this email to confirm, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m23", threadId: "t10", appointmentId: "a12", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CANCELLED",   body: "Julia, your Follow-Up on May 12 at 3:00 PM has been cancelled by our office. Please call us at (503) 555-0100 or reply to this email to reschedule.", status: "delivered", timestamp: "2026-05-07T09:00:00", staffMember: "Front Desk" },

    // ── t11: Kevin Marsh — Staff edits appt → NO SHOW ────────────────────────────
    { id: "m24", threadId: "t11", appointmentId: "a13", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Kevin, you have an upcoming Hearing Test at Portland Hearing Center today, May 7 at 11:00 AM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },
    { id: "m25", threadId: "t11", appointmentId: "a13", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_NO_SHOW",     body: "Hi Kevin, we missed you at your Hearing Test today (May 7 at 11:00 AM). Please call us at (503) 555-0100 to reschedule. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T11:30:00", staffMember: null },

    // ── t12: Laura Chen — Staff edits appt → COMPLETE ────────────────────────────
    { id: "m26", threadId: "t12", appointmentId: "a14", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Laura, you have an upcoming Tinnitus Consultation at Portland Hearing Center on Wednesday, May 6 at 10:00 AM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-04T08:00:00", staffMember: null },
    { id: "m27", threadId: "t12", appointmentId: "a14", direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",           body: "Confirmed, see you Wednesday!", status: "delivered", timestamp: "2026-05-04T10:30:00", staffMember: null },
    { id: "m28", threadId: "t12", appointmentId: "a14", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Thank you, Laura! Your Tinnitus Consultation on May 6 at 10:00 AM is confirmed. We look forward to seeing you!", status: "delivered", timestamp: "2026-05-04T10:30:30", staffMember: null },
    { id: "m29", threadId: "t12", appointmentId: "a14", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_COMPLETED",   body: "Hi Laura, thank you for visiting Portland Hearing Center today! If you have any questions about your visit, please call us at (503) 555-0100 or reply to this email.", status: "delivered", timestamp: "2026-05-06T11:00:00", staffMember: null },

    // ── t13: Marcus Bell — Staff edits appt date → system sends new confirmation ──
    { id: "m30", threadId: "t13", appointmentId: "a15", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Marcus, you have an upcoming Hearing Aid Fitting at Portland Hearing Center on Thursday, May 14 at 9:00 AM with Dr. Lynette James. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },
    { id: "m31", threadId: "t13", appointmentId: "a15", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "Hi Marcus, your Hearing Aid Fitting appointment has been rescheduled to Friday, May 15 at 9:00 AM at Portland Hearing Center with Dr. Lynette James. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T09:00:00", staffMember: "Front Desk" },

    // ── t14: Michael Brown — Patient sends individual email, staff replies ─────────
    { id: "m32", threadId: "t14", appointmentId: null, direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",    body: "Hi, I have a question about my hearing aids. The left one has been making a buzzing sound.", status: "delivered", timestamp: "2026-05-07T09:30:00", staffMember: null },
    { id: "m33", threadId: "t14", appointmentId: null, direction: "outbound", channel: "email", messageEvent: "INDIVIDUAL_MESSAGE", body: "Hi Michael, sorry to hear about the buzzing! Can you try removing and reinserting the battery? If it persists, we can take a look at your Follow-Up on May 14.", status: "delivered", timestamp: "2026-05-07T10:05:00", staffMember: "Sarah Johnson" },

    // ── t15: Nancy Torres — Confirmed, archived ───────────────────────────────────
    { id: "m34", threadId: "t15", appointmentId: null, direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Nancy, you have an upcoming Hearing Test at Portland Hearing Center on Monday, April 28 at 10:00 AM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-04-25T08:00:00", staffMember: null },
    { id: "m35", threadId: "t15", appointmentId: null, direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",           body: "Confirmed! See you on the 28th.", status: "delivered", timestamp: "2026-04-25T09:14:00", staffMember: null },
    { id: "m36", threadId: "t15", appointmentId: null, direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Thank you, Nancy! Your Hearing Test on April 28 at 10:00 AM is confirmed. We look forward to seeing you!", status: "delivered", timestamp: "2026-04-25T09:14:30", staffMember: null },

    // ── t16: Oliver Haines — Completed visit, archived ───────────────────────────
    { id: "m37", threadId: "t16", appointmentId: null, direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_COMPLETED", body: "Hi Oliver, thank you for visiting Portland Hearing Center today! If you have any questions about your visit, please call us at (503) 555-0100 or reply to this email.", status: "delivered", timestamp: "2026-05-02T14:30:00", staffMember: null },

    // ── t17: Rachel Pham — Confirmation + 2 reminders, no reply, at-risk ──────────
    { id: "m38", threadId: "t17", appointmentId: "a17", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Rachel, you have an upcoming Follow-Up at Portland Hearing Center on Friday, May 8 at 10:00 AM with Dr. Rachel Kim. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },
    { id: "m39", threadId: "t17", appointmentId: "a17", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_REMINDER",    body: "Hi Rachel, just a reminder about your Follow-Up tomorrow, May 8 at 10:00 AM at Portland Hearing Center with Dr. Rachel Kim. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m40", threadId: "t17", appointmentId: "a17", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_REMINDER",    body: "Hi Rachel, this is your final reminder for your Follow-Up today, May 8 at 10:00 AM at Portland Hearing Center. We look forward to seeing you! Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-07T08:00:00", staffMember: null },

    // ── t18: Sandra Kwan — Confirmation → Reschedule request (email) ──────────────
    { id: "m41", threadId: "t18", appointmentId: "a18", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Sandra, you have an upcoming Hearing Test at Portland Hearing Center on Sunday, May 10 at 9:00 AM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },
    { id: "m42", threadId: "t18", appointmentId: "a18", direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",           body: "Hi, I need to reschedule — I have a conflict that morning. Can we find something next week?", status: "delivered", timestamp: "2026-05-05T10:12:00", staffMember: null },
    { id: "m43", threadId: "t18", appointmentId: "a18", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "Hi Sandra, we've received your request to reschedule your Hearing Test on May 10 at 9:00 AM. Our team will contact you shortly to find a new time.", status: "delivered", timestamp: "2026-05-05T10:12:30", staffMember: null },

    // ── t19: Thomas Daly — Confirmation → NEW → Reschedule ───────────────────────
    { id: "m44", threadId: "t19", appointmentId: "a19", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Thomas, you have an upcoming Follow-Up at Portland Hearing Center on Monday, May 11 at 11:00 AM with Dr. Rachel Kim. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },
    { id: "m45", threadId: "t19", appointmentId: "a19", direction: "inbound",  channel: "sms", messageEvent: "PATIENT_REPLY",           body: "NEW", status: "delivered", timestamp: "2026-05-06T09:45:00", staffMember: null },
    { id: "m46", threadId: "t19", appointmentId: "a19", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "We've received your request to reschedule your Follow-Up on May 11 at 11:00 AM. Our team will contact you shortly to find a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-06T09:45:30", staffMember: null },

    // ── t20: Ursula Mejia — Confirmation → Reschedule request (email) ─────────────
    { id: "m47", threadId: "t20", appointmentId: "a20", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Ursula, you have an upcoming Hearing Aid Fitting at Portland Hearing Center on Saturday, May 9 at 2:00 PM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-04T08:00:00", staffMember: null },
    { id: "m48", threadId: "t20", appointmentId: "a20", direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",           body: "Hi, I need to move this — can we find a time next week?", status: "delivered", timestamp: "2026-05-04T11:30:00", staffMember: null },
    { id: "m49", threadId: "t20", appointmentId: "a20", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "Hi Ursula, we've received your request to reschedule your Hearing Aid Fitting on May 9 at 2:00 PM. Our team will contact you shortly to find a new time.", status: "delivered", timestamp: "2026-05-04T11:30:30", staffMember: null },

    // ── t21: Victor Stone — Confirmation → Reschedule request (email) ─────────────
    { id: "m50", threadId: "t21", appointmentId: "a21", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Victor, you have an upcoming Hearing Aid Adjustment at Portland Hearing Center on Sunday, May 10 at 10:30 AM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },
    { id: "m51", threadId: "t21", appointmentId: "a21", direction: "inbound",  channel: "email", messageEvent: "PATIENT_REPLY",           body: "I need to reschedule — this time doesn't work for me.", status: "delivered", timestamp: "2026-05-05T14:20:00", staffMember: null },
    { id: "m52", threadId: "t21", appointmentId: "a21", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_RESCHEDULED",  body: "Hi Victor, we've received your request to reschedule your Hearing Aid Adjustment on May 10 at 10:30 AM. Our team will contact you shortly to find a new time.", status: "delivered", timestamp: "2026-05-05T14:20:30", staffMember: null },

    // ── t22: Wendy Cole — Confirmation sent (email), no reply, no-show ────────────
    { id: "m53", threadId: "t22", appointmentId: "a22", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Wendy, you have an upcoming Hearing Test at Portland Hearing Center on Wednesday, May 6 at 9:00 AM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-04T08:00:00", staffMember: null },
    { id: "m54", threadId: "t22", appointmentId: "a22", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_NO_SHOW",     body: "Hi Wendy, we missed you at your Hearing Test today (May 6 at 9:00 AM). Please call us at (503) 555-0100 or reply to this email to reschedule.", status: "delivered", timestamp: "2026-05-06T09:30:00", staffMember: null },

    // ── t23: Xavier Hunt — Confirmation sent (email), no reply, no-show ───────────
    { id: "m55", threadId: "t23", appointmentId: "a23", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Xavier, you have an upcoming Tinnitus Consultation at Portland Hearing Center on Tuesday, May 5 at 1:00 PM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-03T08:00:00", staffMember: null },
    { id: "m56", threadId: "t23", appointmentId: "a23", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_NO_SHOW",     body: "Hi Xavier, we missed you at your Tinnitus Consultation today (May 5 at 1:00 PM). Please call us at (503) 555-0100 or reply to this email to reschedule.", status: "delivered", timestamp: "2026-05-05T13:30:00", staffMember: null },

    // ── t24: Yvonne Ray — Confirmation sent (email), no reply, no-show ────────────
    { id: "m57", threadId: "t24", appointmentId: "a24", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Yvonne, you have an upcoming Hearing Aid Fitting at Portland Hearing Center on Sunday, May 4 at 10:00 AM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-02T08:00:00", staffMember: null },
    { id: "m58", threadId: "t24", appointmentId: "a24", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_NO_SHOW",     body: "Hi Yvonne, we missed you at your Hearing Aid Fitting today (May 4 at 10:00 AM). Please call us at (503) 555-0100 or reply to this email to reschedule.", status: "delivered", timestamp: "2026-05-04T10:30:00", staffMember: null },

    // ── t25: Zachary Ford — Confirmation sent (email), no reply, no-show ──────────
    { id: "m59", threadId: "t25", appointmentId: "a25", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Zachary, you have an upcoming Follow-Up at Portland Hearing Center on Sunday, May 3 at 8:30 AM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-01T08:00:00", staffMember: null },
    { id: "m60", threadId: "t25", appointmentId: "a25", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_NO_SHOW",     body: "Hi Zachary, we missed you at your Follow-Up today (May 3 at 8:30 AM). Please call us at (503) 555-0100 or reply to this email to reschedule.", status: "delivered", timestamp: "2026-05-03T09:00:00", staffMember: null },

    // ── t26: Angela Moss — At-Risk, confirmation sent (email), no reply ────────────
    { id: "m61", threadId: "t26", appointmentId: "a26", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Angela, you have an upcoming Hearing Test at Portland Hearing Center today, May 7 at 10:00 AM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },

    // ── t27: Brian Okafor — At-Risk, confirmation sent, no reply ────────────────────
    { id: "m62", threadId: "t27", appointmentId: "a27", direction: "outbound", channel: "sms", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Brian, you have an upcoming Hearing Aid Fitting at Portland Hearing Center today, May 7 at 2:00 PM with Dr. Rachel Kim. Please reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out.", status: "delivered", timestamp: "2026-05-05T08:00:00", staffMember: null },

    // ── t28: Claire Sutton — At-Risk, confirmation sent (email), no reply ──────────
    { id: "m63", threadId: "t28", appointmentId: "a28", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Claire, you have an upcoming Consultation at Portland Hearing Center tomorrow, May 8 at 9:30 AM with Dr. Lynette James. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null },

    // ── t29: Derek Lowe — At-Risk, confirmation sent (email), no reply ─────────────
    { id: "m64", threadId: "t29", appointmentId: "a29", direction: "outbound", channel: "email", messageEvent: "APPOINTMENT_CONFIRMATION", body: "Hi Derek, you have an upcoming Tinnitus Consultation at Portland Hearing Center tomorrow, May 8 at 11:30 AM with Dr. Rachel Kim. Please reply to this email to confirm your attendance, or call us to cancel or request a new time.", status: "delivered", timestamp: "2026-05-06T08:00:00", staffMember: null }

  ],

  // ─── TEMPLATES ────────────────────────────────────────────────────────────────
  templates: [
    { id: "tmpl1", messageEvent: "APPOINTMENT_CREATED", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], your [APPOINTMENT_TYPE] at [CLINIC_NAME] has been scheduled for [APPOINTMENT_DATE] at [APPOINTMENT_TIME] with [PROVIDER_NAME].", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl2", messageEvent: "APPOINTMENT_CREATED", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nYour [APPOINTMENT_TYPE] at [CLINIC_NAME] has been scheduled for [APPOINTMENT_DATE] at [APPOINTMENT_TIME] with [PROVIDER_NAME].\n\nPlease arrive 15 minutes early to complete any necessary paperwork.", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl3", messageEvent: "APPOINTMENT_CONFIRMATION", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], Just a reminder that you have an upcoming [APPOINTMENT_TYPE] with us at [CLINIC_NAME] on [APPOINTMENT_DATE] at [APPOINTMENT_TIME].", lockedFooter: "Reply YES to confirm, NO to cancel, or NEW to request a new time. Reply STOP to opt out." },
    { id: "tmpl4", messageEvent: "APPOINTMENT_CONFIRMATION", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nThis is a confirmation request for your upcoming [APPOINTMENT_TYPE] at [CLINIC_NAME] on [APPOINTMENT_DATE] at [APPOINTMENT_TIME] with [PROVIDER_NAME].", lockedFooter: { type: "email", actions: ["confirm", "cancel", "reschedule"] } },
    { id: "tmpl5", messageEvent: "APPOINTMENT_REMINDER", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], your [APPOINTMENT_TYPE] is coming up on [APPOINTMENT_DATE] at [APPOINTMENT_TIME] at [CLINIC_NAME]. We look forward to seeing you!", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl6", messageEvent: "APPOINTMENT_REMINDER", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nThis is a friendly reminder that your [APPOINTMENT_TYPE] is scheduled for [APPOINTMENT_DATE] at [APPOINTMENT_TIME] with [PROVIDER_NAME] at [CLINIC_NAME].\n\nIf you need to reschedule, please call us at [CLINIC_PHONE].", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl7", messageEvent: "APPOINTMENT_CANCELLED", channel: "sms", bodyText: "Your appointment on [APPOINTMENT_DATE] at [APPOINTMENT_TIME] has been cancelled. Please call us at [CLINIC_PHONE] if you'd like to reschedule.", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl8", messageEvent: "APPOINTMENT_CANCELLED", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nYour [APPOINTMENT_TYPE] on [APPOINTMENT_DATE] at [APPOINTMENT_TIME] at [CLINIC_NAME] has been cancelled.\n\nIf you'd like to reschedule, please call us at [CLINIC_PHONE] or reply to this email.", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl9", messageEvent: "APPOINTMENT_RESCHEDULED", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], your appointment has been rescheduled to [APPOINTMENT_DATE] at [APPOINTMENT_TIME] at [CLINIC_NAME].", lockedFooter: "Reply YES to confirm. Reply STOP to opt out." },
    { id: "tmpl10", messageEvent: "APPOINTMENT_RESCHEDULED", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nYour [APPOINTMENT_TYPE] has been rescheduled to [APPOINTMENT_DATE] at [APPOINTMENT_TIME] with [PROVIDER_NAME] at [CLINIC_NAME].", lockedFooter: { type: "email", actions: ["confirm"] } },
    { id: "tmpl11", messageEvent: "APPOINTMENT_NO_SHOW", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], we missed you at your appointment today. Please call [CLINIC_PHONE] to reschedule.", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl12", messageEvent: "APPOINTMENT_NO_SHOW", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nWe noticed you were unable to make your [APPOINTMENT_TYPE] today at [CLINIC_NAME]. We'd love to help you reschedule at your convenience.\n\nPlease call us at [CLINIC_PHONE] or reply to this email.", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl13", messageEvent: "APPOINTMENT_COMPLETED", channel: "sms", bodyText: "Hi [PATIENT_FIRST_NAME], thank you for visiting [CLINIC_NAME] today! If you have any questions about your visit, please call us at [CLINIC_PHONE].", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl14", messageEvent: "APPOINTMENT_COMPLETED", channel: "email", bodyText: "Hi [PATIENT_FIRST_NAME],\n\nThank you for visiting [CLINIC_NAME] today for your [APPOINTMENT_TYPE] with [PROVIDER_NAME].\n\nIf you have any questions about your visit or need follow-up care, please don't hesitate to contact us at [CLINIC_PHONE].", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl15", messageEvent: "INDIVIDUAL_MESSAGE", channel: "sms", bodyText: "[MESSAGE_BODY]", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl16", messageEvent: "INDIVIDUAL_MESSAGE", channel: "email", bodyText: "[MESSAGE_BODY]", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl17", messageEvent: "CLINIC_BLAST", channel: "sms", bodyText: "[CLINIC_NAME]: [MESSAGE_BODY]", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl18", messageEvent: "CLINIC_BLAST", channel: "email", bodyText: "[MESSAGE_BODY]", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl19", messageEvent: "OPERATIONAL_DISRUPTION", channel: "sms", bodyText: "Important update from [CLINIC_NAME]: [MESSAGE_BODY] Please call [CLINIC_PHONE] with questions.", lockedFooter: "Reply STOP to opt out." },
    { id: "tmpl20", messageEvent: "OPERATIONAL_DISRUPTION", channel: "email", bodyText: "Important Notice from [CLINIC_NAME]\n\n[MESSAGE_BODY]\n\nIf you have any questions or concerns, please contact us at [CLINIC_PHONE] or reply to this email.", lockedFooter: { type: "email", actions: [] } },
    { id: "tmpl21", messageEvent: "OPT_OUT", channel: "sms", bodyText: "You have been opted out of [CHANNEL] messages from [CLINIC_NAME]. Reply START to opt back in.", lockedFooter: null },
    { id: "tmpl22", messageEvent: "OPT_IN", channel: "sms", bodyText: "You have been opted back in to [CHANNEL] messages from [CLINIC_NAME]. Reply STOP at any time to opt out.", lockedFooter: null }
  ],

  // ─── TEMPLATED RESPONSES (5) ──────────────────────────────────────────────────
  templatedResponses: [
    { id: "tr1", title: "Directions to Clinic", body: "We are located at 1234 NE Broadway, Suite 200, Portland OR 97232. Free parking is available in the lot behind the building." },
    { id: "tr2", title: "Parking Information", body: "Free parking is available in the lot directly behind our building. Enter from NE 13th Ave. There is also street parking on Broadway." },
    { id: "tr3", title: "Insurance Reminder", body: "Please remember to bring your insurance card and a valid photo ID to your appointment. If you have any questions about coverage, please call us ahead of time." },
    { id: "tr4", title: "Office Hours", body: "Our office hours are Monday–Friday 8:00 AM to 5:00 PM, and Saturday 9:00 AM to 1:00 PM. We are closed on Sundays and major holidays." },
    { id: "tr5", title: "Cancellation Policy", body: "We require 24 hours notice for cancellations. Late cancellations or no-shows may be subject to a $50 fee. Please call (503) 555-0100 to reschedule." }
  ],

  // ─── CLINIC SETTINGS ──────────────────────────────────────────────────────────
  clinicSettings: {
    id: "clinic1",
    name: "Portland Hearing Center",
    phone: "(503) 555-0100",
    email: "reminders@portlandhearing.com",
    quietHours: { start: "21:00", end: "06:00" },
    cadence: {
      confirmationDaysBefore: 5,
      reminders: [
        { daysBefore: 5, channels: ["sms", "email"] },
        { daysBefore: 1, channels: ["sms", "email"] }
      ]
    },
    eventToggles: {
      APPOINTMENT_CREATED:      { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_CONFIRMATION: { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_REMINDER:     { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_CANCELLED:    { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_RESCHEDULED:  { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_NO_SHOW:      { enabled: true, channels: ["sms", "email"] },
      APPOINTMENT_COMPLETED:    { enabled: true, channels: ["sms", "email"] },
      INDIVIDUAL_MESSAGE:       { enabled: true, channels: ["sms", "email"] },
      CLINIC_BLAST:             { enabled: true, channels: ["sms", "email"] },
      OPERATIONAL_DISRUPTION:   { enabled: true, channels: ["sms", "email"] }
    }
  },

  // ─── META ─────────────────────────────────────────────────────────────────────
  demoDate: "2026-05-07"
};
