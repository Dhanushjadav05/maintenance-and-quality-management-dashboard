// Sigmoid function
const sigmoid = (z) => 1 / (1 + Math.exp(-z))

// Features: [bias, airTemp_norm, processTemp_norm, rpm_norm, torque_norm, toolWear_norm]
const WEIGHTS = [-3.2, 0.8, 0.6, 1.1, 1.4, 1.7]

const NORM_PARAMS = {
  airTemperature: { mean: 300.0, std: 2.0 },
  processTemperature: { mean: 310.0, std: 1.5 },
  rotationalSpeed: { mean: 1538.8, std: 179.3 },
  torque: { mean: 39.9, std: 9.9 },
  toolWear: { mean: 107.9, std: 63.7 }
}

function normalize(value, param) {
  return (value - param.mean) / (param.std || 1)
}

export function predictFailureProbability(record) {
  const {
    airTemperature = 300,
    processTemperature = 310,
    rotationalSpeed = 1500,
    torque = 40,
    toolWear = 100
  } = record || {}

  const features = [
    1,
    normalize(airTemperature, NORM_PARAMS.airTemperature),
    normalize(processTemperature, NORM_PARAMS.processTemperature),
    normalize(rotationalSpeed, NORM_PARAMS.rotationalSpeed),
    normalize(torque, NORM_PARAMS.torque),
    normalize(toolWear, NORM_PARAMS.toolWear)
  ]

  const z = features.reduce((sum, f, i) => sum + f * WEIGHTS[i], 0)
  const probability = sigmoid(z)
  return Math.round(probability * 1000) / 1000
}

export function getRiskLevel(probability) {
  if (probability < 0.3) return 'Low'
  if (probability < 0.6) return 'Medium'
  return 'High'
}

export function generateForecast() {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const now = new Date()
  const forecast = []

  for (let i = 1; i <= 6; i++) {
    const futureDate = new Date(now)
    futureDate.setMonth(futureDate.getMonth() + i)
    const monthLabel = `${monthNames[futureDate.getMonth()]} ${futureDate.getFullYear()}`

    const baseFailures = Math.round(15 + Math.random() * 25)
    const baseCost = Math.round(8000 + Math.random() * 12000)

    forecast.push({
      month: monthLabel,
      predictedFailures: baseFailures + Math.round(i * 2.5),
      predictedCost: baseCost + Math.round(i * 800),
      confidence: Math.max(0.5, 0.95 - i * 0.07)
    })
  }

  return forecast
}

export function getEquipmentRiskSummary(records) {
  const equipmentMap = {}

  ;(records || []).forEach(record => {
    if (!equipmentMap[record.equipmentName]) {
      equipmentMap[record.equipmentName] = {
        equipmentName: record.equipmentName,
        equipmentType: record.equipmentType,
        totalRecords: 0,
        totalFailureProbability: 0,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0
      }
    }
    const eq = equipmentMap[record.equipmentName]
    eq.totalRecords++
    eq.totalFailureProbability += record.failureProbability || 0
    if (record.riskLevel === 'High') eq.highRiskCount++
    else if (record.riskLevel === 'Medium') eq.mediumRiskCount++
    else eq.lowRiskCount++
  })

  return Object.values(equipmentMap)
    .map(eq => ({
      ...eq,
      avgFailureProbability: Math.round((eq.totalFailureProbability / eq.totalRecords) * 1000) / 1000,
      riskLevel: getRiskLevel(eq.totalFailureProbability / eq.totalRecords)
    }))
    .sort((a, b) => b.avgFailureProbability - a.avgFailureProbability)
    .slice(0, 20)
}
