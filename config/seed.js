const bcrypt = require("bcryptjs");
const store = require("../services/store");

async function seedIfEmpty() {
  const adminCount = await store.admins.count();
  if (adminCount > 0) {
    return;
  }

  console.log("Seeding initial realistic demo data for MyPHR...");

  const patientPass = await bcrypt.hash("patient123", 10);
  const doctorPass = await bcrypt.hash("doctor123", 10);
  const adminPass = await bcrypt.hash("admin123", 10);

  // 1. Admin
  const admin = await store.admins.create({
    name: "System Administrator",
    email: "admin@myphr.in",
    password: adminPass,
    role: "admin",
  });

  // 2. Doctors
  const drMehta = await store.doctors.create({
    doctorID: "DOC-2026-1001",
    name: { firstName: "Arjun", middleName: "K", surName: "Mehta" },
    org: "MyPHR City Multispeciality Hospital",
    orgNumber: "020-25678901",
    specialty: "General Medicine",
    experienceYears: 12,
    gender: "Male",
    mobile: "9822011223",
    email: "dr.mehta@myphr.in",
    bloodGroup: "O+",
    education: [
      { degree: "MBBS", institution: "AIIMS New Delhi", year: "2011" },
      { degree: "MD (Internal Medicine)", institution: "PGIMER Chandigarh", year: "2014" },
    ],
    address: {
      building: "Wing A, Clinic 204",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411004",
    },
    availability: "Mon - Sat, 9:00 AM - 2:00 PM",
    password: doctorPass,
    role: "doctor",
  });

  const drSharma = await store.doctors.create({
    doctorID: "DOC-2026-1002",
    name: { firstName: "Priya", middleName: "", surName: "Sharma" },
    org: "MyPHR Heart & Wellness Center",
    orgNumber: "020-25678902",
    specialty: "Cardiology",
    experienceYears: 9,
    gender: "Female",
    mobile: "9822044556",
    email: "dr.sharma@myphr.in",
    bloodGroup: "A+",
    education: [
      { degree: "MBBS", institution: "KEM Hospital Mumbai", year: "2013" },
      { degree: "DM (Cardiology)", institution: "SCTIMST Trivandrum", year: "2017" },
    ],
    address: {
      building: "Heart Care Tower, Floor 3",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411005",
    },
    availability: "Mon - Fri, 10:30 AM - 5:00 PM",
    password: doctorPass,
    role: "doctor",
  });

  const drIyer = await store.doctors.create({
    doctorID: "DOC-2026-1003",
    name: { firstName: "Kavita", middleName: "R", surName: "Iyer" },
    org: "MyPHR City Multispeciality Hospital",
    orgNumber: "020-25678903",
    specialty: "Pediatrics & Family Care",
    experienceYears: 7,
    gender: "Female",
    mobile: "9822077889",
    email: "dr.iyer@myphr.in",
    bloodGroup: "B+",
    education: [
      { degree: "MBBS", institution: "MMC Chennai", year: "2016" },
      { degree: "MD (Pediatrics)", institution: "BJMC Pune", year: "2019" },
    ],
    address: {
      building: "Wing B, Clinic 108",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411004",
    },
    availability: "Tue - Sun, 9:30 AM - 4:30 PM",
    password: doctorPass,
    role: "doctor",
  });

  // 3. Patients
  const p1 = await store.patients.create({
    healthID: "PHR-2026-100001",
    name: { firstName: "Rohan", middleName: "V", surName: "Patil" },
    dob: new Date("1995-06-14").toISOString(),
    gender: "Male",
    mobile: "9876543210",
    email: "rohan.patil@example.com",
    adharCard: "234567890123",
    bloodGroup: "O+",
    weight: "72",
    height: "175",
    allergies: "Penicillin",
    address: {
      building: "Flat 302, Green Park Residency",
      city: "Pune",
      taluka: "Haveli",
      district: "Pune",
      state: "Maharashtra",
      pincode: "411038",
    },
    diseases: [
      { disease: "Mild Asthma", yrs: "4" },
      { disease: "Seasonal Allergic Rhinitis", yrs: "2" },
    ],
    contactPerson: {
      name: { firstName: "Sneha", surName: "Patil" },
      mobile: "9876500001",
      email: "sneha.patil@example.com",
      relation: "Sister",
      address: "Kothrud, Pune",
    },
    password: patientPass,
    role: "patient",
    prescriptions: [],
  });

  const p2 = await store.patients.create({
    healthID: "PHR-2026-100002",
    name: { firstName: "Ananya", middleName: "", surName: "Verma" },
    dob: new Date("1988-11-22").toISOString(),
    gender: "Female",
    mobile: "9811223344",
    email: "ananya.verma@example.com",
    adharCard: "345678901234",
    bloodGroup: "A+",
    weight: "61",
    height: "163",
    allergies: "None",
    address: {
      building: "B-14, Lotus Heights",
      city: "Bhopal",
      taluka: "Huzur",
      district: "Bhopal",
      state: "Madhya Pradesh",
      pincode: "462003",
    },
    diseases: [{ disease: "Essential Hypertension", yrs: "3" }],
    contactPerson: {
      name: { firstName: "Vikram", surName: "Verma" },
      mobile: "9811223300",
      email: "vikram.verma@example.com",
      relation: "Spouse",
      address: "Arera Colony, Bhopal",
    },
    password: patientPass,
    role: "patient",
    prescriptions: [],
  });

  const p3 = await store.patients.create({
    healthID: "PHR-2026-100003",
    name: { firstName: "Dev", middleName: "S", surName: "Kulkarni" },
    dob: new Date("2001-03-08").toISOString(),
    gender: "Male",
    mobile: "9765432109",
    email: "dev.kulkarni@example.com",
    adharCard: "456789012345",
    bloodGroup: "B+",
    weight: "68",
    height: "178",
    allergies: "Sulfa drugs",
    address: {
      building: "House 21, Shivaji Nagar",
      city: "Nagpur",
      taluka: "Nagpur",
      district: "Nagpur",
      state: "Maharashtra",
      pincode: "440010",
    },
    diseases: [],
    contactPerson: {
      name: { firstName: "Meena", surName: "Kulkarni" },
      mobile: "9765400099",
      email: "meena.k@example.com",
      relation: "Mother",
      address: "Shivaji Nagar, Nagpur",
    },
    password: patientPass,
    role: "patient",
    prescriptions: [],
  });

  const p4 = await store.patients.create({
    healthID: "PHR-2026-100004",
    name: { firstName: "Neha", middleName: "", surName: "Deshmukh" },
    dob: new Date("1976-09-19").toISOString(),
    gender: "Female",
    mobile: "9898765432",
    email: "neha.deshmukh@example.com",
    adharCard: "567890123456",
    bloodGroup: "AB+",
    weight: "65",
    height: "159",
    allergies: "Aspirin",
    address: {
      building: "12, Palm Meadows",
      city: "Indore",
      taluka: "Indore",
      district: "Indore",
      state: "Madhya Pradesh",
      pincode: "452001",
    },
    diseases: [
      { disease: "Type 2 Diabetes Mellitus", yrs: "6" },
      { disease: "Hyperlipidemia", yrs: "2" },
    ],
    contactPerson: {
      name: { firstName: "Rajesh", surName: "Deshmukh" },
      mobile: "9898000011",
      email: "rajesh.d@example.com",
      relation: "Husband",
      address: "Vijay Nagar, Indore",
    },
    password: patientPass,
    role: "patient",
    prescriptions: [],
  });

  // 4. Prescriptions
  const rx1 = await store.prescriptions.create({
    prescriptionID: "RX-2026-10041",
    doctorId: String(drMehta._id),
    doctor: "Dr. Arjun K Mehta",
    doctorSpecialty: "General Medicine",
    hospital: "MyPHR City Multispeciality Hospital",
    patientId: String(p1._id),
    patientHealthID: p1.healthID,
    patientName: "Rohan V Patil",
    patientAge: 31,
    patientBloodGroup: "O+",
    chiefComplaints: [
      { complaint: "Mild dry cough & wheezing", duration: "5 days", finding: "Mild expiratory wheeze" },
      { complaint: "Nasal congestion", duration: "4 days", finding: "Allergic rhinitis signs" },
    ],
    diagnosis: "Acute Asthma Exacerbation with Allergic Rhinitis",
    procedureConducted: "Peak Flow Meter Test & Chest Auscultation",
    medicines: [
      {
        medicineName: "Montelukast + Levocetirizine",
        type: "Tablet",
        dosage: "10mg / 5mg",
        frequency: "0 - 0 - 1 (Night)",
        duration: "10 days",
        instructions: "Take after dinner",
      },
      {
        medicineName: "Budecort 200 Inhaler",
        type: "Inhaler",
        dosage: "2 puffs",
        frequency: "1 - 0 - 1",
        duration: "30 days",
        instructions: "Rinse mouth with water after each use",
      },
      {
        medicineName: "Steam Inhalation",
        type: "Therapy",
        dosage: "10 minutes",
        frequency: "Twice daily",
        duration: "5 days",
        instructions: "Avoid cold beverages and dust exposure",
      },
    ],
    advice: "Avoid exposure to dust and pollen. Maintain hydration (3L water/day). Seek urgent care if shortness of breath worsens.",
    followUpDate: "2027-01-14",
    notes: "Note: Patient has documented Penicillin allergy.",
  });

  const rx2 = await store.prescriptions.create({
    prescriptionID: "RX-2026-10042",
    doctorId: String(drSharma._id),
    doctor: "Dr. Priya Sharma",
    doctorSpecialty: "Cardiology",
    hospital: "MyPHR Heart & Wellness Center",
    patientId: String(p2._id),
    patientHealthID: p2.healthID,
    patientName: "Ananya Verma",
    patientAge: 38,
    patientBloodGroup: "A+",
    chiefComplaints: [
      { complaint: "Occasional morning headache", duration: "10 days", finding: "BP 146/92 mmHg" },
    ],
    diagnosis: "Stage 1 Essential Hypertension (Follow-up)",
    procedureConducted: "12-Lead ECG & Ambulatory BP Check",
    medicines: [
      {
        medicineName: "Telmisartan 40",
        type: "Tablet",
        dosage: "40mg",
        frequency: "1 - 0 - 0 (Morning)",
        duration: "30 days",
        instructions: "Take at the same time every morning",
      },
      {
        medicineName: "Amlodipine 2.5",
        type: "Tablet",
        dosage: "2.5mg",
        frequency: "0 - 0 - 1 (Night)",
        duration: "30 days",
        instructions: "Monitor blood pressure daily",
      },
    ],
    advice: "Follow DASH low-sodium diet (<2g salt/day). 30 minutes brisk walking 5 days a week. Maintain BP log.",
    followUpDate: "2027-01-28",
    notes: "ECG normal sinus rhythm.",
  });

  const rx3 = await store.prescriptions.create({
    prescriptionID: "RX-2026-10043",
    doctorId: String(drMehta._id),
    doctor: "Dr. Arjun K Mehta",
    doctorSpecialty: "General Medicine",
    hospital: "MyPHR City Multispeciality Hospital",
    patientId: String(p4._id),
    patientHealthID: p4.healthID,
    patientName: "Neha Deshmukh",
    patientAge: 50,
    patientBloodGroup: "AB+",
    chiefComplaints: [
      { complaint: "Routine diabetes review", duration: "3 months", finding: "HbA1c: 7.1%, FBS: 132 mg/dL" },
    ],
    diagnosis: "Type 2 Diabetes Mellitus (Moderately Controlled)",
    procedureConducted: "HbA1c Panel & Fasting Lipid Profile",
    medicines: [
      {
        medicineName: "Metformin SR 500",
        type: "Tablet",
        dosage: "500mg",
        frequency: "1 - 0 - 1",
        duration: "60 days",
        instructions: "Take with meals to avoid gastric upset",
      },
      {
        medicineName: "Atorvastatin 10",
        type: "Tablet",
        dosage: "10mg",
        frequency: "0 - 0 - 1",
        duration: "60 days",
        instructions: "Take at bedtime",
      },
    ],
    advice: "Reduce refined carbohydrates. Regular foot care check. Repeat HbA1c in 3 months.",
    followUpDate: "2027-03-15",
    notes: "Avoid aspirin due to documented allergy.",
  });

  await store.patients.updateById(String(p1._id), { $push: { prescriptions: rx1 } });
  await store.patients.updateById(String(p2._id), { $push: { prescriptions: rx2 } });
  await store.patients.updateById(String(p4._id), { $push: { prescriptions: rx3 } });

  // 5. Appointments & Prescription Requests
  await store.appointments.create({
    patientId: String(p1._id),
    patientHealthID: p1.healthID,
    patientName: "Rohan V Patil",
    doctorId: String(drMehta._id),
    doctorName: "Dr. Arjun K Mehta",
    doctorSpecialty: "General Medicine",
    date: "2027-01-05",
    timeSlot: "10:30 AM",
    type: "follow_up",
    reason: "Follow-up on asthma inhaler response and congestion",
    status: "confirmed",
    notes: "Please bring previous peak flow readings.",
  });

  await store.appointments.create({
    patientId: String(p1._id),
    patientHealthID: p1.healthID,
    patientName: "Rohan V Patil",
    doctorId: String(drSharma._id),
    doctorName: "Dr. Priya Sharma",
    doctorSpecialty: "Cardiology",
    date: "2027-01-09",
    timeSlot: "11:30 AM",
    type: "consultation",
    reason: "Preventive annual cardiac checkup",
    status: "pending",
    notes: "",
  });

  await store.appointments.create({
    patientId: String(p2._id),
    patientHealthID: p2.healthID,
    patientName: "Ananya Verma",
    doctorId: String(drSharma._id),
    doctorName: "Dr. Priya Sharma",
    doctorSpecialty: "Cardiology",
    date: "2027-01-04",
    timeSlot: "02:00 PM",
    type: "prescription_request",
    reason: "Request renewal for Telmisartan 40mg monthly refill",
    status: "pending",
    notes: "",
  });

  await store.appointments.create({
    patientId: String(p3._id),
    patientHealthID: p3.healthID,
    patientName: "Dev S Kulkarni",
    doctorId: String(drIyer._id),
    doctorName: "Dr. Kavita R Iyer",
    doctorSpecialty: "Pediatrics & Family Care",
    date: "2027-01-07",
    timeSlot: "04:00 PM",
    type: "consultation",
    reason: "General health checkup & vaccination record review",
    status: "confirmed",
    notes: "",
  });

  // 6. Messages
  await store.messages.create({
    senderId: String(drMehta._id),
    senderRole: "doctor",
    senderName: "Dr. Arjun K Mehta",
    recipientId: String(p1._id),
    recipientRole: "patient",
    recipientName: "Rohan V Patil",
    patientHealthID: p1.healthID,
    subject: "Reminder: Inhaler Technique & Follow-up",
    body: "Hello Rohan, please remember to rinse your mouth after using the Budecort inhaler and log any night-time coughing before your next visit.",
    read: false,
  });

  await store.messages.create({
    senderId: String(p2._id),
    senderRole: "patient",
    senderName: "Ananya Verma",
    recipientId: String(drSharma._id),
    recipientRole: "doctor",
    recipientName: "Dr. Priya Sharma",
    patientHealthID: p2.healthID,
    subject: "Weekly Blood Pressure Readings",
    body: "Good afternoon Doctor, my average morning BP this week has dropped to 126/82 mmHg. Should I continue the same dosage?",
    read: false,
  });

  // 7. Audit Logs
  await store.auditLogs.create({
    actorId: String(admin._id),
    actorName: admin.name,
    actorRole: "admin",
    action: "SYSTEM_INITIALIZED",
    target: "MyPHR v2.0",
    details: "Database initialized with demo patients, doctors, prescriptions, and schedules.",
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
  });
  await store.auditLogs.create({
    actorId: String(drMehta._id),
    actorName: "Dr. Arjun K Mehta",
    actorRole: "doctor",
    action: "PRESCRIPTION_CREATED",
    target: `${rx1.prescriptionID} (${p1.healthID})`,
    details: `Issued prescription for Rohan V Patil: ${rx1.diagnosis}`,
    timestamp: new Date(Date.now() - 86400000).toISOString(),
  });
  await store.auditLogs.create({
    actorId: String(drSharma._id),
    actorName: "Dr. Priya Sharma",
    actorRole: "doctor",
    action: "PRESCRIPTION_CREATED",
    target: `${rx2.prescriptionID} (${p2.healthID})`,
    details: `Issued prescription for Ananya Verma: ${rx2.diagnosis}`,
    timestamp: new Date(Date.now() - 43200000).toISOString(),
  });

  console.log("Demo data seeded successfully!");
}

module.exports = { seedIfEmpty };
