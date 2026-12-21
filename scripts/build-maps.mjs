// Builds the coastlines, lakes and rivers behind the quiz's map questions
// (app/utils/quiz/map-shapes.json) and the story page (app/utils/story/story-maps.json).
// Only needed again if the map views change. Run: node scripts/build-maps.mjs
//
// Source: Natural Earth 1:10m (public domain, naturalearthdata.com), read straight from
// https://github.com/nvkelso/natural-earth-vector

import { writeFileSync } from 'node:fs';

const WIDTH = 800;
const quizViews = {
  'holy-land': { west: 33.7, east: 36.9, south: 30.4, north: 33.85, width: 480 },
  'aegean': { west: 19, east: 37.6, south: 33.4, north: 42, width: WIDTH },
  'near-east': { west: 11, east: 50, south: 27, north: 43, width: WIDTH },
};
/** The story's maps all share one shape, so the page does not jump when the map changes. */
const storyViews = {
  'sinai': { west: 28.5, east: 38, south: 27.6, north: 33.49, width: WIDTH },
  'judah': { west: 34.35, east: 36.65, south: 31.1, north: 32.506, width: WIDTH },
  'galilee': { west: 34.2, east: 36.9, south: 32.1, north: 33.732, width: WIDTH },
  'near-east': { west: 29, east: 50, south: 27.9, north: 40.47, width: WIDTH },
  'mediterranean': { west: 10.5, east: 38, south: 29.4, north: 45.14, width: WIDTH },
  'europe': { west: -3, east: 25, south: 41, north: 54.56, width: WIDTH },
};
// Modern reservoirs are left out: they did not exist in Bible times.
const LAKES = new Set(['Sea of Galilee', 'Dead Sea', 'Lake Van', 'Lake Urmia', 'Lake Tuz', 'Eğirdir', 'Beyşehir']);
const RIVERS = new Set(['Jordan', 'Nile', 'Damietta Branch', 'Rosetta Branch', 'Euphrates', 'Firat', 'Tigris', 'Dicle', 'Shatt al Arab']);
const MARGIN = 8;
const TOLERANCE = 0.8;
const MIN_AREA = 8;

const SOURCE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
const load = async name => {
  const response = await fetch(`${SOURCE}/${name}.geojson`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return (await response.json()).features.filter(f => f.geometry?.coordinates.length);
};

function simplify(points) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const length = Math.hypot(bx - ax, by - ay);
  let farthest = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const distance = length === 0 ? Math.hypot(x - ax, y - ay) : Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length;
    if (distance > farthest) [farthest, index] = [distance, i];
  }
  if (farthest <= TOLERANCE) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1)).slice(0, -1), ...simplify(points.slice(index))];
}

/** Sutherland-Hodgman clip against the view, plus a margin that hides the cut edges. */
function clip(points, width, height) {
  const edges = [
    [p => p[0] >= -MARGIN, 0, -MARGIN], [p => p[0] <= width + MARGIN, 0, width + MARGIN],
    [p => p[1] >= -MARGIN, 1, -MARGIN], [p => p[1] <= height + MARGIN, 1, height + MARGIN],
  ];
  return edges.reduce((ring, [inside, axis, limit]) => ring.flatMap((point, i) => {
    const previous = ring[(i + ring.length - 1) % ring.length];
    const crossing = () => {
      const t = (limit - previous[axis]) / (point[axis] - previous[axis]);
      return [previous[0] + t * (point[0] - previous[0]), previous[1] + t * (point[1] - previous[1])];
    };
    if (inside(point)) return inside(previous) ? [point] : [crossing(), point];
    return inside(previous) ? [crossing()] : [];
  }), points);
}

const area = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nx, ny] = ring[(i + 1) % ring.length];
  return sum + x * ny - nx * y;
}, 0)) / 2;
const toPath = (points, close) => `M${points.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;
const polygons = feature => (feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates);

const [land, allLakes, allRivers] = await Promise.all(['ne_10m_land', 'ne_10m_lakes', 'ne_10m_rivers_lake_centerlines'].map(load));
const lakes = allLakes.filter(f => LAKES.has(f.properties.name));
const rivers = allRivers.filter(f => RIVERS.has(f.properties.name));

function build(views, file) {
  const output = {};
  for (const [id, { west, east, south, north, width }] of Object.entries(views)) {
    const scale = width / (east - west);
    const stretch = 1 / Math.cos(((south + north) / 2) * (Math.PI / 180));
    const height = Math.round((north - south) * scale * stretch);
    const project = ([lon, lat]) => [(lon - west) * scale, (north - lat) * scale * stretch];
    const fill = features => features.flatMap(polygons).flat()
      .map(ring => clip(ring.map(project), width, height))
      .filter(ring => ring.length > 2 && area(ring) >= MIN_AREA)
      // Split the ring so that simplifying has two distinct ends to work between.
      .map(ring => {
        const middle = Math.floor(ring.length / 2);
        return [...simplify(ring.slice(0, middle + 1)).slice(0, -1), ...simplify([...ring.slice(middle), ring[0]]).slice(0, -1)];
      })
      .filter(ring => ring.length > 2)
      .map(ring => toPath(ring, true)).join('');
    const inView = ([x, y]) => x >= -MARGIN && x <= width + MARGIN && y >= -MARGIN && y <= height + MARGIN;
    const lines = rivers
      .flatMap(f => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates))
      .flatMap(line => {
        const runs = [[]];
        for (const point of line.map(project)) {
          if (inView(point)) runs[runs.length - 1].push(point);
          else if (runs[runs.length - 1].length > 0) runs.push([]);
        }
        return runs.filter(run => run.length > 1);
      })
      .map(run => toPath(simplify(run), false)).join('');
    output[id] = { west, north, scale, stretch: +stretch.toFixed(5), width, height, land: fill(land), lakes: fill(lakes), rivers: lines };
  }
  writeFileSync(new URL(file, import.meta.url), `${JSON.stringify(output, null, 1)}\n`);
  for (const [id, view] of Object.entries(output)) console.log(id, view.width, view.height, view.land.length, view.lakes.length, view.rivers.length);
}

build(quizViews, '../app/utils/quiz/map-shapes.json');
build(storyViews, '../app/utils/story/story-maps.json');
