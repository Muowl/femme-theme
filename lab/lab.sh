#!/usr/bin/env bash
# Femme visual lab: an isolated Linux VS Code running on a virtual display (Xvfb) in WSL.
# It never touches the Windows VS Code or the WSL PATH (`code` still opens the Windows one).
#
# Run from Windows:   wsl -e bash lab/lab.sh <command>
# First time:         lab.sh install                        (downloads and extracts VS Code into ~/.femme-lab)
#                     wsl -u root -e bash lab/lab.sh deps   (system dependencies, as root)
set -u
PROJ="$(cd "$(dirname "$(readlink -f "$0")")/.." && pwd)"
LAB="$HOME/.femme-lab"
CODE="$LAB/pkg/usr/share/code/code"
CLI="$LAB/pkg/usr/share/code/bin/code"
SAMPLES="$PROJ/lab/samples"
SHOTS="$PROJ/lab/shots"
export DISPLAY=:99 DONT_PROMPT_WSL_INSTALL=1
unset WAYLAND_DISPLAY
W=1600 H=1000
COMMON=(--user-data-dir "$LAB/profile" --extensions-dir "$LAB/ext")
DEB_URL="https://update.code.visualstudio.com/latest/linux-deb-x64/stable"

win() { xdotool search --onlyvisible --class code 2>/dev/null | tail -1; }
git_() { git -c user.name=femme -c user.email=femme@bar.local "$@"; }

case "${1:-}" in
  install)
    mkdir -p "$LAB" && cd "$LAB"
    curl -sSL -o code.deb "$DEB_URL" && rm -rf pkg && dpkg-deb -x code.deb pkg
    "$CODE" --version | head -1
    ;;
  deps) # run as root
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq
    apt-get satisfy -y -qq "$(dpkg-deb -f /home/*/.femme-lab/code.deb Depends | head -1)"
    apt-get install -y -qq --no-install-recommends xvfb xdotool imagemagick dbus-x11 fonts-dejavu-core fonts-jetbrains-mono
    ;;
  setup) # sample workspace with a dirty git state (M, U, D) + a clean profile
    rm -rf "$LAB/ws" "$LAB/profile"
    cp -r "$SAMPLES/ws" "$LAB/ws"
    mkdir -p "$LAB/profile/User" "$LAB/ext" "$SHOTS"
    cp "$SAMPLES/settings.json" "$LAB/profile/User/settings.json"
    cd "$LAB/ws" && git init -q -b main && git_ add -A && git_ commit -qm "open the bar" && git_ commit -q --allow-empty -m "triple round"
    sed -i 's|const MAX_SHOTS = 3;|const MAX_SHOTS = 3; // triple|' src/bar.tsx
    sed -i 's/120ms/160ms/' styles.css
    rm old-recipe.txt
    printf 'export const absinthe = "green";\n' > src/new-drink.ts
    echo "setup ok"
    ;;
  vsix) # installs a packaged build into the lab profile: lab.sh vsix FILE
    "$CLI" "${COMMON[@]}" --install-extension "$2" --force ;;
  start) # `start` loads the source folder; `start packaged` uses the build installed with `vsix`
    pgrep -f "Xvfb :99" >/dev/null || { setsid -f Xvfb :99 -screen 0 ${W}x${H}x24 -nolisten tcp >/dev/null 2>&1; sleep 1; }
    DEV=(--extensionDevelopmentPath="$PROJ/vscode"); [ "${2:-}" = packaged ] && DEV=()
    setsid -f "$CODE" "${COMMON[@]}" "${DEV[@]}" \
      --disable-gpu --password-store=basic --ozone-platform=x11 --no-sandbox \
      --disable-workspace-trust "$LAB/ws" "$LAB/ws/src/bar.tsx" >"$LAB/code.log" 2>&1
    for _ in $(seq 1 60); do [ -n "$(win)" ] && break; sleep 1; done
    sleep 2
    id="$(win)"; [ -z "$id" ] && { echo "window did not show up"; tail -20 "$LAB/code.log"; exit 1; }
    xdotool windowmove "$id" 0 0 windowsize "$id" $W $H
    echo "window $id"
    ;;
  open)  shift; "$CLI" "${COMMON[@]}" -r "$@" >/dev/null 2>&1 ;;
  key)   shift; xdotool mousemove 800 500; xdotool key --clearmodifiers --delay 120 "$@" ;;
  type)  shift; xdotool mousemove 800 500; xdotool type --delay 25 "$1" ;;
  click) shift; xdotool mousemove "$1" "$2" click 1 ;;
  shot)  mkdir -p "$SHOTS"; import -window root "$SHOTS/$2.png" && echo "$SHOTS/$2.png" ;;
  theme) sed -i "s/\"workbench.colorTheme\": \"[^\"]*\"/\"workbench.colorTheme\": \"$2\"/" "$LAB/profile/User/settings.json" ;;
  inspect) # opens the scope inspector at the cursor position
    xdotool mousemove 800 500; xdotool key ctrl+shift+p; sleep 0.8
    xdotool type --delay 25 "Inspect Editor Tokens"; sleep 1; xdotool key Return ;;
  tour) # captures the reference screens in the current theme: lab.sh tour <prefix>
    p="${2:-tour}"
    for f in src/bar.tsx langs/bar.c langs/bar.cpp langs/Bartender.cs langs/bar.go langs/Bartender.java langs/deception.ts styles.css reflux.py main.rs notes.md palette.json; do
      "$0" open "$LAB/ws/$f"; sleep 3; xdotool key ctrl+Home; sleep 0.3
      "$0" shot "$p-$(basename "$f")" >/dev/null
    done
    echo "screenshots in $SHOTS"
    ;;
  stop) pkill -f "$LAB/pkg"; pkill -f "Xvfb :99"; echo stopped ;;
  *) echo "usage: lab.sh install|deps|setup|vsix FILE|start [packaged]|open FILE|key K|type T|click X Y|shot NAME|theme NAME|inspect|tour PREFIX|stop" ;;
esac
