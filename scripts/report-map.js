/**
 * Pan de Vida Dashboard — Salesforce Report Map
 *
 * SETUP INSTRUCTIONS:
 * ──────────────────
 * 1. Open each report in Salesforce.
 * 2. Copy the report ID from the URL bar:
 *    https://pandevidaministry.my.salesforce.com/lightning/r/Report/00O8X000005EXAMPLE/view
 *                                                                    ^^^^^^^^^^^^^^^^^^^
 *                                                                    This is the report ID
 * 3. Paste the IDs into the REPORT_IDS object below.
 * 4. Run: node inspect-report.js <reportId>  to verify the grand total value is correct.
 *
 * NOTE: Each Salesforce report here represents a single metric.
 * The grand total (factMap["T!T"].aggregates[0].value) is used for most reports.
 * Run inspect-report.js to confirm the correct aggregate index for each report.
 */

// ─── Report IDs ───────────────────────────────────────────────────────────────
export const REPORT_IDS = {
  // ── Beneficiaries ──────────────────────────────────────────────────────────
  beneficiaries_combined: "00OUc000007Y6tNMAS",  // Contactos y Cuentas (combined)
  beneficiaries_quito: "00OUc000007a44HMAQ",  // Contactos y Cuentas UIO
  beneficiaries_imbabura: "00OUc000007a4AjMAI",  // Copy of Contactos y Cuentas OTV
  nuevos_apas_uio: "00OUc000007mPhdMAE",  // NUEVOS APAs UIO (new families Quito)
  nuevos_apas_imb: "00OUc000007mQFVMA2",  // Copy of NUEVOS APAs IMB (Quito en Otavalo)
  nuevos_apas_imb2: "00OUc0000083EUrMAM",  // Copy of Copy of NUEVOS APAs IMB 2

  // ── Level 1 · Alivio ───────────────────────────────────────────────────────
  hot_meals: "00OUc00000750xpMAA",  // Comida Caliente
  hot_meals_families: "00OUc00000751vVMAQ",  // BU Comida Caliente (familia)
  groceries: "00OUc000006GEErMAO",  // VIVERES
  groceries_bu: "00OUc000006HJQzMAO",  // BU Viveres
  groceries_avg_cost: "00OUc000006IEyjMAG",  // VIVERES AVG COST
  clothing: "00OUc0000074zIbMAI",  // Ropa
  clothing_bu: "00OUc00000750PxMAI",  // BU Ropa
  emergency_viveres: "00OUc000007JjYTMA0",  // Víveres Emergencia

  // ── Level 2 · Restauración ─────────────────────────────────────────────────
  health_clinic_atenciones: "00OUc0000076IHZMA2",  // Atenciones Médicas Clínica la Y
  health_clinic_bu: "00OUc0000076MD7MAM",  // BU Atención Clinica la Y
  health_clinic_monto: "00OUc0000076QYTMA2",  // Monto pagado por Clinica la Y
  health_clinic_pdv_cost: "00OUc0000076PULMA2",  // COSTO A.MEDICA PDV
  health_other: "00OUc0000076R6LMAU",  // Otras ayudas médicas (medicina,...)
  health_other_bu: "00OUc0000076UnNMAU",  // BU otras ayudas médicas
  // health_resumen (00OUc0000076XBlMAM) intentionally removed: the report carries a
  // custom Jan 1 – Mar 31 date filter, so its totals only cover Q1. Health totals
  // are computed via live SOQL instead (fetchSectionMetrics in sync-salesforce.js).
  education_kits: "00OUc000007IJTBMA4",  // Kits Escolares
  education_kits_cost: "00OUc000007IucPMAS",  // Útiles Escolares AVG Cost
  education_backpacks: "00OUc000007IKAjMAO",  // Mochilas
  education_backpacks_cost: "00OUc000007IuVxMAK",  // Mochilas AVG Cost
  education_vbs: "00OUc000007IzQnMAK",  // Campamentos VBS
  shelter_furniture: "00OUc000009VEG2MAO",  // Mobiliario
  shelter_appliances: "00OUc000009VFC5MAO",  // Electrodomésticos
  shelter_household: "00OUc000009VFNNMA4",  // Enseres del hogar
  shelter_electronics: "00OUc000009VFSDMA4",  // Electrónicos y suministros

  // ── Level 3 · Desarrollo ───────────────────────────────────────────────────
  life_farms_ideal: "00OUc0000085ebJMAQ",  // HUERTOS DE VIDA IDEAL
  life_farms_full: "00OUc0000085gA5MAI",  // HUERTOS DE VIDA COMPLETO1
  life_farms_basic: "00OUc0000083PBlMAM",  // HUERTOS DE VIDA BÁSICOS
  life_farms_multiplication: "00OUc0000083PWjMAM",  // HUERTOS DE VIDA MULTIPLICACIÓN
  life_farms_urban: "00OUc000009hW5tMAE",  // HUERTOS DE VIDA URBANO
  shark_tank_winners: "00OUc000009o4o1MAA",  // Ganadores Shark Tank
  // (MEPs intentionally absent: no Salesforce report exists — computed via live SOQL
  //  in sync-salesforce.js fetchMepMetrics, see buildMeps below)

  // ── Evangelización ─────────────────────────────────────────────────────────
  evangelism_bibles_es: "00OUc000007Jm6XMAS",  // Entregas Biblias Español
  evangelism_bibles_qu: "00OUc000007Jm9lMAC",  // Entregas Biblias Quichua
  evangelism_bibles_ninos: "00OUc000007JmCzMAK",  // Entregas Biblias para Niños
  evangelism_personas: "00OUc000009JVMHMA4",  // Personas Alcanzadas por el Evangelio

  // ── Navidad ────────────────────────────────────────────────────────────────
  christmas_comida: "00OUc000008Wq26MAC",  // Comida Caliente (Navidad)
  christmas_viveres: "00OUc000008WqzlMAC",  // Fundas de víveres (Navidad)
  christmas_juguetes: "00OUc000008Wqy9MAC",  // Juguetes (Navidad)
  christmas_other: "00OUc000008Wr4bMAC",  // Otras donaciones (Navidad)
};

// ─── Helper: get grand total from a report ────────────────────────────────────
// Most PDV reports have a single aggregate (row count or sum).
// aggregateIndex: 0 is almost always the main metric. Run inspect-report.js to verify.
function total(report, aggregateIndex = 0) {
  if (!report) return 0;
  const val = report?.factMap?.["T!T"]?.aggregates?.[aggregateIndex]?.value;
  return Number(val) || 0;
}

// ─── Helper: count girls / boys aged 0–13 from beneficiaries detail rows ──────
// The beneficiaries_quito / beneficiaries_imbabura reports include per-contact
// detail rows with 5 columns (confirmed via reportMetadata.detailColumns):
//   [0] ADDRESS2_STATE         (Mailing State/Province)
//   [1] Contact.Current_Age__c
//   [2] Contact.Contact_Number__c
//   [3] Account.APA_Number__c
//   [4] Contact.Gender__c       → "Female" | "Male" | null
//
// Each factMap entry (except "T!T") is one APA grouping.
// Its .rows[] array contains the individual contacts.
function countChildren(report, maxAge = 13) {
  if (!report) return { girls: 0, boys: 0 };
  let girls = 0;
  let boys = 0;
  for (const [key, entry] of Object.entries(report.factMap ?? {})) {
    if (key === "T!T") continue;
    for (const row of entry.rows ?? []) {
      const cells = row.dataCells ?? [];
      const age = Number(cells[1]?.value ?? 999);
      const gender = (cells[4]?.value ?? "").toLowerCase();
      if (age <= maxAge) {
        if (gender === "female") girls++;
        else if (gender === "male") boys++;
      }
    }
  }
  return { girls, boys };
}

// ─── Helper: bin row delivery dates into a 12-month array ────────────────────
// Every Salesforce report now includes a delivery-date column. We auto-detect
// it from detailColumnInfo (preferring dataType=date/datetime, falling back to
// any API name containing "date"), then walk every row in the factMap and
// either sum a quantity column or count rows per month.
//
// Returns a 12-element array indexed by calendar month (0=Jan…11=Dec).
function monthlyByDate(report, opts = {}) {
  const out = new Array(12).fill(0);
  if (!report) return out;

  const colInfo = report.reportExtendedMetadata?.detailColumnInfo ?? {};
  const colNames = Object.keys(colInfo);
  if (!colNames.length) return out;

  // Locate the delivery-date column.
  let dateIdx = colNames.findIndex(n => {
    const dt = colInfo[n]?.dataType;
    return dt === "date" || dt === "datetime";
  });
  if (dateIdx === -1) {
    dateIdx = colNames.findIndex(n => /date/i.test(n) || /date/i.test(colInfo[n]?.label ?? ""));
  }
  if (dateIdx === -1) return out;

  // Locate an optional quantity column to sum (defaults to row count).
  let qtyIdx = -1;
  if (opts.quantityColumn) {
    qtyIdx = colNames.findIndex(n => n === opts.quantityColumn || n.endsWith("." + opts.quantityColumn));
  } else {
    qtyIdx = colNames.findIndex(n => /quantity/i.test(n) || /quantity/i.test(colInfo[n]?.label ?? ""));
  }

  // Restrict to a calendar year. Defaults to the CURRENT year: several reports
  // (Shark Tank, urban farms) are all-time, and without this their 2024/2025
  // rows land in the same 12 buckets as this year's (e.g. a Nov 2024 winner
  // showing up in this year's November). Pass year: null for all-time binning.
  const year = opts.year === undefined ? new Date().getFullYear() : opts.year;

  for (const [key, entry] of Object.entries(report.factMap ?? {})) {
    // Tabular reports keep rows under T!T; summary reports keep them under
    // grouping keys (0!T, 1!T, …) and leave T!T.rows empty — iterating every
    // entry covers both shapes without double-counting.
    for (const row of entry.rows ?? []) {
      const cells = row.dataCells ?? [];
      const raw = cells[dateIdx]?.value;
      if (!raw) continue;
      const d = new Date(raw);
      if (isNaN(d.getTime())) continue;
      if (year != null && d.getUTCFullYear() !== year) continue;

      let inc = 1;
      if (qtyIdx >= 0) {
        const v = Number(cells[qtyIdx]?.value);
        if (Number.isFinite(v)) inc = v;
      }
      out[d.getUTCMonth()] += inc;
    }
  }

  return out;
}

// Element-wise sum of several monthly arrays (same length).
function sumMonthly(...arrays) {
  const out = new Array(12).fill(0);
  for (const arr of arrays) {
    if (!Array.isArray(arr)) continue;
    for (let i = 0; i < out.length; i++) out[i] += arr[i] ?? 0;
  }
  return out;
}

// ─── Transform Functions ──────────────────────────────────────────────────────

function extractOverview(r) {
  // Totals are derived from component sections — computed at the end of transformAll()
  return null; // filled in by transformAll
}

function extractHotMeals(r, m = {}) {
  const ms = m.monthlySeries ?? {};
  return {
    plates: total(r.hot_meals),
    // Distinct people served (contacts + not-registered), via live SOQL. The
    // "BU Comida Caliente (familia)" report groups by Contact, so every delivery
    // without a contact lookup collapsed into one group: it said 193 where 317
    // people were served (192 contacts + 125 not-registered). Report = fallback,
    // and its aggregate[1] is the "unico" formula, not the Record Count.
    families: m.cardUB?.hotMeals ?? total(r.hot_meals_families, 1),
    monthly: monthlyByDate(r.hot_meals),
    familiesMonthly: ms.hotMeals?.ub ?? null, // distinct people per month (months overlap)
    // Estimated people in those families (registered household sizes + average
    // size for not-registered people) — see fetchSectionMetrics. No report fallback.
    people: m.hotMealsPeople ?? null,
  };
}

function extractGroceries(r, m = {}) {
  const ms = m.monthlySeries ?? {};
  // VIVERES AVG COST report (groceries_avg_cost) contains all grocery metrics:
  //   aggregate[0] = Sum of Quantity  (bags delivered)
  //   aggregate[1] = Sum of Total Cost ($)
  //   aggregate[2] = Average Total Cost (avg cost per DELIVERY RECORD — not per bag:
  //                  some records deliver several bags, so avgCost × bags ≠ totalCost)
  //   aggregate[3] = RowCount (unique beneficiaries — verify against groceries_bu)
  const bags = total(r.groceries_avg_cost, 0);
  const totalCost = total(r.groceries_avg_cost, 1);
  // Average unit cost per kit, so that avgCost × bags = totalCost holds on the card.
  const avgCost = bags > 0 ? totalCost / bags : 0;
  // Unique beneficiaries = contacts + not-registered people (live SOQL); the BU
  // report counts registered contacts only (419 vs 519 in Sep 2026).
  const ubBU = m.cardUB?.groceries ?? total(r.groceries_bu, 1);
  return {
    bags,
    ub: ubBU,
    avgCost,
    totalCost,
    // Every grocery bag, Christmas included, like bags / totalCost / ub. The VIVERES
    // report only covers "Tipo 1 (Hambre)" (Dec 2026: 4 of 431 bags), so it is just
    // the fallback when the live SOQL series fails.
    monthly: ms.groceries?.qty ?? monthlyByDate(r.groceries),
    ubMonthly: ms.groceries?.ub ?? null,     // distinct people per month (months overlap)
    costMonthly: ms.groceries?.cost ?? null, // $ Total_Cost__c per month
  };
}

function extractClothing(r, m = {}) {
  const ms = m.monthlySeries ?? {};
  // Note: monthly[0] (January) = 0 is genuine — verified Aug 2026 via SOQL that
  // Salesforce has no clothing service deliveries dated January this year. If
  // January distributions happened, they were never recorded (data-entry gap).
  return {
    donations: total(r.clothing),
    // Contacts + not-registered people (live SOQL); the BU report counted
    // registered contacts only (125 vs 212 in Sep 2026).
    ub: m.cardUB?.clothing ?? total(r.clothing_bu, 1),
    monthly: monthlyByDate(r.clothing),
    ubMonthly: ms.clothing?.ub ?? null, // distinct people per month (months overlap)
  };
}

function extractHealth(r, m = {}) {
  const clinicConsultations = total(r.health_clinic_atenciones);
  // Contacts + not-registered people (live SOQL); the BU report groups by Contact.
  const clinicUB = m.cardUB?.clinic ?? total(r.health_clinic_bu, 1);
  // Voz y Manos = Sum of Cost per Unit over the clinic services. The report
  // ("Monto pagado por Clinica la Y", aggregate[1]) carries a CUSTOM March-only date
  // filter (verified Sep 2026: it showed $3,323.50 = March alone, vs $15,263.30 for
  // the year), so the live SOQL monthly series is the source and the report only
  // the fallback.
  const ms = m.monthlySeries ?? {};
  const sumSeries = (arr) => Math.round(arr.reduce((a, b) => a + (b ?? 0), 0) * 100) / 100;
  const clinicVozManos = ms.clinic?.vozManos
    ? sumSeries(ms.clinic.vozManos)
    : total(r.health_clinic_monto, 1);
  const clinicPDV = total(r.health_clinic_pdv_cost);  // aggregate[0] = Sum of Cost PDV = $62

  // Aid outside the clinic is split into budget lines by live SOQL (healthParts):
  // other medical assistance, hygiene kits, vitamins and diapers. The "Otras
  // ayudas médicas" report lumps all of them together, so it is only the fallback
  // — when the split is missing, `other` carries the combined figures and the
  // hygiene / vitamins / diapers lines are null (the UI hides them).
  //   report aggregate[1] = total cost; aggregate[2] = Record Count (delivery
  //   ROWS, not people), hence the SOQL distinct-people count ahead of it.
  const hp = m.healthParts;
  const line = (part, series) => ({
    qty: part.qty,
    ub: part.ub,
    cost: part.cost,
    qtyMonthly: series?.qty ?? null,
    ubMonthly: series?.ub ?? null,
    costMonthly: series?.cost ?? null,
  });
  const otherSeries = hp ? ms.healthOtherMedical : ms.healthOther;
  const otherAids = hp ? hp.other.qty : total(r.health_other);
  const otherUB = hp
    ? hp.other.ub
    : m.cardUB?.healthOther ?? m.monthlySeries?.healthOtherUBYear ?? total(r.health_other, 2);
  const otherInvested = hp ? hp.other.cost : total(r.health_other, 1);

  // Program-wide totals come from live SOQL (fetchSectionMetrics): total services =
  // sum of quantity across the Health program this year; total people = distinct
  // contacts + distinct not-registered persons (deduplicated across clinic/other,
  // which is why it is NOT clinicUB + otherUB). The old "Resumen ES Salud" report
  // was dropped as a source — it carried a custom Q1-only date filter, which made
  // the headline (431/205) smaller than its own components (650 consultations).
  const totalServices = m.healthServices ?? (clinicConsultations + otherAids);
  const totalUB = m.healthUB ?? Math.max(clinicUB, otherUB);

  return {
    totalServices,
    totalUB,
    clinic: {
      consultations: clinicConsultations,
      ub: clinicUB,
      paidVozManos: clinicVozManos,
      paidPDV: clinicPDV,
      consultationsMonthly: ms.clinic?.qty ?? null,
      ubMonthly: ms.clinic?.ub ?? null,
      paidVozManosMonthly: ms.clinic?.vozManos ?? null,
      paidPDVMonthly: ms.clinic?.pdv ?? null,
    },
    other: {
      aids: otherAids,
      ub: otherUB,
      invested: otherInvested,
      aidsMonthly: otherSeries?.qty ?? null,
      ubMonthly: otherSeries?.ub ?? null,
      investedMonthly: otherSeries?.cost ?? null,
    },
    hygiene: hp ? line(hp.hygiene, ms.hygiene) : null,
    vitamins: hp ? line(hp.vitamins, ms.vitamins) : null,
    // Adults vs. babies (0–2); `ub` = distinct people across both kinds.
    diapers: hp ? {
      adult: line(hp.diapersAdult, ms.diapersAdult),
      child: line(hp.diapersChild, ms.diapersChild),
      ub: hp.diapers.ub,
      ubMonthly: ms.diapers?.ub ?? null,
      cost: hp.diapers.cost,
    } : null,
    ubMonthly: ms.healthUB ?? null, // distinct people per month, program-wide (months overlap)
    monthly: m.healthMonthly ?? sumMonthly(
      monthlyByDate(r.health_clinic_atenciones),
      monthlyByDate(r.health_other),
    ),
  };
}

function extractEducation(r) {
  // The "AVG Cost" reports aggregate as [0] Sum of Quantity, [1] Sum of Total Cost,
  // [2] Average Total Cost per record, [3] RowCount. Unit cost = total cost ÷ units
  // (same construction as groceries.avgCost), so unitCost × units = total cost on
  // the cards. aggregate[0] was being read here before, which published the unit
  // COUNT as the unit cost.
  const unitCost = (report) => {
    const qty = total(report, 0);
    return qty > 0 ? Math.round((total(report, 1) / qty) * 100) / 100 : 0;
  };
  // A school kit handed to a child = school supplies ("Kit de útiles escolares")
  // + a backpack ("Mochila") + vitamins (recorded under Health). Salesforce costs
  // the three separately, so `schoolKits` / `schoolKitCost` are the SUPPLIES line
  // only, and the dashboard labels them "school supplies".
  const cents = (v) => Math.round(v * 100) / 100;
  const kits = total(r.education_kits);
  const kitCost = unitCost(r.education_kits_cost);
  const backpacks = total(r.education_backpacks);
  const backpackCost = unitCost(r.education_backpacks_cost);
  const vbsCamps = total(r.education_vbs, 3); // aggregate[3] = Record Count = unique delivery dates = camps held
  const kitsMonthly = monthlyByDate(r.education_kits);
  const backpacksMonthly = monthlyByDate(r.education_backpacks);

  return {
    schoolKits: kits,
    schoolKitCost: kitCost,
    schoolKitTotalCost: cents(total(r.education_kits_cost, 1)), // exact sum, not units × rounded unit cost
    backpacks,
    backpackCost,
    backpackTotalCost: cents(total(r.education_backpacks_cost, 1)),
    vbsCamps,
    kitsMonthly,
    backpacksMonthly,
    // Kits per month. This used to be supplies + backpacks, which counted every
    // kit twice (628 in Aug 2026 for 314 kits): the two travel together.
    monthly: kitsMonthly,
  };
}

function extractShelter(r, m = {}) {
  // Category totals come from live SOQL over the service lookup (fetchSectionMetrics):
  // the Salesforce reports filter on the delivery NAME, which drops records whose
  // auto-name was edited, and they carry no date column for monthlies. The SOQL ub
  // is contacts + not-registered people, like every other card. The reports remain
  // as fallbacks:
  //   aggregate[0] = Sum of Quantity (total items/services)
  //   aggregate[1] = Unique Count (registered contacts only)
  //
  // Each category also carries `deliveries` (delivery records — a family can have
  // several) and `cost` (SUM of Total Cost: purchases only, in-kind donations are
  // recorded at $0). Both are SOQL-only: null when the fallback reports are used.
  // `construction` (Hit Squads + donated building materials) has no report at all.
  const sm = m.monthlySeries?.shelter;
  const cat = (key, report) => ({
    ...(m.shelterCategories?.[key]
      ?? { services: total(report), ub: total(report, 1), deliveries: null, cost: null }),
    monthly: sm?.[key]?.qty ?? null,
    ubMonthly: sm?.[key]?.ub ?? null, // distinct people per month (months overlap)
    costMonthly: sm?.[key]?.cost ?? null,
  });
  const furniture = cat("furniture", r.shelter_furniture);
  const appliances = cat("appliances", r.shelter_appliances);
  const household = cat("household", r.shelter_household);
  const electronics = cat("electronics", r.shelter_electronics);
  const construction = cat("construction", null);
  const cats = [furniture, appliances, household, electronics, construction];

  const services = cats.reduce((a, c) => a + c.services, 0);
  const ub = cats.reduce((a, c) => a + c.ub, 0);
  const cost = m.shelterCategories
    ? Math.round(cats.reduce((a, c) => a + (c.cost ?? 0), 0) * 100) / 100
    : null;

  return {
    services,
    ub,
    cost,
    furniture,
    appliances,
    household,
    electronics,
    construction,
    costMonthly: sm
      ? sumMonthly(...Object.values(sm).map((s) => s?.cost)).map((v) => Math.round(v * 100) / 100)
      : null,
    // The four shelter reports have no delivery-date column, so their rows can't
    // be binned by month (this is why the tab's chart was empty). The monthly
    // series comes from live SOQL over the same four service categories.
    monthly: m.shelterMonthly ?? sumMonthly(
      monthlyByDate(r.shelter_furniture),
      monthlyByDate(r.shelter_appliances),
      monthlyByDate(r.shelter_household),
      monthlyByDate(r.shelter_electronics),
    ),
    // Sum of the category series — same construction as the `ub` headline above
    ubMonthly: sm ? sumMonthly(...Object.values(sm).map((s) => s?.ub)) : null,
  };
}

function extractLifeFarms(r, m = {}) {
  // Each report = running total of farms in that category (grand total row count).
  // "New per month" can't come from these reports (most lack a date column), so it
  // comes from live SOQL over this year's farm service deliveries (fetchSectionMetrics).
  // A report that fails to fetch (or was emptied in Salesforce) yields 0 from
  // total(); the SOQL all-time distinct-household counts (farmsTotals) back it up
  // so a flaky fetch can't publish "0 farms" next to "12 new this year".
  const ft = m.farmsTotals ?? {};
  const idealDone = total(r.life_farms_ideal) || ft.ideal || 0;
  const fullDone = total(r.life_farms_full) || ft.full || 0;
  const basicDone = total(r.life_farms_basic) || ft.basic || 0;
  const multiDone = total(r.life_farms_multiplication) || ft.multiplication || 0;
  const urbanDone = total(r.life_farms_urban) || ft.urban || 0;

  const fm = m.farmsMonthly ?? {};
  const sum = (arr) => (Array.isArray(arr) ? arr.reduce((a, b) => a + (b ?? 0), 0) : 0);

  return {
    idealFarm: { goal: 30, done: idealDone },
    fullSizeFarm: { goal: 10, done: fullDone },
    totalChampions: { goal: 40, done: idealDone + fullDone },
    basicFarm: { goal: 118, done: basicDone },
    multiplication: { goal: 108, done: multiDone },
    urbanFarm: { goal: null, done: urbanDone },
    total: idealDone + fullDone + basicDone + multiDone + urbanDone,
    newThisYear: {
      ideal: sum(fm.ideal),
      full: sum(fm.full),
      basic: sum(fm.basic),
      multiplication: sum(fm.multiplication),
      urban: sum(fm.urban),
    },
    // New farms set up per month this year (all types / urban only)
    monthly: fm.combined ?? sumMonthly(
      monthlyByDate(r.life_farms_ideal),
      monthlyByDate(r.life_farms_full),
      monthlyByDate(r.life_farms_basic),
      monthlyByDate(r.life_farms_multiplication),
      monthlyByDate(r.life_farms_urban)
    ),
    urbanMonthly: fm.urban ?? monthlyByDate(r.life_farms_urban),
    // Per-type series for the goal cards (new farms set up per month this year)
    idealMonthly: fm.ideal ?? null,
    fullMonthly: fm.full ?? null,
    basicMonthly: fm.basic ?? null,
    multiplicationMonthly: fm.multiplication ?? null,
  };
}

// MEPs come from live SOQL metrics (fetchMepMetrics in sync-salesforce.js), not from
// a Salesforce report — none exists. Businesses = Account RecordType 'Microbusiness'
// grouped by Estado_MEP__c; capital = MEP_Finance_Transaction__c ledger sums;
// marketReady = MEP_Finance__c businesses active >9 months.
function buildMeps(m) {
  if (!m?.mepStatus) return null; // metrics fetch failed — keep null, UI falls back
  const s = m.mepStatus;
  const fund = m.mepFund ?? {};
  const disbursed = fund.disbursed ?? 0;
  const totalDisbursed = fund.totalDisbursed ?? 0;
  return {
    total: Object.values(s).reduce((a, b) => a + b, 0),
    active: s["activo"] ?? 0,
    inactive: s["inactivo"] ?? 0,
    finished: s["finalizado"] ?? 0,
    aborted: s["abortado"] ?? 0,
    marketReady: m.mepMarketReady ?? 0,
    participants: m.level3Served ?? null, // distinct people served by the program this year
    participantsMonthly: m.monthlySeries?.level3Served ?? null, // distinct people per month (months overlap)
    fund: {
      year: fund.year ?? null, // disbursed/repaid are YTD flows; total* are all-time program totals
      disbursed,
      repaid: fund.repaid ?? 0,
      totalDisbursed,
      totalRepaid: fund.totalRepaid ?? 0,
      outstanding: fund.outstanding ?? 0,
      // Program-wide repayment rate (Erin's definition): share of all capital ever
      // disbursed that is no longer outstanding. The YTD flows are too small to
      // rate meaningfully (e.g. $278.99 disbursed in 2026).
      repaymentRate: totalDisbursed > 0
        ? Math.round(((totalDisbursed - (fund.outstanding ?? 0)) / totalDisbursed) * 100)
        : null,
      loansMonthly: fund.loansMonthly ?? new Array(12).fill(0), // loans made per month this year
      disbursedMonthly: m.monthlySeries?.fund?.disbursed ?? null, // $ per month this year
      repaidMonthly: m.monthlySeries?.fund?.repaid ?? null,
    },
    locations: m.mepLocations ?? [], // [{ name, count }] — null = no location recorded, "__OTHERS__" = smaller communities
    monthly: m.mepMonthly ?? new Array(12).fill(0),
  };
}

function extractSharkTank(r) {
  if (!r.shark_tank_winners) return null;
  // The Shark Tank report is ALL-TIME (winners span 2024/2025/2026), so the
  // headline is a running total. monthlyByDate defaults to the current year,
  // which keeps prior-year winners out of this year's chart.
  const monthly = monthlyByDate(r.shark_tank_winners);
  return {
    winners: total(r.shark_tank_winners),       // aggregate[0] = Sum of Quantity = winner count (all-time)
    pdvCost: total(r.shark_tank_winners, 1),    // aggregate[1] = Sum of Cost PDV
    winnersThisYear: monthly.reduce((a, b) => a + b, 0),
    monthly,
  };
}

function extractEvangelism(r, m = {}) {
  const ev = m.evangelism ?? {};
  const biblesES = total(r.evangelism_bibles_es);
  const biblesQU = total(r.evangelism_bibles_qu);
  const biblesNinos = total(r.evangelism_bibles_ninos);
  // education_vbs report is grouped by unique delivery date:
  //   aggregate[3] = Record Count = unique dates = camps held
  //   aggregate[0] = Sum of Quantity = total children who attended
  const vbsCamps = total(r.education_vbs, 3);    // aggregate[3] = unique delivery dates = camps held
  const personasAlcanzadas = total(r.evangelism_personas); // aggregate[0] = Record Count = people reached

  // Totals and monthly series come from live SOQL (fetchSectionMetrics) so the
  // headline numbers and the charts always agree; the reports are the fallback.
  // The bible reports have no date column, which is why the old monthly chart
  // was permanently empty.
  return {
    bibles: ev.bibles ?? (biblesES + biblesQU + biblesNinos),
    // By kind: adult (Spanish, service "Biblias"), Quichua, children. Live SOQL
    // gives each its monthly series; the three bible reports are the fallback.
    biblesByType: {
      adult:    { qty: ev.biblesByType?.adult?.qty ?? biblesES,       monthly: ev.biblesByType?.adult?.monthly ?? null },
      quichua:  { qty: ev.biblesByType?.quichua?.qty ?? biblesQU,     monthly: ev.biblesByType?.quichua?.monthly ?? null },
      children: { qty: ev.biblesByType?.children?.qty ?? biblesNinos, monthly: ev.biblesByType?.children?.monthly ?? null },
    },
    vbsCamps,
    childrenVBS: ev.vbsAttendees ?? total(r.education_vbs, 0), // total attendances (children can repeat camps)
    vbsUnique: ev.vbsUnique ?? null,                           // distinct children who attended a VBS camp
    professionsOfFaith: ev.professionsOfFaith ?? null,         // this year ("Profesion de Fe (Educación)" service)
    professionsOfFaithAllTime: ev.professionsOfFaithAllTime ?? null,
    personasAlcanzadas,
    biblesMonthly: ev.biblesMonthly ?? new Array(12).fill(0),
    vbsMonthly: ev.vbsMonthly ?? new Array(12).fill(0),        // attendances per month
    pofMonthly: ev.pofMonthly ?? new Array(12).fill(0),
    monthly: ev.biblesMonthly ?? new Array(12).fill(0),        // kept for backward compatibility
    vbsCampsMonthly: m.monthlySeries?.vbsCamps ?? null,        // camps held (distinct dates) per month
    // People in households served THAT month — months overlap, so the bars do
    // not add up to personasAlcanzadas (the UI carries a note saying so).
    personasMonthly: m.monthlySeries?.personas ?? null,
  };
}

function extractBeneficiaries(r, m = {}) {
  // Confirmed aggregate indices via live inspection:
  //   nuevos_apas_uio / nuevos_apas_imb2 grand total (T!T):
  //     [0] = Sum of Current Age (irrelevant)
  //     [1] = Unique Count of Contact_Number__c  → new UB (beneficiaries)
  //     [2] = Unique Count of APA_Number__c      → new families
  //     [3] = RowCount (same as [1] for these reports)
  //
  //   beneficiaries_* reports grand total (T!T):
  //     [1] = Unique Count of Contact Number (APA) → total beneficiaries
  //     [2] = Unique Count of APA Number           → total accounts (families)
  const newUBUIO = total(r.nuevos_apas_uio, 1);  // Quito: new beneficiaries this year
  const newFamiliesUIO = total(r.nuevos_apas_uio, 2);  // Quito: new families this year
  const newUBIMB2 = total(r.nuevos_apas_imb2, 1);  // Imbabura: new beneficiaries this year
  const newFamiliesIMB2 = total(r.nuevos_apas_imb2, 2);  // Imbabura: new families this year

  // Regional totals and girls/boys come from live SOQL (fetchSectionMetrics).
  // The regional REPORTS proved unreliable: "Contactos y Cuentas UIO" was edited
  // in Salesforce with age (5–13) and created-date filters, collapsing Quito to
  // ~94 people — and the report-based girls/boys only covered two provinces.
  // The reports remain as fallbacks if the SOQL metrics fail.
  const sb = m.beneficiaries;
  const nb = m.monthlySeries?.newBene; // per-month new families / individuals by region

  // Girls and boys aged 0–13, extracted from per-contact detail rows
  // (Contact.Gender__c + Contact.Current_Age__c columns in the report)
  const childrenQ = countChildren(r.beneficiaries_quito);
  const childrenIMB = countChildren(r.beneficiaries_imbabura);

  return {
    combined: {
      // Report first (its unique-count semantics are the official definition and
      // count blank APA numbers as a family); SOQL backs it up so a failed or
      // silently-edited report can't zero out the dashboard's headline numbers.
      accounts: total(r.beneficiaries_combined, 2) || sb?.combined?.fam || 0,
      beneficiaries: total(r.beneficiaries_combined, 1) || sb?.combined?.ub || 0,
      girls: sb?.combined?.girls ?? (childrenQ.girls + childrenIMB.girls),
      boys: sb?.combined?.boys ?? (childrenQ.boys + childrenIMB.boys),
      newFamilies: newFamiliesUIO + newFamiliesIMB2,
      newUB: newUBUIO + newUBIMB2,
      newFamiliesMonthly: nb?.combined?.families ?? null,
      newUBMonthly: nb?.combined?.ub ?? null,
    },
    quito: {
      accounts: sb?.quito?.fam ?? total(r.beneficiaries_quito, 2),
      beneficiaries: sb?.quito?.ub ?? total(r.beneficiaries_quito, 1),
      girls: sb?.quito?.girls ?? childrenQ.girls,
      boys: sb?.quito?.boys ?? childrenQ.boys,
      newFamilies: newFamiliesUIO,
      newUB: newUBUIO,
      newFamiliesMonthly: nb?.quito?.families ?? null,
      newUBMonthly: nb?.quito?.ub ?? null,
    },
    imbabura: {
      accounts: sb?.imbabura?.fam ?? total(r.beneficiaries_imbabura, 2),
      beneficiaries: sb?.imbabura?.ub ?? total(r.beneficiaries_imbabura, 1),
      girls: sb?.imbabura?.girls ?? childrenIMB.girls,
      boys: sb?.imbabura?.boys ?? childrenIMB.boys,
      newFamilies: newFamiliesIMB2,
      newUB: newUBIMB2,
      newFamiliesMonthly: nb?.imbabura?.families ?? null,
      newUBMonthly: nb?.imbabura?.ub ?? null,
    },
  };
}

function extractChristmas(r) {
  return {
    hotMeals: total(r.christmas_comida),
    groceries: total(r.christmas_viveres),
    toys: total(r.christmas_juguetes),
    monthly: sumMonthly(
      monthlyByDate(r.christmas_comida),
      monthlyByDate(r.christmas_viveres),
      monthlyByDate(r.christmas_juguetes),
      monthlyByDate(r.christmas_other),
    ),
  };
}

function extractEmergency(r) {
  return {
    groceries: total(r.emergency_viveres),
    monthly: monthlyByDate(r.emergency_viveres),
  };
}

// ─── Master transform ──────────────────────────────────────────────────────────
// `metrics` carries values computed live via SOQL in sync-salesforce.js (no single
// Salesforce report provides them). Shape:
//   { level1Served, level2Served, level3Served, totalReached,            (fetchLevelMetrics)
//     mepStatus, mepMarketReady, mepFund, mepLocations, mepMonthly,      (fetchMepMetrics)
//     healthServices, healthUB, healthMonthly, shelterMonthly,           (fetchSectionMetrics)
//     cardUB { hotMeals, groceries, clothing, clinic, healthOther }      ← unique
//       people per card (contacts + not-registered); replaces the "BU …" reports,
//     evangelism, farmsMonthly, beneficiaries,
//     monthlySeries }   per-card 12-month arrays (fetchMonthlySeries); null = failed
export function transformAll(r, metrics = {}) {
  const hotMeals = extractHotMeals(r, metrics);
  const groceries = extractGroceries(r, metrics);
  const clothing = extractClothing(r, metrics);
  const health = extractHealth(r, metrics);
  const education = extractEducation(r);
  const shelter = extractShelter(r, metrics);
  const lifeFarms = extractLifeFarms(r, metrics);
  const meps = buildMeps(metrics);
  const sharkTank = extractSharkTank(r);
  const evangelism = extractEvangelism(r, metrics);
  const bene = extractBeneficiaries(r, metrics);
  const christmas = extractChristmas(r);
  const emergency = extractEmergency(r);

  const totalDeliveries =
    (hotMeals?.plates ?? 0) +
    (groceries?.bags ?? 0) +
    (clothing?.donations ?? 0) +
    (health?.totalServices ?? 0) +
    (education?.schoolKits ?? 0) +
    (education?.backpacks ?? 0) +
    (shelter?.services ?? 0);

  // New families = UIO + IMB2 (fiscal year) — aggregate[2] = Unique APA_Number__c = families
  // (aggregate[1] = unique Contact_Number = beneficiaries; aggregate[2] = unique APA_Number = families)
  const newFamiliesUIO = total(r.nuevos_apas_uio, 2);  // Quito: 15
  const newFamiliesIMB2 = total(r.nuevos_apas_imb2, 2);  // Imbabura: 12

  const overview = {
    totalBeneficiaries: bene?.combined?.beneficiaries ?? 0,
    totalAccounts: bene?.combined?.accounts ?? 0,
    newFamilies: newFamiliesUIO + newFamiliesIMB2,
    totalDeliveries,
    // Same components as totalDeliveries, month by month
    deliveriesMonthly: sumMonthly(
      hotMeals?.monthly, groceries?.monthly, clothing?.monthly,
      health?.monthly, education?.monthly, shelter?.monthly,
    ),
    // Grand total = distinct people in households served this year (family reach,
    // deduplicated). Computed live via SOQL; the active-life-farms count is shown
    // beside it on the overview but NOT added in (different unit: farms, not people).
    totalReached: metrics.totalReached ?? null,
  };

  // ── Level cross-program aggregates (Overview cards) ──────────────────────────
  // totalCost: sum of every cost component currently tracked in Salesforce.
  // individualsServed: distinct beneficiaries served in each level, deduplicated
  // (COUNT_DISTINCT(Contact) + not-registered persons by N.r. id). Computed live via
  // SOQL in sync-salesforce.js and passed in as `metrics` — a plain sum of each
  // program's UB would double-count people served by more than one program.
  const level1Cost = (groceries?.totalCost ?? 0);
  const level2Cost =
    (health?.clinic?.paidVozManos ?? 0) +
    (health?.clinic?.paidPDV ?? 0) +
    (health?.other?.invested ?? 0) +
    // Split out of "other medical" in Nov 2026 — still part of the level's cost.
    (health?.hygiene?.cost ?? 0) +
    (health?.vitamins?.cost ?? 0) +
    (health?.diapers?.cost ?? 0) +
    (education?.schoolKitTotalCost ?? 0) +
    (education?.backpackTotalCost ?? 0) +
    (shelter?.cost ?? 0);
  const level3Cost = 0; // no cost components tracked yet (life farms / MEPs)

  const level1 = {
    individualsServed: metrics.level1Served ?? null, // Hunger + Emergency (deduped)
    servedMonthly: metrics.monthlySeries?.level1Served ?? null, // distinct people per month (months overlap)
    totalCost: level1Cost > 0 ? level1Cost : null,
  };
  const level2 = {
    individualsServed: metrics.level2Served ?? null, // Health + Education + Shelter (deduped)
    servedMonthly: metrics.monthlySeries?.level2Served ?? null,
    totalCost: level2Cost > 0 ? level2Cost : null,
  };
  const level3 = {
    individualsServed: metrics.level3Served ?? null, // Microbusiness/MEP (deduped)
    servedMonthly: metrics.monthlySeries?.level3Served ?? null,
    totalCost: null, // TODO: add cost components when life farms / MEPs report cost
  };

  return {
    overview,
    hotMeals,
    groceries,
    clothing,
    health,
    education,
    shelter,
    lifeFarms,
    meps,
    sharkTank,
    evangelism,
    beneficiaries: bene,
    christmas,
    emergency,
    level1,
    level2,
    level3,
  };
}
