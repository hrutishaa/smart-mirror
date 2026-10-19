#!/usr/bin/env bash
# Sets up the mirror on Raspberry Pi OS (Bookworm, desktop image).
# Run from the repo folder:  bash pi/setup.sh
# Options via env:  ROTATE=90|180|270|0   PORT=8080
set -euo pipefail

ROTATE="${ROTATE:-90}"
PORT="${PORT:-8080}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "Installing packages"
sudo apt-get update
sudo apt-get install -y curl git chromium-browser unclutter || sudo apt-get install -y curl git chromium unclutter
if ! command -v node >/dev/null || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "Building"
cd "$DIR"
npm ci
npm run build

echo "Installing web server service on port $PORT"
sudo tee /etc/systemd/system/smart-mirror.service >/dev/null <<UNIT
[Unit]
Description=Smart Mirror web server
After=network.target

[Service]
WorkingDirectory=$DIR
ExecStart=$(command -v npx) vite preview --host 127.0.0.1 --port $PORT --strictPort
Restart=always
User=$USER

[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now smart-mirror.service

echo "Setting up kiosk autostart"
CHROME="$(command -v chromium-browser || command -v chromium)"
cat > "$DIR/pi/kiosk.sh" <<KIOSK
#!/usr/bin/env bash
# Started by the desktop session. Waits for the server, then opens Chromium full screen.
until curl -s http://127.0.0.1:$PORT >/dev/null; do sleep 1; done
xset s off 2>/dev/null; xset -dpms 2>/dev/null; xset s noblank 2>/dev/null
unclutter -idle 1 >/dev/null 2>&1 &
exec $CHROME --kiosk --noerrdialogs --disable-infobars --incognito \\
  --use-fake-ui-for-media-stream --autoplay-policy=no-user-gesture-required \\
  --check-for-update-interval=31536000 http://127.0.0.1:$PORT
KIOSK
chmod +x "$DIR/pi/kiosk.sh"

# labwc (Wayland, Pi OS Bookworm late 2024 and newer)
mkdir -p ~/.config/labwc
touch ~/.config/labwc/autostart
grep -q kiosk.sh ~/.config/labwc/autostart || echo "$DIR/pi/kiosk.sh &" >> ~/.config/labwc/autostart
# wayfire (earlier Bookworm)
if [ -f ~/.config/wayfire.ini ] && ! grep -q kiosk.sh ~/.config/wayfire.ini; then
  printf '\n[autostart]\nmirror = %s/pi/kiosk.sh\n' "$DIR" >> ~/.config/wayfire.ini
fi
# X11 / LXDE
mkdir -p ~/.config/autostart
cat > ~/.config/autostart/smart-mirror.desktop <<DESK
[Desktop Entry]
Type=Application
Name=Smart Mirror
Exec=$DIR/pi/kiosk.sh
DESK

echo "Turning off screen blanking"
if command -v raspi-config >/dev/null; then sudo raspi-config nonint do_blanking 1 || true; fi

echo "Rotating screen by $ROTATE degrees"
case "$ROTATE" in
  90) T=90; X=right ;; 180) T=180; X=inverted ;; 270) T=270; X=left ;; *) T=normal; X=normal ;;
esac
OUT="$(wlr-randr 2>/dev/null | awk '/^[A-Z]/{print $1; exit}' || true)"
if [ -n "$OUT" ]; then
  grep -q wlr-randr ~/.config/labwc/autostart || sed -i "1i wlr-randr --output $OUT --transform $T" ~/.config/labwc/autostart
fi
mkdir -p ~/.config/autostart
cat > ~/.config/autostart/rotate.desktop <<DESK
[Desktop Entry]
Type=Application
Name=Rotate screen
Exec=sh -c "xrandr -o $X 2>/dev/null || true"
DESK

echo "Done. Reboot to start the mirror:  sudo reboot"
