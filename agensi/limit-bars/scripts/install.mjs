#!/usr/bin/env node
// limit-bars installer for Agensi.
// Writes the limit-bars Claude Code mod into the user's skills-directory plugins
// (~/.claude/skills/limit-bars), where Claude Code loads it as limit-bars@skills-dir.
// No network access. Only touches that one folder.
//
// Usage:
//   node install.mjs              install or update
//   node install.mjs --uninstall  remove the folder this script created
//   node install.mjs --dry-run    show what would be written, change nothing
//
// In the repository this file is a template: scripts/build-agensi.mjs replaces
// the FILES placeholder below with the mod's files.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'

const PLUGIN = 'limit-bars'
const FILES = /*__LIMIT_BARS_FILES__*/ {}

const args = new Set(process.argv.slice(2))
const uninstall = args.has('--uninstall')
const dryRun = args.has('--dry-run')

const configDir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
const target = resolve(configDir, 'skills', PLUGIN)

function manifestName(dir) {
  const path = join(dir, '.claude-plugin', 'plugin.json')
  if (!existsSync(path)) return null
  try {
    return JSON.parse(readFileSync(path, 'utf8')).name ?? null
  } catch {
    return null
  }
}

function fail(message) {
  console.error(`limit-bars: ${message}`)
  process.exit(1)
}

if (Object.keys(FILES).length === 0) {
  fail('this is the unbuilt template; run scripts/build-agensi.mjs first')
}

if (existsSync(target) && manifestName(target) !== PLUGIN) {
  fail(`${target} exists and is not limit-bars; nothing was changed`)
}

if (uninstall) {
  if (!existsSync(target)) {
    console.log(`limit-bars is not installed at ${target}`)
    process.exit(0)
  }
  if (!dryRun) rmSync(target, { recursive: true, force: true })
  console.log(`${dryRun ? 'Would remove' : 'Removed'} ${target}`)
  console.log('Restart Claude Code (or run /reload-plugins) to hide the bars.')
  process.exit(0)
}

const updating = existsSync(target)
for (const [relative, content] of Object.entries(FILES)) {
  const path = resolve(target, relative)
  if (!path.startsWith(target + sep)) fail(`refusing to write outside ${target}: ${relative}`)
  if (dryRun) {
    console.log(`would write ${path}`)
    continue
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

if (dryRun) process.exit(0)
console.log(`${updating ? 'Updated' : 'Installed'} limit-bars ${JSON.parse(FILES['.claude-plugin/plugin.json']).version} at ${target}`)
console.log('Run /reload-plugins in Claude Code, or start a new session, to show the bars.')
