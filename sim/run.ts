/**
 * AI끼리 싸우게 해 균형을 본다. 사용법: npm run sim -- [전투 수] [시드] [runs]
 * runs면 난이도별 런만 돌린다. jobs.ts의 실험을 CPU 수만큼 나눠 돌리고 report.ts로 적는다.
 */
import { availableParallelism } from 'node:os'
import { isMainThread, parentPort, Worker, type MessagePort } from 'node:worker_threads'
import { listJobs, makeResultReader, runJob, type JobResults } from './jobs.ts'
import { printReport } from './report.ts'

/** 실험을 모두 돌린다. 먼저 끝난 쪽이 다음 실험을 가져간다 */
async function runAllJobs(): Promise<JobResults> {
  const queue = listJobs()
  const results: JobResults = {}
  const workerCount = Math.min(availableParallelism(), queue.length)
  await Promise.all(Array.from({ length: workerCount }, () => runWorker(queue, results)))
  return results
}

/** 실험이 남지 않을 때까지 하나씩 맡긴다 */
function runWorker(queue: string[], results: JobResults): Promise<void> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) })
    const sendNextJob = () => worker.postMessage(queue.shift() ?? null)
    worker.on('message', ([name, result]: [string, JobResults[string]]) => {
      results[name] = result
      sendNextJob()
    })
    worker.on('error', reject)
    worker.on('exit', () => resolve())
    sendNextJob()
  })
}

/** 맡은 실험을 돌려 돌려준다. null을 받으면 끝낸다 */
function serveJobs(port: MessagePort) {
  port.on('message', (name: string | null) => {
    if (name === null) port.close()
    else port.postMessage([name, runJob(name)])
  })
}

if (isMainThread) {
  const startedAt = performance.now()
  printReport(makeResultReader(await runAllJobs()))
  console.log(`\n${((performance.now() - startedAt) / 1000).toFixed(0)}초`)
} else {
  serveJobs(parentPort!)
}
