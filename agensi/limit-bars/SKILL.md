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

This skill does not contain the mod's code. It tells the agent how to install the mod from its public GitHub repository, how to configure it, and how to remove it. Source: https://github.com/solaris-gun/claudecode_limitusage_mods

## Requirements (on the user's own machine)

- **Claude Code CLI** with plugin support (`claude plugin --help` must list `install`). The mod runs inside Claude Code; no separate Node.js or TypeScript install is needed.
- **Logged in with a Claude subscription** (Pro, Max, Team or Enterprise). With an API key, the bars stay at `--%`.
- **Network access to github.com** at install and update time, to fetch the plugin from the repository above.
- Permission to write the user's Claude Code settings (`~/.claude/`). Installing changes those settings, so ask the user before running the install command.

## Install

Ask the user first, then run in a terminal (not inside a Claude Code prompt):

```bash
claude plugin install limit-bars --marketplace solaris-gun/claudecode_limitusage_mods
```

This adds the marketplace `claudecode-limitusage-mods` in user settings (if not added yet) and installs `limit-bars` at user scope. To install for one project only, add `--scope project`.

Inside an interactive Claude Code session the user can instead type:

```
/plugin install limit-bars --marketplace solaris-gun/claudecode_limitusage_mods
```

Answer `y` to "Add marketplace?", then press Enter to accept the defaults. The bars appear once "Installed limit-bars. Plugin is now active." is shown. If they do not appear, restart Claude Code.

## What it shows

- Order: **5-hour (5h) → Weekly (W) → Fable (F)**, then the current model and effort in gray.
- Colors follow the user's theme: green below 50%, yellow from 50%, bold red from 80%.
- A window with no value yet shows `--%` in gray. On plans with no Fable limit (such as Pro), the Fable bar is hidden by default.
- When the terminal is narrow, the bars stack into three rows.
- `/limit-bars` lists the rate-limit windows Claude Code has received and the Fable lookup result. `/limit-bars raw` shows the usage response (first 4000 characters).

## Network calls (disclosed)

- 5-hour and Weekly values come from Claude Code itself (the same values as the status line). No network call is made for them.
- Fable usage is read from `https://api.anthropic.com/api/oauth/usage`, the endpoint Claude Code's `/usage` uses. Claude Code attaches its own login to the request; the mod never sees the credential. It asks at startup, on `/limit-bars`, and when usage changes, at most once every 2 minutes. This endpoint is undocumented and may change.
- To turn this off, set `fetchUsage` to `false` (see below). The 5-hour and Weekly bars keep working.

## Configure

Options can be changed with `/config` inside Claude Code, or at install time with `--config key=value`:

| Option | Default | Values |
| --- | --- | --- |
| `barStyle` | `half` | `half` (▄▁), `line` (━─), `block` (█░) |
| `labelStyle` | `short` | `short` (5h / W / F), `long` (5時間 / Weekly / Fable) |
| `barWidth` | `8` | 4 to 40 characters |
| `layout` | `auto` | `auto`, `inline`, `stacked` |
| `fableWindow` | `fable` | Text that identifies the Fable window |
| `showFable` | `auto` | `auto`, `always`, `never` |
| `fetchUsage` | `true` | `false` stops the usage API lookup |
| `showModel` | `true` | `false` hides the model and effort |

Example:

```bash
claude plugin install limit-bars --marketplace solaris-gun/claudecode_limitusage_mods --config barStyle=line --config showModel=false
```

## Update

```bash
claude plugin marketplace update claudecode-limitusage-mods
claude plugin update limit-bars@claudecode-limitusage-mods
```

Restart Claude Code after updating.

## Uninstall

```bash
claude plugin uninstall limit-bars@claudecode-limitusage-mods
claude plugin marketplace remove claudecode-limitusage-mods
```

The second line removes the marketplace entry and is optional. Restart Claude Code; the bars are gone.

## Troubleshooting

- **Every bar shows `--%`**: Claude Code is using an API key, or no model response has arrived yet. Send one message and check again.
- **Fable stays at `--%`**: run `/limit-bars raw` and check the response. Set `showFable` to `never` to hide it.
- **`claude plugin` is not a command**: update Claude Code to a version with plugin support.
