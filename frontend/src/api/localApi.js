import { generateForecast, getEquipmentRiskSummary, getRiskLevel, predictFailureProbability } from './mlPredictor'

const DB_NAME = 'maintenance_dashboard'
const DB_VERSION = 1
const STORE = 'records'
const META_STORE = 'meta'
const RECORD_COUNT = 10000

let memoryCache = null
let pendingLoad = null

function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: '_id' })
      if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE, { keyPath: 'key' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

async function getMeta(db, key) {
  const tx = db.transaction(META_STORE, 'readonly')
  const store = tx.objectStore(META_STORE)
  const req = store.get(key)
  const value = await new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  return value?.value
}

async function setMeta(db, key, value) {
  const tx = db.transaction(META_STORE, 'readwrite')
  tx.objectStore(META_STORE).put({ key, value })
  await txDone(tx)
}

async function getAllRecords(db) {
  const tx = db.transaction(STORE, 'readonly')
  const store = tx.objectStore(STORE)
  const req = store.getAll()
  const records = await new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  return records
}

async function bulkPutRecords(db, records) {
  const tx = db.transaction([STORE, META_STORE], 'readwrite')
  const store = tx.objectStore(STORE)
  for (const r of records) store.put(r)
  tx.objectStore(META_STORE).put({ key: 'seeded', value: true })
  tx.objectStore(META_STORE).put({ key: 'recordCount', value: records.length })
  await txDone(tx)
}

function pad(n, w = 2) {
  return String(n).padStart(w, '0')
}

function toId(prefix, n) {
  return `${prefix}-${pad(n, 3)}`
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)]
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min
}

function randNormalish(rng, mean, std) {
  const u = rng() || 1e-9
  const v = rng() || 1e-9
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
  return mean + z * std
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function makeRecord(rng, idx, now) {
  const equipmentType = pick(rng, ['L', 'M', 'H'])
  const equipmentNum = equipmentType === 'L' ? randInt(rng, 1, 20) : equipmentType === 'M' ? randInt(rng, 1, 20) : randInt(rng, 1, 20)
  const equipmentId = toId(equipmentType, equipmentNum)
  const equipmentName = `Machine ${equipmentId}`

  const maintenanceType = pick(rng, ['TWF', 'HDF', 'PWF', 'OSF', 'RNF', 'Routine'])
  const frequency = pick(rng, ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'])
  const technician = pick(rng, [
    'Rahul Sharma', 'Priya Patel', 'Arjun Singh', 'Neha Gupta',
    'Vikram Rao', 'Ananya Kumar', 'Suresh Menon', 'Divya Nair'
  ])

  const monthsBack = randInt(rng, 0, 23)
  const dayInMonth = randInt(rng, 1, 28)
  const scheduledDate = new Date(now)
  scheduledDate.setMonth(scheduledDate.getMonth() - monthsBack)
  scheduledDate.setDate(dayInMonth)
  scheduledDate.setHours(0, 0, 0, 0)

  const statusRoll = rng()
  const status = statusRoll < 0.65 ? 'Completed' : statusRoll < 0.85 ? 'Scheduled' : 'Overdue'

  let completionDate = null
  if (status === 'Completed') {
    completionDate = new Date(scheduledDate)
    completionDate.setDate(completionDate.getDate() + randInt(rng, 0, 7))
  }

  const airTemperature = Math.round(clamp(randNormalish(rng, 300, 2), 295, 305) * 10) / 10
  const processTemperature = Math.round(clamp(randNormalish(rng, 310, 1.5), 305, 315) * 10) / 10
  const rotationalSpeed = Math.round(clamp(randNormalish(rng, 1538.8, 179.3), 1100, 2000))
  const torque = Math.round(clamp(randNormalish(rng, 39.9, 9.9), 10, 70) * 10) / 10
  const toolWear = Math.round(clamp(randNormalish(rng, 107.9, 63.7), 0, 250))

  const failureProbability = predictFailureProbability({ airTemperature, processTemperature, rotationalSpeed, torque, toolWear })
  const riskLevel = getRiskLevel(failureProbability)

  const costBase = maintenanceType === 'Routine' ? 150 : maintenanceType === 'RNF' ? 600 : 900
  const cost = Math.round(clamp(costBase + toolWear * 4 + failureProbability * 2000 + randInt(rng, -120, 200), 60, 12000))

  const machineFailure = failureProbability > 0.72 ? rng() < 0.25 : rng() < 0.03

  return {
    _id: `local_${idx}_${Math.floor(rng() * 1e9)}`,
    equipmentId,
    equipmentName,
    equipmentType,
    maintenanceType,
    scheduledDate: scheduledDate.toISOString(),
    completionDate: completionDate ? completionDate.toISOString() : null,
    frequency,
    technician,
    status,
    cost,
    remarks: '',
    airTemperature,
    processTemperature,
    rotationalSpeed,
    torque,
    toolWear,
    machineFailure,
    twf: maintenanceType === 'TWF' ? machineFailure : false,
    hdf: maintenanceType === 'HDF' ? machineFailure : false,
    pwf: maintenanceType === 'PWF' ? machineFailure : false,
    osf: maintenanceType === 'OSF' ? machineFailure : false,
    rnf: maintenanceType === 'RNF' ? machineFailure : false,
    failureProbability,
    riskLevel,
    createdAt: scheduledDate.toISOString(),
    updatedAt: scheduledDate.toISOString()
  }
}

async function ensureSeeded() {
  if (memoryCache) return memoryCache
  if (pendingLoad) return pendingLoad

  pendingLoad = (async () => {
    const db = await openDb()
    const seeded = await getMeta(db, 'seeded')

    if (!seeded) {
      const rng = mulberry32(0xC0FFEE)
      const now = new Date()
      const records = new Array(RECORD_COUNT)
      for (let i = 0; i < RECORD_COUNT; i++) records[i] = makeRecord(rng, i + 1, now)
      await bulkPutRecords(db, records)
      memoryCache = records
      return records
    }

    const records = await getAllRecords(db)
    memoryCache = records
    return records
  })()

  try {
    return await pendingLoad
  } finally {
    pendingLoad = null
  }
}

function parseListParam(v) {
  if (!v) return null
  const s = String(v).trim()
  if (!s) return null
  return s.split(',').map(x => x.trim()).filter(Boolean)
}

function buildFilter(params = {}) {
  const year = parseListParam(params.year)?.map(Number)
  const month = parseListParam(params.month)?.map(Number)
  const status = parseListParam(params.status)
  const technician = parseListParam(params.technician)
  const frequency = parseListParam(params.frequency)
  const maintenanceType = parseListParam(params.maintenanceType)
  const equipment = parseListParam(params.equipment)

  return (r) => {
    const d = new Date(r.scheduledDate)
    if (year && !year.includes(d.getFullYear())) return false
    if (month && !month.includes(d.getMonth() + 1)) return false
    if (status && !status.includes(r.status)) return false
    if (technician && !technician.includes(r.technician)) return false
    if (frequency && !frequency.includes(r.frequency)) return false
    if (maintenanceType && !maintenanceType.includes(r.maintenanceType)) return false
    if (equipment && !equipment.includes(r.equipmentName)) return false
    return true
  }
}

function applySearch(records, search) {
  const q = (search || '').trim()
  if (!q) return records
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  return records.filter(r => re.test(r.equipmentName) || re.test(r.technician) || re.test(r.maintenanceType) || re.test(r.status))
}

function parseSort(sort) {
  const s = String(sort || '-scheduledDate')
  const dir = s.startsWith('-') ? -1 : 1
  const key = s.startsWith('-') ? s.slice(1) : s
  return { key, dir }
}

function stableSort(arr, cmp) {
  return arr.map((v, i) => ({ v, i })).sort((a, b) => {
    const c = cmp(a.v, b.v)
    return c !== 0 ? c : a.i - b.i
  }).map(x => x.v)
}

function groupBy(records, keyFn) {
  const m = new Map()
  for (const r of records) {
    const k = keyFn(r)
    const cur = m.get(k)
    if (cur) cur.push(r)
    else m.set(k, [r])
  }
  return m
}

function monthLabel(d) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${monthNames[d.getMonth()]} ${d.getFullYear()}`
}

export async function fetchData(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  let records = all.filter(filterFn)

  records = applySearch(records, params.search)

  const { key, dir } = parseSort(params.sort)
  records = stableSort(records, (a, b) => {
    const av = a[key]
    const bv = b[key]
    if (av == null && bv == null) return 0
    if (av == null) return -1 * dir
    if (bv == null) return 1 * dir
    if (key.toLowerCase().includes('date')) {
      return (new Date(av).getTime() - new Date(bv).getTime()) * dir
    }
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av).localeCompare(String(bv)) * dir
  })

  const page = parseInt(params.page) || 1
  const limit = parseInt(params.limit) || 50
  const total = records.length
  const pages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  const data = records.slice(start, start + limit)

  return { data, pagination: { page, limit, total, pages } }
}

export async function fetchFilters() {
  const all = await ensureSeeded()
  const years = Array.from(new Set(all.map(r => new Date(r.scheduledDate).getFullYear()))).sort((a, b) => b - a)
  const statuses = Array.from(new Set(all.map(r => r.status))).sort()
  const technicians = Array.from(new Set(all.map(r => r.technician))).sort()
  const maintenanceTypes = Array.from(new Set(all.map(r => r.maintenanceType))).sort()
  const equipment = Array.from(new Set(all.map(r => r.equipmentName))).sort()

  const months = [
    { value: 1, label: 'January' }, { value: 2, label: 'February' },
    { value: 3, label: 'March' }, { value: 4, label: 'April' },
    { value: 5, label: 'May' }, { value: 6, label: 'June' },
    { value: 7, label: 'July' }, { value: 8, label: 'August' },
    { value: 9, label: 'September' }, { value: 10, label: 'October' },
    { value: 11, label: 'November' }, { value: 12, label: 'December' }
  ]

  return {
    years,
    months,
    statuses,
    technicians,
    frequencies: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'],
    maintenanceTypes,
    equipment
  }
}

export async function fetchSummary(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  const records = all.filter(filterFn)

  const totalEquipment = new Set(records.map(r => r.equipmentName)).size

  const statusGroups = groupBy(records, r => r.status)
  const statusStats = Array.from(statusGroups.entries()).map(([k, rows]) => ({
    _id: k,
    count: rows.length,
    totalCost: rows.reduce((s, r) => s + (r.cost || 0), 0)
  }))

  const totalCost = records.reduce((s, r) => s + (r.cost || 0), 0)
  const total = records.length
  const avgCost = total ? totalCost / total : 0

  const completedCount = statusStats.find(s => s._id === 'Completed')?.count || 0
  const scheduledCount = statusStats.find(s => s._id === 'Scheduled')?.count || 0
  const overdueCount = statusStats.find(s => s._id === 'Overdue')?.count || 0

  const frequencyGroups = groupBy(records, r => r.frequency)
  const frequencyBreakdown = Array.from(frequencyGroups.entries()).map(([freq, rows]) => {
    const completed = rows.filter(r => r.status === 'Completed').length
    const scheduled = rows.filter(r => r.status === 'Scheduled').length
    const overdue = rows.filter(r => r.status === 'Overdue').length
    const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0)
    return { frequency: freq, count: rows.length, completed, scheduled, overdue, totalCost: Math.round(totalCost) }
  })

  const monthlyGroups = groupBy(records, r => {
    const d = new Date(r.scheduledDate)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  })

  const monthlyTrend = Array.from(monthlyGroups.entries()).map(([k, rows]) => {
    const [yy, mm] = k.split('-').map(Number)
    const d = new Date(yy, mm - 1, 1)
    const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0)
    const completed = rows.filter(r => r.status === 'Completed').length
    const overdue = rows.filter(r => r.status === 'Overdue').length
    return {
      month: monthLabel(d),
      year: yy,
      monthNum: mm,
      totalCost: Math.round(totalCost),
      count: rows.length,
      completed,
      overdue
    }
  }).sort((a, b) => (a.year - b.year) || (a.monthNum - b.monthNum))

  const typeGroups = groupBy(records, r => r.maintenanceType)
  const maintenanceTypes = Array.from(typeGroups.entries()).map(([type, rows]) => {
    const overdue = rows.filter(r => r.status === 'Overdue').length
    const completed = rows.filter(r => r.status === 'Completed').length
    const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0)
    return {
      type,
      count: rows.length,
      overdue,
      completed,
      overduePct: rows.length ? Math.round((overdue / rows.length) * 100) : 0,
      totalCost: Math.round(totalCost)
    }
  })

  const overdueEquipmentGroups = groupBy(records.filter(r => r.status === 'Overdue'), r => r.equipmentName)
  const topOverdueEquipment = Array.from(overdueEquipmentGroups.entries()).map(([name, rows]) => ({
    name,
    overdueCount: rows.length,
    totalCost: Math.round(rows.reduce((s, r) => s + (r.cost || 0), 0))
  })).sort((a, b) => b.overdueCount - a.overdueCount).slice(0, 5)

  return {
    kpis: {
      totalEquipment,
      totalMaintenance: total,
      totalCost: Math.round(totalCost),
      avgCost: Math.round(avgCost),
      completedPct: total ? Math.round((completedCount / total) * 100) : 0,
      scheduledPct: total ? Math.round((scheduledCount / total) * 100) : 0,
      overduePct: total ? Math.round((overdueCount / total) * 100) : 0,
      completedCount,
      scheduledCount,
      overdueCount
    },
    statusDistribution: statusStats.map(s => ({ name: s._id, value: s.count, cost: Math.round(s.totalCost) })),
    frequencyBreakdown,
    monthlyTrend,
    maintenanceTypes,
    topOverdueEquipment
  }
}

export async function fetchEquipment(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  const records = all.filter(filterFn)

  const eqGroups = groupBy(records, r => r.equipmentName)
  const equipmentStats = Array.from(eqGroups.entries()).map(([name, rows]) => {
    const totalCount = rows.length
    const completed = rows.filter(r => r.status === 'Completed').length
    const overdue = rows.filter(r => r.status === 'Overdue').length
    const scheduled = rows.filter(r => r.status === 'Scheduled').length
    const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0)
    const avgCost = totalCount ? totalCost / totalCount : 0
    const avgFailureProb = totalCount ? rows.reduce((s, r) => s + (r.failureProbability || 0), 0) / totalCount : 0
    const avgToolWear = totalCount ? rows.reduce((s, r) => s + (r.toolWear || 0), 0) / totalCount : 0
    const avgTorque = totalCount ? rows.reduce((s, r) => s + (r.torque || 0), 0) / totalCount : 0
    const avgRPM = totalCount ? rows.reduce((s, r) => s + (r.rotationalSpeed || 0), 0) / totalCount : 0

    const overduePct = totalCount ? (overdue / Math.max(totalCount, 1)) * 100 : 0
    const completedPct = totalCount ? (completed / Math.max(totalCount, 1)) * 100 : 0

    return {
      equipmentName: name,
      equipmentType: rows[0]?.equipmentType,
      totalCount,
      completed,
      overdue,
      scheduled,
      totalCost: Math.round(totalCost),
      avgCost: Math.round(avgCost),
      overduePct: Math.round(overduePct),
      completedPct: Math.round(completedPct),
      avgFailureProb: Math.round((avgFailureProb || 0) * 100) / 100,
      avgToolWear: Math.round(avgToolWear || 0),
      avgTorque: Math.round(avgTorque || 0),
      avgRPM: Math.round(avgRPM || 0)
    }
  }).sort((a, b) => b.totalCost - a.totalCost)

  const topEquipment = equipmentStats.slice(0, 10).map(s => s.equipmentName)
  const monthlyGroups = groupBy(records.filter(r => topEquipment.includes(r.equipmentName)), r => {
    const d = new Date(r.scheduledDate)
    return `${r.equipmentName}__${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  })

  const monthlyBreakdown = Array.from(monthlyGroups.entries()).map(([k, rows]) => {
    const [equipment, ym] = k.split('__')
    const [yy, mm] = ym.split('-').map(Number)
    return {
      _id: { equipment, year: yy, month: mm },
      count: rows.length,
      totalCost: rows.reduce((s, r) => s + (r.cost || 0), 0)
    }
  }).sort((a, b) => (a._id.year - b._id.year) || (a._id.month - b._id.month))

  return { equipmentStats, monthlyBreakdown }
}

export async function fetchTechnicians(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  const records = all.filter(filterFn)

  const techGroups = groupBy(records, r => r.technician)
  const technicianStats = Array.from(techGroups.entries()).map(([tech, rows]) => {
    const totalCount = rows.length
    const completed = rows.filter(r => r.status === 'Completed').length
    const overdue = rows.filter(r => r.status === 'Overdue').length
    const scheduled = rows.filter(r => r.status === 'Scheduled').length
    const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0)
    const avgCost = totalCount ? totalCost / totalCount : 0
    const uniqueEquipment = new Set(rows.map(r => r.equipmentName))
    const maintenanceTypes = new Set(rows.map(r => r.maintenanceType))
    const completionRate = totalCount ? (completed / Math.max(totalCount, 1)) * 100 : 0
    const overdueRate = totalCount ? (overdue / Math.max(totalCount, 1)) * 100 : 0

    return {
      technician: tech,
      totalCount,
      completed,
      overdue,
      scheduled,
      totalCost: Math.round(totalCost),
      avgCost: Math.round(avgCost),
      completionRate: Math.round(completionRate * 10) / 10,
      overdueRate: Math.round(overdueRate * 10) / 10,
      uniqueEquipmentCount: uniqueEquipment.size,
      maintenanceTypeCount: maintenanceTypes.size
    }
  }).sort((a, b) => b.completed - a.completed)

  const monthlyGroups = groupBy(records, r => {
    const d = new Date(r.scheduledDate)
    return `${r.technician}__${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  })

  const monthlyWorkload = Array.from(monthlyGroups.entries()).map(([k, rows]) => {
    const [technician, ym] = k.split('__')
    const [yy, mm] = ym.split('-').map(Number)
    const completed = rows.filter(r => r.status === 'Completed').length
    return {
      _id: { technician, year: yy, month: mm },
      count: rows.length,
      completed
    }
  }).sort((a, b) => (a._id.year - b._id.year) || (a._id.month - b._id.month))

  return { technicianStats, monthlyWorkload }
}

export async function fetchPredictions(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  const records = all.filter(filterFn)

  const highRisk = records.filter(r => r.riskLevel === 'High')
    .sort((a, b) => (b.failureProbability || 0) - (a.failureProbability || 0))
    .slice(0, 20)

  const riskGroups = groupBy(records, r => r.riskLevel)
  const riskDistribution = Array.from(riskGroups.entries()).map(([level, rows]) => {
    const avgProb = rows.length ? rows.reduce((s, r) => s + (r.failureProbability || 0), 0) / rows.length : 0
    return { level, count: rows.length, avgProb: Math.round((avgProb || 0) * 100) / 100 }
  })

  const upcomingMaintenance = records
    .filter(r => r.status === 'Scheduled' && new Date(r.scheduledDate).getTime() >= Date.now())
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
    .slice(0, 10)
    .map(r => ({
      equipmentName: r.equipmentName,
      maintenanceType: r.maintenanceType,
      scheduledDate: r.scheduledDate,
      technician: r.technician,
      riskLevel: r.riskLevel,
      failureProbability: r.failureProbability
    }))

  const equipmentRiskSummary = getEquipmentRiskSummary(records.map(r => ({
    equipmentName: r.equipmentName,
    equipmentType: r.equipmentType,
    failureProbability: r.failureProbability,
    riskLevel: r.riskLevel
  })))

  const forecast = generateForecast(records)

  const trendGroups = groupBy(records, r => {
    const d = new Date(r.scheduledDate)
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
  })

  const riskTrend = Array.from(trendGroups.entries()).map(([k, rows]) => {
    const [yy, mm] = k.split('-').map(Number)
    const d = new Date(yy, mm - 1, 1)
    const avgProb = rows.length ? rows.reduce((s, r) => s + (r.failureProbability || 0), 0) / rows.length : 0
    const highRiskCount = rows.filter(r => r.riskLevel === 'High').length
    return { month: monthLabel(d), year: yy, monthNum: mm, avgProbability: Math.round((avgProb || 0) * 100) / 100, highRiskCount, count: rows.length }
  }).sort((a, b) => (a.year - b.year) || (a.monthNum - b.monthNum)).slice(-24).map(t => ({
    month: t.month,
    avgProbability: t.avgProbability,
    highRiskCount: t.highRiskCount,
    count: t.count
  }))

  return {
    summary: {
      highRiskCount: highRisk.length,
      riskDistribution
    },
    highRiskEquipment: highRisk.map(r => ({
      equipmentName: r.equipmentName,
      equipmentType: r.equipmentType,
      maintenanceType: r.maintenanceType,
      riskLevel: r.riskLevel,
      failureProbability: Math.round((r.failureProbability || 0) * 100),
      technician: r.technician,
      scheduledDate: r.scheduledDate
    })),
    equipmentRiskSummary,
    upcomingMaintenance,
    forecast,
    riskTrend
  }
}

function csvEscape(v) {
  return String(v ?? '').replace(/"/g, '""')
}

export async function exportCsv(params = {}) {
  const all = await ensureSeeded()
  const filterFn = buildFilter(params)
  const records = all.filter(filterFn)
    .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
    .slice(0, 5000)

  const headers = ['Equipment ID', 'Equipment Name', 'Type', 'Maintenance Type', 'Scheduled Date',
    'Completion Date', 'Frequency', 'Technician', 'Status', 'Cost', 'Risk Level', 'Failure Probability', 'Remarks']

  const rows = records.map(r => [
    r.equipmentId, r.equipmentName, r.equipmentType, r.maintenanceType,
    r.scheduledDate ? new Date(r.scheduledDate).toLocaleDateString() : '',
    r.completionDate ? new Date(r.completionDate).toLocaleDateString() : '',
    r.frequency, r.technician, r.status, r.cost, r.riskLevel,
    r.failureProbability, r.remarks || ''
  ])

  const csv = [headers, ...rows].map(row => row.map(v => `"${csvEscape(v)}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  return { url, revoke: () => URL.revokeObjectURL(url) }
}
