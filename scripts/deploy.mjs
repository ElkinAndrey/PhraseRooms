import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const BRANCH = 'build'
const DIR = 'build-repo'

const run = (cmd, args, cwd = process.cwd()) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim()

const git = (...args) => run('git', ['-C', DIR, ...args])

if (run('git', ['status', '--porcelain'])) {
  console.error('Рабочее дерево должно быть чистым: закоммитьте изменения перед публикацией')
  process.exit(1)
}

const remote = run('git', ['remote', 'get-url', 'origin'])
const commit = run('git', ['rev-parse', '--short', 'HEAD'])
const date = new Date().toLocaleString('ru-RU')

if (!existsSync(join(DIR, '.git'))) {
  run('git', ['clone', '--no-checkout', remote, DIR])
}
git('config', 'core.autocrlf', 'false')
git('remote', 'set-url', 'origin', remote)
git('fetch', 'origin')

const hasBuildBranch = git('ls-remote', '--heads', 'origin', BRANCH) !== ''
if (hasBuildBranch) {
  git('switch', '-C', BRANCH, `origin/${BRANCH}`)
} else {
  spawnSync('git', ['-C', DIR, 'branch', '-D', BRANCH])
  git('switch', '--orphan', BRANCH)
}

for (const name of readdirSync(DIR)) {
  if (name !== '.git') rmSync(join(DIR, name), { recursive: true, force: true })
}
git('clean', '-fdx')
cpSync('dist', DIR, { recursive: true })

const source = remote.replace(/\.git$/, '')
writeFileSync(
  join(DIR, 'README.md'),
  `# Сборка LovingSite\n\nАвтоматическая сборка из коммита \`${commit}\` от ${date}.\n\nИсходный код: ${source}/tree/master\n`,
)

git('add', '-A')
if (!git('status', '--porcelain')) {
  console.log('Сборка не изменилась')
} else {
  git('commit', '-m', `Сборка ${commit} от ${date}`)
  const push = spawnSync('git', ['-C', DIR, 'push', '--set-upstream', 'origin', BRANCH], {
    stdio: 'inherit',
  })
  if (push.status !== 0) process.exit(push.status ?? 1)
  console.log(`Сборка ${commit} опубликована в ветку ${BRANCH}`)
}

syncLocalBranch()

function syncLocalBranch() {
  run('git', ['fetch', 'origin', BRANCH])
  const hasLocalBranch = run('git', ['branch', '--list', BRANCH]) !== ''
  const isCurrent = run('git', ['branch', '--show-current']) === BRANCH
  if (!hasLocalBranch || isCurrent) return
  const diverged =
    spawnSync('git', ['merge-base', '--is-ancestor', BRANCH, `origin/${BRANCH}`]).status !== 0
  if (diverged) {
    console.log(`Локальная ветка ${BRANCH} расходится с origin/${BRANCH} — сверьте её вручную`)
    return
  }
  run('git', ['branch', '-f', BRANCH, `origin/${BRANCH}`])
  console.log(`Локальная ветка ${BRANCH} обновлена`)
}
