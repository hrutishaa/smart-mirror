// Smart Mirror frame and camera mount.
// All sizes in mm. Set the panel and mirror sizes for your monitor, then
// render one part at a time with the `part` variable.
//
// The frame is split into four corner-joined rails so it fits on a normal
// print bed. Each rail has a rebate on the back that holds the mirror pane
// and the monitor panel stacked behind it.
//
// openscad -o stl/rail_long.stl -D 'part="rail_long"' frame.scad

part = "preview"; // preview, rail_long, rail_short, corner_clip, camera_mount, standoff

// Visible opening and stack
opening_w = 345;      // width of the visible area
opening_h = 600;      // height of the visible area (portrait)
mirror_t = 3;         // two-way acrylic or glass thickness
panel_t = 12;         // monitor panel thickness without stand
lip = 8;              // how far the frame overlaps the mirror on the front

// Profile
face_w = 22;          // front face width of the rail
depth = mirror_t + panel_t + 6;
wall = 3;
max_rail = 220;       // longest piece your printer can do

// Camera
cam_w = 32;           // board or USB camera body width
cam_h = 32;
cam_t = 8;
cam_lens_d = 14;

$fn = 48;

// Cross-section of a rail, front face at y = 0
module profile() {
  difference() {
    square([face_w, depth]);
    // rebate for mirror and panel
    translate([lip, wall]) square([face_w, depth]);
  }
}

// One straight rail with 45 degree mitred ends
module rail(len) {
  difference() {
    rotate([90, 0, 90]) linear_extrude(len) profile();
    // mitres
    translate([0, 0, -1]) rotate([0, 0, 45]) translate([-50, 0, 0]) cube([100, 100, depth + 2]);
    translate([len, 0, -1]) rotate([0, 0, -45]) translate([-50, 0, 0]) cube([100, 100, depth + 2]);
    // screw holes for corner clips on the back
    for (x = [face_w + 10, len - face_w - 10])
      translate([x, face_w / 2 - 4, depth - 6]) cylinder(d = 2.8, h = 10);
  }
}

// Rails are split in two if longer than the bed allows
function seg(total) = total > max_rail ? total / 2 : total;

module rail_long() rail(seg(opening_h + 2 * (face_w - lip)));
module rail_short() rail(seg(opening_w + 2 * (face_w - lip)));

// L shaped plate screwed across each joint on the back
module corner_clip() {
  difference() {
    linear_extrude(3) polygon([[0, 0], [50, 0], [50, 14], [14, 14], [14, 50], [0, 50]]);
    for (p = [[40, 7], [7, 40], [25, 7], [7, 25]]) translate([p[0], p[1], -1]) cylinder(d = 3.2, h = 5);
  }
}

// Clips on the top rail and holds a small USB camera looking through a hole.
module camera_mount() {
  hook = depth + 2 * wall;
  difference() {
    union() {
      // box around the camera
      cube([cam_w + 2 * wall, cam_t + 2 * wall, cam_h + 2 * wall]);
      // hook that hangs over the rail
      translate([0, -face_w - wall, cam_h + 2 * wall - wall]) cube([cam_w + 2 * wall, face_w + 2 * wall, wall]);
      translate([0, -face_w - wall, cam_h + 2 * wall - hook]) cube([cam_w + 2 * wall, wall, hook]);
    }
    translate([wall, wall, wall]) cube([cam_w, cam_t, cam_h + 10]);
    // lens hole
    translate([wall + cam_w / 2, cam_t + wall - 1, wall + cam_h / 2]) rotate([-90, 0, 0]) cylinder(d = cam_lens_d, h = 10);
    // cable slot
    translate([wall + cam_w / 2 - 5, -1, -1]) cube([10, wall + 2, wall + 2]);
  }
}

// Spacer that keeps the panel pressed against the mirror
module standoff() {
  difference() {
    cylinder(d = 12, h = panel_t);
    translate([0, 0, -1]) cylinder(d = 3.2, h = panel_t + 2);
  }
}

module preview() {
  W = opening_w + 2 * (face_w - lip);
  H = opening_h + 2 * (face_w - lip);
  color("white") {
    rail(W);
    translate([W, H, 0]) rotate([0, 0, 180]) rail(W);
    translate([W, 0, 0]) rotate([0, 0, 90]) rail(H);
    translate([0, H, 0]) rotate([0, 0, -90]) rail(H);
  }
  color("gray", 0.4) translate([face_w - lip, face_w - lip, wall]) cube([opening_w + 2 * lip, opening_h + 2 * lip, mirror_t]);
}

if (part == "preview") preview();
if (part == "rail_long") rail_long();
if (part == "rail_short") rail_short();
if (part == "corner_clip") corner_clip();
if (part == "camera_mount") camera_mount();
if (part == "standoff") standoff();
