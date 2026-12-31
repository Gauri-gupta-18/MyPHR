const assert = require("assert");

const BASE = process.env.TEST_BASE_URL || "http://localhost:5000";

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, data: json };
}

async function run() {
  console.log(`Running MyPHR API smoke tests against ${BASE}...`);

  // 1. Health check
  const health = await req("/api/health");
  assert.strictEqual(health.status, 200, "Health endpoint failed");
  assert.strictEqual(health.data.status, "ok");
  console.log(`  [PASS] /api/health (DB mode: ${health.data.dbMode})`);

  // 2. Unauthorized guard
  const unauth = await req("/api/patient/dashboard");
  assert.strictEqual(unauth.status, 401, "Expected 401 for unauthenticated access");
  console.log("  [PASS] Unauthenticated access properly blocked (401)");

  // 3. Patient login
  const pLogin = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ role: "patient", identifier: "PHR-2026-100001", password: "patient123" }),
  });
  assert.strictEqual(pLogin.status, 200, "Patient login failed");
  const pToken = pLogin.data.token;
  const pAuth = { Authorization: `Bearer ${pToken}` };
  console.log(`  [PASS] Patient login (${pLogin.data.user.healthID})`);

  // 4. Wrong password rejected
  const badLogin = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ role: "patient", identifier: "PHR-2026-100001", password: "wrongpassword" }),
  });
  assert.strictEqual(badLogin.status, 401, "Expected 401 for wrong password");
  console.log("  [PASS] Invalid credentials properly rejected (401)");

  // 5. Patient dashboard & prescriptions
  const pDash = await req("/api/patient/dashboard", { headers: pAuth });
  assert.strictEqual(pDash.status, 200);
  assert.ok(pDash.data.recentPrescriptions.length >= 1, "Expected seeded prescriptions");
  const rxId = pDash.data.recentPrescriptions[0]._id;
  const rxDetail = await req(`/api/patient/prescriptions/${rxId}`, { headers: pAuth });
  assert.strictEqual(rxDetail.status, 200);
  console.log(`  [PASS] Patient dashboard & prescription detail (${rxDetail.data.prescription.prescriptionID})`);

  // 6. Role boundary enforcement (patient cannot access admin)
  const forbidden = await req("/api/admin/dashboard", { headers: pAuth });
  assert.strictEqual(forbidden.status, 403, "Expected 403 for patient hitting admin route");
  console.log("  [PASS] Role-based access guard enforced (403)");

  // 7. Doctor login & patient lookup
  const dLogin = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ role: "doctor", identifier: "dr.mehta@myphr.in", password: "doctor123" }),
  });
  assert.strictEqual(dLogin.status, 200, "Doctor login failed");
  const dAuth = { Authorization: `Bearer ${dLogin.data.token}` };
  const dPatient = await req("/api/doctor/patients/PHR-2026-100001", { headers: dAuth });
  assert.strictEqual(dPatient.status, 200);
  console.log(`  [PASS] Doctor login & Health ID lookup (${dPatient.data.patient.fullName})`);

  // 8. Admin login & analytics
  const aLogin = await req("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ role: "admin", identifier: "admin@myphr.in", password: "admin123" }),
  });
  assert.strictEqual(aLogin.status, 200, "Admin login failed");
  const aAuth = { Authorization: `Bearer ${aLogin.data.token}` };
  const aDash = await req("/api/admin/dashboard", { headers: aAuth });
  assert.strictEqual(aDash.status, 200);
  assert.ok(aDash.data.stats.totalPatients >= 4);
  assert.ok(aDash.data.stats.totalDoctors >= 3);
  console.log(`  [PASS] Admin dashboard (${aDash.data.stats.totalPatients} patients, ${aDash.data.stats.totalDoctors} doctors, ${aDash.data.stats.totalPrescriptions} Rx)`);

  // 9. Logout
  const logoutRes = await req("/api/logout", { method: "POST" });
  assert.strictEqual(logoutRes.status, 200);
  console.log("  [PASS] Logout endpoint works");

  console.log("\nAll MyPHR API smoke tests PASSED!");
}

run().catch((err) => {
  console.error("Smoke test FAILED:", err);
  process.exit(1);
});
