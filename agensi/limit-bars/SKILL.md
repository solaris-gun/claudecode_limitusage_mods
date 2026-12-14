---
name: limit-bars
description: Installs limit-bars, a Claude Code mod that shows your 5-hour, Weekly and Fable rate-limit usage as small color bars just above the prompt, with the current model and effort beside them. Use when the user wants to see how much of their Claude subscription usage is left while working in Claude Code, or asks to install, configure, update or remove limit-bars.
summary: Always-on 5h / Weekly / Fable usage bars above the Claude Code prompt.
version: 0.4.0
tags: [claude-code, usage, rate-limit, status, productivity]
keywords: [usage bar, rate limit, 5 hour limit, weekly limit, fable, statusline, claude code mod]
use_cases:
  - See at a glance how much of the 5-hour and Weekly limits is used
  - Track Fable usage on Max plans without running /usage
  - Show the current model and effort next to the prompt
---

# limit-bars

limit-bars is a Claude Code mod (a plugin with a hooks module). Once installed, it draws one line above the prompt input:

```
5h ▄▄▄▄▄▁▁▁  61%  W ▄▄▁▁▁▁▁▁  24%  F ▄▄▄▁▁▁▁▁  34%  Opus 5.5 · high
```

The mod's full source is bundled in `scripts/install.mjs`. Running that script writes the mod into the user's Claude Code skills folder, where Claude Code loads it as the plugin `limit-bars@skills-dir`.

## Requirements (on the user's own machine)

- **Claude Code** with plugin support. The mod runs inside Claude Code's own mod runtime.
- **Node.js 18 or later** to run the installer script once. The mod itself does not need Node.js after it is installed.
- **Logged in with a Claude subscription** (Pro, Max, Team or Enterprise). With an API key, the bars stay at `--%`.
- Write access to the Claude Code config folder (`~/.claude`, or `$CLAUDE_CONFIG_DIR` if set). The installer writes only to `skills/limit-bars/` inside it.

## Install

1. Ask the user before installing, because it changes their Claude Code setup.
2. Check that limit-bars is not already installed from another source: run `claude plugin list` and look for an entry named `limit-bars`. If one exists that is not `limit-bars@skills-dir`, tell the user and stop, because two copies would draw the bars twice.
3. Run the bundled installer:

   ```bash
   node scripts/install.mjs
   ```

   Add `--dry-run` first to list the files it would write without changing anything.
4. Tell the user to run `/reload-plugins` in Claude Code, or start a new session. The bars appear above the prompt.

Running the installer again updates the files in place.

## What it shows

- Order: **5-hour (5h) → Weekly (W) → Fable (F)**, then the current model and effort in gray.
- Colors follow the user's theme: green below 50%, yellow from 50%, bold red from 80%.
- A window with no value yet shows `--%` in gray. On plans with no Fable limit (such as Pro), the Fable bar is hidden by default.
- When the terminal is narrow, the bars stack into three rows.
- `/limit-bars` lists the rate-limit windows Claude Code has received and the Fable lookup result. `/limit-bars raw` shows the usage response (first 4000 characters).

## Network calls (disclosed)

- The installer makes no network calls.
- 5-hour and Weekly values come from Claude Code itself (the same values as the status line). No network call is made for them.
- Fable usage is read from Anthropic's usage endpoint, `api.anthropic.com/api/oauth/usage`, the same one Claude Code's `/usage` uses. Claude Code attaches its own login to the request; the mod never sees the credential. It asks at startup, on `/limit-bars`, and when usage changes, at most once every 2 minutes. This endpoint is undocumented and may change.
- To turn this off, set `fetchUsage` to `false` (see below). The 5-hour and Weekly bars keep working.

## Configure

Inside Claude Code: `/plugin configure limit-bars@skills-dir`. From a terminal, pipe a JSON object of string values:

```bash
echo '{"barStyle":"line","showModel":"false"}' | claude plugin configure limit-bars@skills-dir --values-stdin
```

| Option | Default | Values |
| --- | --- | --- |
| `barStyle` | `half` | `half` (▄▁), `line` (━─), `block` (█░) |
| `labelStyle` | `short` | `short` (5h / W / F), `long` (5時間 / Weekly / Fable) |
| `barWidth` | `8` | 4 to 40 characters |
| `layout` | `auto` | `auto`, `inline`, `stacked` |
| `fableWindow` | `fable` | Text that identifies the Fable window |
| `showFable` | `auto` | `auto`, `always`, `never` |
| `fetchUsage` | `true` | `false` stops the usage endpoint lookup |
| `showModel` | `true` | `false` hides the model and effort |

## Uninstall

```bash
node scripts/install.mjs --uninstall
```

This removes `skills/limit-bars/` from the Claude Code config folder, and only if that folder holds limit-bars. Deleting that folder by hand does the same. To turn it off without removing it: `claude plugin disable limit-bars@skills-dir`. Then run `/reload-plugins` or restart Claude Code.

## Troubleshooting

- **Every bar shows `--%`**: Claude Code is using an API key, or no model response has arrived yet. Send one message and check again.
- **Fable stays at `--%`**: run `/limit-bars raw` and check the response. Set `showFable` to `never` to hide it.
- **The bars do not appear**: run `claude plugin list` and check that `limit-bars@skills-dir` shows as loaded, then restart Claude Code.

## License

MIT License. Copyright (c) 2026 solaris-gun. The installer writes the full license text to `skills/limit-bars/LICENSE` along with the mod.
