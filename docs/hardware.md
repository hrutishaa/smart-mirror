# Hardware

This is what I used, roughly. Anything close will work.

| Part | Notes |
| --- | --- |
| Raspberry Pi 4 (2 GB or more) or Pi 5 | Pi 5 is noticeably smoother with hand tracking on |
| Power supply | Official 5V 3A USB-C for the Pi 4, 5V 5A for the Pi 5 |
| microSD card, 16 GB or more | Raspberry Pi OS Bookworm with desktop |
| Monitor | An old 22 to 27 inch IPS panel. Strip the bezel and stand if you can, thinner is better |
| Two-way mirror | Acrylic is light and cheap, glass looks better. Around 70/30 reflect/transmit, cut to the monitor size plus the frame lip |
| USB webcam | Any UVC camera. Small board cameras fit the printed mount best |
| Frame | The printed one in `hardware/`, or a picture frame deep enough for the panel |
| HDMI cable, short | Micro HDMI on the Pi 4 and 5 |
| Power strip or a single cable setup | Some monitors have a USB port that can power a Pi 4 |

## Building it

The bright parts of the screen show through the mirror and black stays reflective, which is why the UI is
all white on black. Put the mirror coating facing the room, monitor directly behind it with no gap. Any light
leaking around the panel will show, so tape the edges with black tape.

Mount the camera at the top, looking through a small hole in the mirror coating or just above the glass.
Scratching the coating off works on acrylic film, otherwise keep the camera above the mirror edge.

## Printed frame

`hardware/frame.scad` is parametric. Measure the visible area of your panel and set `opening_w`,
`opening_h`, `mirror_t` and `panel_t`. Long rails get split in half automatically if they are longer than
`max_rail`. Export each part with:

```
openscad -o hardware/stl/rail_long.stl -D 'part="rail_long"' hardware/frame.scad
```

The STL files in `hardware/stl` are for a 345 x 600 mm opening (a 27 inch panel in portrait), 3 mm
mirror and 12 mm panel. You need two long rails, two short rails (four of each if they are split), four
corner clips, the camera mount and a few standoffs. PLA or PETG, 3 walls, 20 percent infill.

## Software on the Pi

```
git clone https://github.com/hrutishaa/smart-mirror.git
cd smart-mirror
ROTATE=90 bash pi/setup.sh
sudo reboot
```

ROTATE is 0, 90, 180 or 270 depending on how you mounted the monitor. The script installs Node and
Chromium, builds the app, runs it as a systemd service on port 8080, opens Chromium in kiosk mode at login
and turns off screen blanking. Run `bash pi/update.sh` later to pull changes and rebuild.

The browser gets camera access without a prompt because of `--use-fake-ui-for-media-stream`, and localhost
counts as a secure origin so getUserMedia works without https.
