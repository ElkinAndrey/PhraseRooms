import { execFileSync } from 'node:child_process'
import { copyFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const BRANCH = 'build'

const run = (args, env = {}) =>
  execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env } }).trim()

if (run(['status', '--porcelain'])) {
  console.error('Рабочее дерево должно быть чистым: закоммитьте изменения перед публикацией')
  process.exit(1)
}
if (run(['branch', '--show-current']) === BRANCH) {
  console.error(`Переключитесь на другую ветку: в ветке ${BRANCH} нет исходников для сборки`)
  process.exit(1)
}

const remote = run(['remote', 'get-url', 'origin'])
const commit = run(['rev-parse', '--short', 'HEAD'])
const date = new Date().toLocaleString('ru-RU')
const source = remote.replace(/\.git$/, '')

const readme = [
  '# Сборка PhraseRooms',
  '',
  `Автоматическая сборка из коммита \`${commit}\` от ${date}.`,
  '',
  `Исходный код: ${source}/tree/master`,
  '',
].join('\n')
writeFileSync('dist/README.md', readme)
copyFileSync('.gitignore', 'dist/.gitignore')

run(['fetch', 'origin'])
const hasBuildBranch = run(['ls-remote', '--heads', 'origin', BRANCH]) !== ''
const parent = hasBuildBranch ? `origin/${BRANCH}` : null

const index = join(run(['rev-parse', '--absolute-git-dir']), 'build-index')
const staged = (args) => run(args, { GIT_INDEX_FILE: index })

try {
  staged(['read-tree', '--empty'])
  staged(['add', '-A', '-f', 'dist'])
  const tree = staged(['write-tree', '--prefix=dist/'])
  const parents = parent ? ['-p', parent] : []
  const buildCommit = run(['commit-tree', tree, ...parents, '-m', `Сборка ${commit} от ${date}`])
  run(['branch', '-f', BRANCH, buildCommit])
} finally {
  rmSync(index, { force: true })
}

run(['push', 'origin', BRANCH])
console.log(`Сборка ${commit} опубликована в ветку ${BRANCH}`)
