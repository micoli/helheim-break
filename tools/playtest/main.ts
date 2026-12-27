import { appendFileSync, readdirSync, readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { type Climb, playRun } from '../../src/playtest/climber.ts'
import { problemsOfFights, problemsOfRuns } from '../../src/playtest/goals.ts'
import { type Trial, tryLoadouts } from '../../src/playtest/trial.ts'
import { LOADOUTS, type Loadout } from '../../src/playtest/typical.ts'
import { compileRoom } from '../../src/shared/room/compile.ts'
import { type RoomKind, roomSchema } from '../../src/shared/room/schema.ts'
import { BOSS_FLOOR } from '../../src/shared/world/fight.ts'
import { reportOf } from './report.ts'

const DIR = resolve(import.meta.dirname, '../../src/shared/room/rooms')
const RUNS = 30
// There is a single boss room, so it is tried several times.
const BOSS_ROUNDS = 20

type Job = { floor: number; room: string; round: number; loadout: Loadout } | { seed: number; loadout: Loadout }
type Result = { trials: Trial[] } | { climb: Climb }

const stock = readdirSync(DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => roomSchema.parse(JSON.parse(readFileSync(resolve(DIR, file), 'utf8'))))

const roomsOf = (kind: RoomKind): string[] => stock.filter((room) => room.kind === kind).map(({ id }) => id)

const carryOut = (job: Job): Result => {
  if ('seed' in job) return { climb: playRun(job.seed, job.loadout, stock) }
  return { trials: tryLoadouts(compileRoom(stock.find(({ id }) => id === job.room)!), job.floor, job.round, [job.loadout]) }
}

const jobsOf = (runs: number): Job[] => {
  const floors = Array.from({ length: BOSS_FLOOR }, (_, i) => i + 1)
  const seeds = Array.from({ length: runs }, (_, i) => i + 1)
  return [
    // The longest first, so that no thread ends long after the others.
    ...seeds.flatMap((seed) => LOADOUTS.map((loadout) => ({ seed, loadout }))),
    ...floors.flatMap((floor) => roomsOf('fight').flatMap((room) => LOADOUTS.map((loadout) => ({ floor, room, round: 0, loadout })))),
    ...Array.from({ length: BOSS_ROUNDS }, (_, round) =>
      roomsOf('boss').flatMap((room) => LOADOUTS.map((loadout) => ({ floor: BOSS_FLOOR, room, round, loadout }))),
    ).flat(),
  ]
}

const work = (jobs: Job[], threads: number): Promise<Result[]> => {
  const results: Result[] = []
  let next = 0
  const workers = Array.from({ length: threads }, () => {
    const worker = new Worker(import.meta.filename)
    return new Promise<void>((done, fail) => {
      const give = () => {
        if (next < jobs.length) return worker.postMessage(jobs[next++])
        worker.terminate()
        done()
      }
      worker.on('message', (result: Result) => {
        results.push(result)
        give()
      })
      worker.on('error', fail)
      give()
    })
  })
  return Promise.all(workers).then(() => results)
}

if (isMainThread) {
  const runs = Number(process.argv[2] ?? RUNS)
  const threads = Number(process.argv[3] ?? availableParallelism())
  if (![runs, threads].every((value) => Number.isInteger(value) && value > 0))
    throw new Error('usage: npm run playtest -- [runs with each class and weapon] [threads]')
  const results = await work(jobsOf(runs), threads)
  const trials = results.flatMap((result) => ('trials' in result ? result.trials : []))
  const climbs = results.flatMap((result) => ('climb' in result ? [result.climb] : []))
  const isBoss = ({ room }: Trial) => roomsOf('boss').includes(room)
  const [fights, bosses] = [trials.filter((trial) => !isBoss(trial)), trials.filter(isBoss)]
  const problems = [
    ...problemsOfFights(fights),
    ...problemsOfFights(bosses).map((problem) => `Boss: ${problem}`),
    ...problemsOfRuns(climbs),
  ]
  const report = reportOf(fights, bosses, climbs, problems)
  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`)
  if (problems.length) process.exitCode = 1
} else parentPort!.on('message', (job: Job) => parentPort!.postMessage(carryOut(job)))
