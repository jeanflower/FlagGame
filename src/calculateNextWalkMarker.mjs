import { walkData } from './walkData.mjs'
import fs from 'fs';
import * as turf from '@turf/turf';

// Load your GeoJSON file
const geojsonFile = './LGHS_route.geojson';
const geojson = JSON.parse(fs.readFileSync(geojsonFile, 'utf8'));

// Calculate the next marker position
const paths = geojson.features.filter((f) => {
  return f.geometry.type === 'LineString';
});
if (paths.length !== 5) {
  console.error(`Expected 5 LineStrings in GeoJSON, found ${paths.length}`);
  process.exit(1);
}

console.log(`paths[0] length in miles ${turf.length(paths[0]) * 5/8}m`);
console.log(`paths[1] length in miles ${turf.length(paths[1]) * 5/8}m`);
console.log(`paths[2] length in miles ${turf.length(paths[2]) * 5/8}m`);
console.log(`paths[3] length in miles ${turf.length(paths[3]) * 5/8}m`);
console.log(`paths[4] length in miles ${turf.length(paths[4]) * 5/8}m`);

let totalLength = 0.0;
for (const p of paths) {
  //console.log(`Path length: ${turf.length(p)}km`);
  totalLength += turf.length(p);
}
console.log(`Total length: ${totalLength * 5/8}m`);

const reversedData = [...walkData].reverse()
let accumulatedDistFromStats = 0.0;
for (const d of reversedData) {
  accumulatedDistFromStats += d.combinedKm;
  //console.log(`accumulatedDistFromStats = ${accumulatedDistFromStats}km`);
  let path = paths[0];
  let alongPathDist = accumulatedDistFromStats;
  if(alongPathDist > turf.length(paths[0])) {
    // console.log(`we're beyond paths[0]`);
    path = paths[1];
    alongPathDist = alongPathDist - turf.length(paths[0]);
    // console.log(`we're beyond end of path[0] by ${alongPathDist}`);
  }
  if(alongPathDist > turf.length(paths[1])) {
    // console.log(`we're beyond paths[1]`);
    path = paths[2];
    alongPathDist = alongPathDist - turf.length(paths[1]);
    // console.log(`we're beyond end of path[1] by ${alongPathDist}`);
  }
  if(alongPathDist > turf.length(paths[2])) {
    // console.log(`we're beyond paths[2]`);
    path = paths[3];
    alongPathDist = alongPathDist - turf.length(paths[2]);
    // console.log(`we're beyond end of path[2] by ${alongPathDist}`);
  }
  if(alongPathDist > turf.length(paths[3])) {
    // console.log(`we're beyond paths[3]`);
    path = paths[4];
    alongPathDist = alongPathDist - turf.length(paths[3]);
    // console.log(`we're beyond end of path[3] by ${alongPathDist}`);
  }

  // console.log(`alongPathDist = ${alongPathDist}km`);
  const point = turf.along(path, alongPathDist, { units: 'kilometers' });
  // console.log(`point = ${JSON.stringify(point)}`);
  console.log(`${d.date} ` 
    +`${point.geometry.coordinates[1].toFixed(3)}, ${point.geometry.coordinates[0].toFixed(3)}`
    + ` after ${d.combinedKm}km = `
    +`${(d.combinedKm * 5/8).toFixed(2)}m, to ${accumulatedDistFromStats.toFixed(2)}km = `
    +`${(accumulatedDistFromStats * 5/8).toFixed(2)}m`
  );
};
