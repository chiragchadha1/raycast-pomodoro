#!/bin/bash

# Pomodoro Timer Display for SwiftBar/xbar
# Works with Raycast Pomodoro extension - shares state via ~/.pomodoro_state
# The .1s. in the filename means it updates every 1 second
#
# Use Raycast commands to start/stop timers (handles Slack integration)
# Or use the menu items below to start/stop directly

# ============== CONFIGURATION ==============
# Timer durations in minutes (must match Raycast preferences)
FOCUS_DURATION=25
SHORT_BREAK_DURATION=5
LONG_BREAK_DURATION=15

# State file location (shared with Raycast)
STATE_FILE="$HOME/.pomodoro_state"

# ============== FUNCTIONS ==============

send_notification() {
    local title="$1"
    local message="$2"
    osascript -e "display notification \"$message\" with title \"$title\" sound name \"Glass\""
}

format_time() {
    local seconds="$1"
    local mins=$((seconds / 60))
    local secs=$((seconds % 60))
    printf "%02d:%02d" "$mins" "$secs"
}

start_timer() {
    local type="$1"
    local duration="$2"
    local end_time=$(($(date +%s) + duration * 60))
    echo "$type|$end_time|$duration" > "$STATE_FILE"
}

stop_timer() {
    rm -f "$STATE_FILE"
}

complete_timer() {
    local type="$1"
    rm -f "$STATE_FILE"

    if [[ "$type" == "focus" ]]; then
        send_notification "Focus Complete" "Time for a break!"
    else
        send_notification "Break Complete" "Ready to focus?"
    fi
}

get_timer_state() {
    if [[ ! -f "$STATE_FILE" ]]; then
        echo "idle|0|0"
        return
    fi
    cat "$STATE_FILE"
}

open_raycast_command() {
    local cmd="$1"
    open "raycast://extensions/raycast/pomodoro-slack/$cmd"
}

# ============== HANDLE ACTIONS ==============

case "$1" in
    start_focus)
        start_timer "focus" "$FOCUS_DURATION"
        exit 0
        ;;
    start_short_break)
        start_timer "short_break" "$SHORT_BREAK_DURATION"
        exit 0
        ;;
    start_long_break)
        start_timer "long_break" "$LONG_BREAK_DURATION"
        exit 0
        ;;
    stop)
        stop_timer
        exit 0
        ;;
    raycast_focus)
        open_raycast_command "start-focus"
        exit 0
        ;;
    raycast_short)
        open_raycast_command "start-short-break"
        exit 0
        ;;
    raycast_long)
        open_raycast_command "start-long-break"
        exit 0
        ;;
    raycast_stop)
        open_raycast_command "stop-timer"
        exit 0
        ;;
esac

# ============== RENDER MENU BAR ==============

IFS='|' read -r type end_time duration <<< "$(get_timer_state)"

if [[ "$type" == "idle" ]] || [[ -z "$end_time" ]]; then
    # No active timer - show idle state
    echo "🍅"
    echo "---"
    echo "Start via Raycast (with Slack)"
    echo "-- Focus ($FOCUS_DURATION min) | bash='$0' param1=raycast_focus terminal=false"
    echo "-- Short Break ($SHORT_BREAK_DURATION min) | bash='$0' param1=raycast_short terminal=false"
    echo "-- Long Break ($LONG_BREAK_DURATION min) | bash='$0' param1=raycast_long terminal=false"
    echo "---"
    echo "Quick Start (no Slack)"
    echo "-- Focus ($FOCUS_DURATION min) | bash='$0' param1=start_focus terminal=false refresh=true"
    echo "-- Short Break ($SHORT_BREAK_DURATION min) | bash='$0' param1=start_short_break terminal=false refresh=true"
    echo "-- Long Break ($LONG_BREAK_DURATION min) | bash='$0' param1=start_long_break terminal=false refresh=true"
else
    # Timer is running
    current_time=$(date +%s)
    remaining=$((end_time - current_time))

    if [[ $remaining -le 0 ]]; then
        # Timer completed
        complete_timer "$type"
        echo "🍅"
        echo "---"
        echo "Timer Complete!"
        echo "---"
        echo "Start via Raycast (with Slack)"
        echo "-- Focus ($FOCUS_DURATION min) | bash='$0' param1=raycast_focus terminal=false"
        echo "-- Short Break ($SHORT_BREAK_DURATION min) | bash='$0' param1=raycast_short terminal=false"
        echo "-- Long Break ($LONG_BREAK_DURATION min) | bash='$0' param1=raycast_long terminal=false"
    else
        # Timer still running
        time_display=$(format_time "$remaining")

        case "$type" in
            focus)
                echo "⚡ $time_display | color=#e74c3c"
                label="Focus"
                ;;
            short_break)
                echo "☕ $time_display | color=#27ae60"
                label="Short Break"
                ;;
            long_break)
                echo "🌴 $time_display | color=#27ae60"
                label="Long Break"
                ;;
        esac

        echo "---"
        echo "$label - $time_display remaining"
        echo "---"
        echo "Stop (via Raycast) | bash='$0' param1=raycast_stop terminal=false color=red"
        echo "Stop (quick) | bash='$0' param1=stop terminal=false refresh=true color=orange"
    fi
fi
