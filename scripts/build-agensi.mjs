#!/usr/bin/env node
// Build the Agensi skill package for limit-bars.
// Output: dist/agensi/ (SKILL.md and scripts/install.mjs with the mod's files embedded)
//         dist/limit-bars-agensi.zip (SKILL.md at the zip root)
// Usage: node scripts/build-agensi.mjs

import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'agensi', 'limit-bars')
const out = join(root, 'dist', 'agensi')
const zip = join(root, 'dist', 'limit-bars-agensi.zip')

// The files the mod needs at run time (no tests, no marketplace manifest)
const MOD_FILES = [
  '.claude-plugin/plugin.json',
  'hooks/hooks.json',
  'hooks/register.tsx',
  'hooks/bars.ts',
  'hooks/usage-api.ts',
  'types/index.d.ts',
  'LICENSE',
]

const files = Object.fromEntries(MOD_FILES.map(f => [f, readFileSync(join(root, f), 'utf8')]))
const version = JSON.parse(files['.claude-plugin/plugin.json']).version

const skill = readFileSync(join(src, 'SKILL.md'), 'utf8')
const skillVersion = /^version:\s*(\S+)\s*$/m.exec(skill)?.[1]
if (skillVersion !== version) {
  throw new Error(`SKILL.md version ${skillVersion} does not match plugin.json ${version}`)
}

const template = readFileSync(join(src, 'scripts', 'install.mjs'), 'utf8')
const marker = '/*__LIMIT_BARS_FILES__*/ {}'
if (!template.includes(marker)) throw new Error('install.mjs template marker not found')
const installer = template.replace(marker, JSON.stringify(files, null, 2))

rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'scripts'), { recursive: true })
writeFileSync(join(out, 'SKILL.md'), skill)
writeFileSync(join(out, 'scripts', 'install.mjs'), installer)

rmSync(zip, { force: true })
execFileSync('zip', ['-X', '-q', '-r', zip, 'SKILL.md', 'scripts'], { cwd: out })
console.log(execFileSync('unzip', ['-l', zip], { encoding: 'utf8' }))
