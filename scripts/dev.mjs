import { execFileSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const projectDir = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '')
const viteEntry = `${projectDir}\\node_modules\\vite\\`

function findStaleVitePids() {
  const command =
    'Get-CimInstance Win32_Process -Filter "Name=\'node.exe\'" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress'
  let list
  try {
    list = JSON.parse(
      execFileSync('powershell.exe', ['-NoProfile', '-Command', command], { encoding: 'utf8' }),
    )
  } catch {
    return []
  }
  const processes = Array.isArray(list) ? list : [list]
  return processes
    .filter((p) => p.CommandLine?.includes(viteEntry) && p.ProcessId !== process.pid)
    .map((p) => p.ProcessId)
}

for (const pid of findStaleVitePids()) {
  try {
    console.log(`Останавливаю прежний сервер разработки (PID ${pid})`)
    process.kill(pid)
  } catch (error) {
    if (error.code !== 'ESRCH') throw error
  }
}

const vite = spawn(
  process.execPath,
  [fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url))],
  {
    stdio: 'inherit',
    cwd: projectDir,
  },
)
vite.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => vite.kill())
}
