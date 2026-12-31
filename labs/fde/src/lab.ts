import { percentile, policyScenario, stockScenario, ticketData, ticketsScenario } from './scenarios.ts'

const command = process.argv[2]
if (command === 'tickets') console.log(JSON.stringify(await ticketsScenario(), null, 2))
else if (command === 'stock') console.log(JSON.stringify(await stockScenario(), null, 2))
else if (command === 'policy') console.log(JSON.stringify(await policyScenario(), null, 2))
else if (command === 'metrics') {
  const data = (await ticketData()).pilot
  console.log(JSON.stringify({
    nBaseline: data.baselineMinutes.length,
    nPilot: data.pilotMinutes.length,
    baselineP50: percentile(data.baselineMinutes, 0.5),
    pilotP50: percentile(data.pilotMinutes, 0.5),
    baselineP90: percentile(data.baselineMinutes, 0.9),
    pilotP90: percentile(data.pilotMinutes, 0.9),
    adoption: data.activeOperators / data.eligibleOperators,
    dataset: 'synthetic',
  }, null, 2))
} else {
  console.error('Dùng npm run lab -- tickets|stock|policy|metrics')
  process.exitCode = 1
}
