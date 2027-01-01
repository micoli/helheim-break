import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { type Climb, playRun } from '../../src/playtest/climber.ts'
import { compiled } from '../../src/playtest/compiled.ts'
import { problemsOfDeepRuns, problemsOfFights, problemsOfKits, problemsOfRuns } from '../../src/playtest/goals.ts'
import { type KitTrial, type Trial, triedFloorsOf, tryKit, tryLoadouts } from '../../src/playtest/trial.ts'
import { KITS, LOADOUTS, type Loadout } from '../../src/playtest/typical.ts'
import { type RoomKind, roomSchema } from '../../src/shared/room/schema.ts'
import { stretchOf } from '../../src/shared/world/bosses.ts'
import { BOSS_FLOOR } from '../../src/shared/world/fight.ts'
import { STRETCHES } from '../../src/shared/world/gates.ts'
import { reportOf } from './report.ts'

const DIR = resolve(import.meta.dirname, '../../src/shared/room/rooms')
const RUNS = 30
// There is a single boss room, so it is tried several times.
const BOSS_ROUNDS = 20
// One room out of so many for each effect and combination alone.
const KIT_ROOMS = 9
// Later stretches are sampled: the same floors as at each commit, one room out of so many, and a few runs from their gate.
const DEEP = { rooms: 10, bossRounds: 5, runs: 3 }

type Job =
  | { floor: number; room: string; round: number; loadout: Loadout }
  | { seed: number; stretch: number; loadout: Loadout }
  | { kit: KitTrial['kit']; room: string; loadout: Loadout }
type Result = { trials: Trial[] } | { climb: Climb } | { kitTrial: KitTrial }

const stock = readdirSync(DIR)
  .filter((file) => file.endsWith('.json'))
  .map((file) => roomSchema.parse(JSON.parse(readFileSync(resolve(DIR, file), 'utf8'))))

const roomsOf = (kind: RoomKind): string[] => stock.filter((room) => room.kind === kind).map(({ id }) => id)

const carryOut = (job: Job): Result => {
  if ('seed' in job) return { climb: playRun(job.seed, job.loadout, stock, job.stretch) }
  const room = compiled(stock.find(({ id }) => id === job.room)!)
  if ('kit' in job) return { kitTrial: tryKit(room, job.loadout, job.kit) }
  return { trials: tryLoadouts(room, job.floor, job.round, [job.loadout]) }
}

const deepJobs = (runs: number): Job[] =>
  Array.from({ length: STRETCHES - 1 }, (_, i) => i + 2).flatMap((stretch) => {
    const floors = triedFloorsOf(stretch)
    const rounds = Array.from({ length: DEEP.bossRounds }, (_, round) => round)
    const bosses = roomsOf('boss').flatMap((room) => rounds.map((round) => ({ floor: floors.at(-1)!, room, round })))
    const fights = floors.flatMap((floor, i) =>
      roomsOf('fight')
        .filter((_, at) => at % DEEP.rooms === (stretch + i) % DEEP.rooms)
        .map((room) => ({ floor, room, round: 0 })),
    )
    const seeds = Array.from({ length: runs }, (_, seed) => ({ seed: seed + 1, stretch }))
    return [...seeds, ...bosses, ...fights].flatMap((job) => LOADOUTS.map((loadout) => ({ ...job, loadout })))
  })

const jobsOf = (runs: number): Job[] => {
  const floors = Array.from({ length: BOSS_FLOOR }, (_, i) => i + 1)
  const seeds = Array.from({ length: runs }, (_, i) => i + 1)
  return [
    // The longest first, so that no thread ends long after the others.
    ...deepJobs(Math.min(runs, DEEP.runs)),
    ...seeds.flatMap((seed) => LOADOUTS.map((loadout) => ({ seed, stretch: 1, loadout }))),
    ...floors.flatMap((floor) => roomsOf('fight').flatMap((room) => LOADOUTS.map((loadout) => ({ floor, room, round: 0, loadout })))),
    ...Array.from({ length: BOSS_ROUNDS }, (_, round) =>
      roomsOf('boss').flatMap((room) => LOADOUTS.map((loadout) => ({ floor: BOSS_FLOOR, room, round, loadout }))),
    ).flat(),
    ...roomsOf('fight')
      .filter((_, i) => i % KIT_ROOMS === 0)
      .flatMap((room) => [null, ...KITS].flatMap((kit) => LOADOUTS.map((loadout) => ({ kit, room, loadout })))),
  ]
}

const SHARDS = resolve(import.meta.dirname, '../../playtest-shards')

// In the order of the jobs, whatever the thread that ends first.
const work = (jobs: Job[], threads: number): Promise<Result[]> => {
  const results: Result[] = []
  let next = 0
  const workers = Array.from({ length: threads }, () => {
    const worker = new Worker(import.meta.filename)
    return new Promise<void>((done, fail) => {
      let current = 0
      const give = () => {
        if (next < jobs.length) {
          current = next++
          return worker.postMessage(jobs[current])
        }
        worker.terminate()
        done()
      }
      worker.on('message', (result: Result) => {
        results[current] = result
        give()
      })
      worker.on('error', fail)
      give()
    })
  })
  return Promise.all(workers).then(() => results)
}

// Every shard takes one job out of so many, so that long and short ones are shared out.
const playShard = async (jobs: Job[], threads: number, shard: string): Promise<void> => {
  const [index, count] = shard.split('/').map(Number) as [number, number]
  if (!(Number.isInteger(index) && Number.isInteger(count) && index >= 1 && index <= count))
    throw new Error('PLAYTEST_SHARD is written as 1/4')
  const own = jobs.filter((_, i) => i % count === index - 1)
  const results = await work(own, threads)
  mkdirSync(SHARDS, { recursive: true })
  writeFileSync(resolve(SHARDS, `${index}.json`), JSON.stringify({ count, jobs: jobs.length, results }))
}

const gatherShards = (jobs: number): Result[] => {
  const shards = readdirSync(SHARDS).map((file) => ({
    index: Number.parseInt(file, 10),
    ...(JSON.parse(readFileSync(resolve(SHARDS, file), 'utf8')) as { count: number; jobs: number; results: Result[] }),
  }))
  const results: Result[] = []
  for (const shard of shards) {
    if (shard.jobs !== jobs || shard.count !== shards.length) throw new Error('the shards do not belong to this trial')
    shard.results.forEach((result, i) => {
      results[i * shard.count + shard.index - 1] = result
    })
  }
  if (Object.keys(results).length !== jobs) throw new Error('a shard is missing')
  return results
}

const judge = (results: Result[]): void => {
  const trials = results.flatMap((result) => ('trials' in result ? result.trials : []))
  const climbs = results.flatMap((result) => ('climb' in result ? [result.climb] : []))
  const kits = results.flatMap((result) => ('kitTrial' in result ? [result.kitTrial] : []))
  const isBoss = ({ room }: Trial) => roomsOf('boss').includes(room)
  const isFirst = ({ run }: Climb) => stretchOf(run.floor) === 1
  const [fights, bosses] = [trials.filter((trial) => !isBoss(trial)), trials.filter(isBoss)]
  const problems = [
    ...problemsOfFights(fights),
    ...problemsOfFights(bosses, true).map((problem) => `Boss: ${problem}`),
    ...problemsOfKits(kits),
    ...problemsOfRuns(climbs.filter(isFirst)),
    ...problemsOfDeepRuns(climbs.filter((climb) => !isFirst(climb))),
  ]
  const report = reportOf(fights, bosses, kits, climbs, problems)
  console.log(report)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`)
  if (problems.length) process.exitCode = 1
}

if (isMainThread) {
  const runs = Number(process.argv[2] ?? RUNS)
  const threads = Number(process.argv[3] ?? availableParallelism())
  if (![runs, threads].every((value) => Number.isInteger(value) && value > 0))
    throw new Error('usage: npm run playtest -- [runs with each class and weapon] [threads]')
  const jobs = jobsOf(runs)
  const { PLAYTEST_SHARD: shard, PLAYTEST_MERGE: merge } = process.env
  if (shard) await playShard(jobs, threads, shard)
  else judge(merge ? gatherShards(jobs.length) : await work(jobs, threads))
} else parentPort!.on('message', (job: Job) => parentPort!.postMessage(carryOut(job)))
