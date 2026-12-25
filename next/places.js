// Where the big things stand, in metres: shared by the page (src.js) and the worker that builds the city (city.js)
import { Vector3 } from 'three';

// A start gantry across the real Queen Street
export const DIR = new Vector3(45 - 120, 0, 931 - 698).normalize(), GATE = new Vector3(80, 9, 837);
export const TOWER = new Vector3(-161.8, 2, 661.9);
export const LOGO = new Vector3(70, 0, -660), LK = 1180 / 336;
const tx = (x) => LOGO.x - (x - 168) * LK, tz = (y) => LOGO.z - (y - 62) * LK;
// The ring round the T is the beacon
export const RING = new Vector3(tx(305.8), 3, tz(31.1)), RR = 30.6 * LK;
export const VDIR = new Vector3(26 - 57, 0, 1223 - 1134).normalize(), VGATE = new Vector3(-45, 6.4, 1188);
export const SW = 200, SK = SW / 330, SGATE = new Vector3(-282, 122, 690);
