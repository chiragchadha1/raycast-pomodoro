# 🍅 Pomodoro Timer for Raycast

A Pomodoro timer that lives in your menu bar with optional Slack integration for automatic status updates and Do Not Disturb.

![Pomodoro Timer](assets/extension-icon.png)

## Features

- **Menu Bar Timer** - Always visible countdown in your macOS menu bar
- **Customizable Intervals** - Configure focus, short break, and long break durations
- **Slack Integration** (Optional)
  - Automatically update your Slack status during focus sessions
  - Enable Do Not Disturb to silence notifications
  - Status clears automatically when timer ends
- **Sound Notifications** - Audio alerts when timers complete
- **Session Tracking** - Track completed focus sessions

## Installation

### From Raycast Store

*Coming soon*

### Manual Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/chiragchadha1/raycast-pomodoro.git
   cd raycast-pomodoro
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development mode:
   ```bash
   npm run dev
   ```

4. The extension will appear in Raycast

## Usage

### Menu Bar

Click the timer icon in your menu bar to:
- Start a Focus session (default: 25 min)
- Start a Short Break (default: 5 min)
- Start a Long Break (default: 15 min)
- Stop the current timer
- View Slack connection status
- Access Preferences

### Raycast Commands

You can also trigger timers directly from Raycast:
- `Start Focus Session`
- `Start Short Break`
- `Start Long Break`
- `Stop Timer`

## Configuration

Open Preferences (from the menu bar dropdown or Raycast Settings > Extensions > Pomodoro Timer):

| Setting | Default | Description |
|---------|---------|-------------|
| Focus Duration | 25 min | Length of focus sessions |
| Short Break Duration | 5 min | Length of short breaks |
| Long Break Duration | 15 min | Length of long breaks |
| Sessions Before Long Break | 4 | Focus sessions before suggesting a long break |
| Slack Status Text | "Focusing" | Status message shown on Slack |
| Slack Status Emoji | :dart: | Emoji shown on Slack |
| Enable Sounds | ✓ | Play sounds when timers complete |
| Update Slack Status | ✓ | Update Slack status during focus |
| Enable Slack DND | ✓ | Enable Slack Do Not Disturb during focus |
| Slack User Token | - | Your Slack API token (see below) |

## Slack Integration Setup

Slack integration is **optional**. The timer works perfectly without it.

To enable Slack status updates and DND:

### Step 1: Create a Slack App

1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Click **Create New App** → **From scratch**
3. Name it (e.g., "Pomodoro Timer") and select your workspace
4. Click **Create App**

### Step 2: Add Permissions

1. In your app settings, go to **OAuth & Permissions**
2. Scroll to **User Token Scopes**
3. Add these scopes:
   - `users.profile:write` - Update your status
   - `dnd:write` - Control Do Not Disturb

### Step 3: Install & Get Token

1. Scroll up and click **Install to Workspace**
2. Authorize the app
3. Copy the **User OAuth Token** (starts with `xoxp-`)

### Step 4: Configure in Raycast

1. Open Pomodoro Timer preferences in Raycast
2. Paste your token in the **Slack User Token** field
3. Done! Your Slack status will now update during focus sessions

> **Note:** This creates a personal app that only affects your own Slack account. No workspace admin approval is typically required for personal apps with user token scopes.

## How It Works

### Timer Display

- **Idle:** Shows a clock icon
- **Focus:** Shows ⚡ with remaining minutes (e.g., "⚡ 24m")
- **Break:** Shows ☕ with remaining minutes

The menu bar shows minutes only (updates every ~10 seconds due to Raycast limitations). Click to see the exact time remaining in MM:SS format.

### Slack Behavior

When you start a **Focus** session:
1. Your Slack status is set to your configured text/emoji
2. Status expiration is set to when the timer ends
3. Do Not Disturb is enabled for the session duration

When the timer **completes** or you **stop** it:
1. Your Slack status is cleared
2. Do Not Disturb is disabled

Break sessions do **not** update Slack (you probably want to be reachable during breaks).

## Development

```bash
# Install dependencies
npm install

# Start development mode (hot reload)
npm run dev

# Build for production
npm run build

# Lint and format
npm run lint
npm run fix-lint
```

### Project Structure

```
src/
├── menu-bar.tsx          # Menu bar UI
├── start-focus.tsx       # Start focus command
├── start-short-break.tsx # Start short break command
├── start-long-break.tsx  # Start long break command
├── stop-timer.tsx        # Stop timer command
├── types.ts              # TypeScript types
└── lib/
    ├── timer.ts          # Timer logic & persistence
    ├── slack.ts          # Slack API client
    ├── oauth.ts          # Token management
    └── sounds.ts         # Sound notifications
```

## Limitations

- **Menu bar updates every ~10 seconds** - This is a Raycast platform limitation. The exact time is always shown when you click the menu.
- **Slack requires manual token setup** - Due to OAuth complexity, users need to create their own Slack app for now.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- Built with [Raycast API](https://developers.raycast.com/)
- Inspired by the Pomodoro Technique® by Francesco Cirillo
