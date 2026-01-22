# Pomodoro Timer for SwiftBar with Slack Integration

A real-time pomodoro timer that updates **every second** in your macOS menu bar, with automatic Slack status updates and DND.

## Features

- **Real-time countdown** - Updates every second (not possible with Raycast)
- **Slack status** - Automatically sets your status during focus sessions
- **Slack DND** - Enables Do Not Disturb during focus sessions
- **macOS notifications** - Alerts you when timers complete
- **Sound alerts** - Plays a sound when timers complete

## Installation

### 1. Install SwiftBar

```bash
brew install --cask swiftbar
```

Or download from [swiftbar.app](https://swiftbar.app)

### 2. Configure SwiftBar Plugin Folder

When you first launch SwiftBar, it will ask you to choose a plugins folder. Create one:

```bash
mkdir -p ~/SwiftBarPlugins
```

### 3. Copy the Plugin

```bash
cp pomodoro.1s.sh ~/SwiftBarPlugins/
```

The `.1s.` in the filename tells SwiftBar to refresh every 1 second.

### 4. Set Up Slack Integration

#### Create a Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click "Create New App" → "From scratch"
3. Name it "Pomodoro Timer" and select your workspace
4. Go to "OAuth & Permissions"
5. Add these scopes under "User Token Scopes":
   - `users.profile:write` - to update your status
   - `dnd:write` - to enable Do Not Disturb
6. Click "Install to Workspace" and authorize
7. Copy the "User OAuth Token" (starts with `xoxp-`)

#### Configure the Token

Add to your `~/.zshrc` or `~/.bashrc`:

```bash
export SLACK_TOKEN="xoxp-your-token-here"
```

Then restart SwiftBar or run:

```bash
source ~/.zshrc
```

**Note:** SwiftBar needs to read environment variables. You may need to launch SwiftBar from terminal the first time:

```bash
open -a SwiftBar
```

Or add the token directly in the script by editing the `SLACK_TOKEN` line.

## Usage

Click the 🍅 tomato icon in your menu bar to:

- **Start Focus** - 25 minute focus session (updates Slack)
- **Start Short Break** - 5 minute break
- **Start Long Break** - 15 minute break
- **Stop Timer** - Cancel current timer (clears Slack status)

## Customization

Edit `pomodoro.1s.sh` to change:

```bash
FOCUS_DURATION=25          # Focus session length in minutes
SHORT_BREAK_DURATION=5     # Short break length
LONG_BREAK_DURATION=15     # Long break length

FOCUS_STATUS_TEXT="Focusing"    # Slack status text
FOCUS_STATUS_EMOJI=":dart:"     # Slack status emoji
```

## Troubleshooting

### Timer not updating?
Make sure the filename contains `.1s.` (e.g., `pomodoro.1s.sh`)

### Slack not working?
1. Check your token is set: `echo $SLACK_TOKEN`
2. Verify the token has correct scopes
3. Try adding the token directly to the script

### SwiftBar not seeing env variables?
Launch SwiftBar from terminal: `open -a SwiftBar`

## Uninstall

```bash
rm ~/SwiftBarPlugins/pomodoro.1s.sh
rm ~/.pomodoro_state
```
