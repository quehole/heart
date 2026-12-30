const CENTER_X = 240;
const CENTER_Y = 244;
const HEART_SCALE = 5.7;
const POINT_COUNT = 120;

function heartPoint(angle) {
  const sin = Math.sin(angle);
  const x = 16 * sin ** 3;
  const y =
    13 * Math.cos(angle) -
    5 * Math.cos(2 * angle) -
    2 * Math.cos(3 * angle) -
    Math.cos(4 * angle);

  return {
    x: CENTER_X + x * HEART_SCALE,
    y: CENTER_Y - y * HEART_SCALE,
  };
}

function flowerPoint(angle) {
  const petalAngle = angle - Math.PI / 2;
  const radius = 91 + 29 * Math.cos(5 * angle);

  return {
    x: CENTER_X + radius * Math.cos(petalAngle),
    y: CENTER_Y + radius * Math.sin(petalAngle),
  };
}

function smoothClosedPath(points) {
  const length = points.length;
  let path = 'M ' + points[0].x.toFixed(2) + ' ' + points[0].y.toFixed(2);

  for (let index = 0; index < length; index += 1) {
    const previous = points[(index - 1 + length) % length];
    const current = points[index];
    const next = points[(index + 1) % length];
    const afterNext = points[(index + 2) % length];

    const controlOne = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    };
    const controlTwo = {
      x: next.x - (afterNext.x - current.x) / 6,
      y: next.y - (afterNext.y - current.y) / 6,
    };

    path +=
      ' C ' + controlOne.x.toFixed(2) + ' ' + controlOne.y.toFixed(2) +
      ' ' + controlTwo.x.toFixed(2) + ' ' + controlTwo.y.toFixed(2) +
      ' ' + next.x.toFixed(2) + ' ' + next.y.toFixed(2);
  }

  return path + ' Z';
}

function createPoints(pointFactory) {
  return Array.from({ length: POINT_COUNT }, (_, index) =>
    pointFactory((index / POINT_COUNT) * Math.PI * 2),
  );
}

export const HEART_POINTS = createPoints(heartPoint);
export const FLOWER_POINTS = createPoints(flowerPoint);
export const HEART_PATH = smoothClosedPath(HEART_POINTS);
export const FLOWER_PATH = smoothClosedPath(FLOWER_POINTS);

export function interpolateShape(progress) {
  const amount = Math.max(0, Math.min(1, progress));
  const eased = amount * amount * (3 - 2 * amount);
  const points = HEART_POINTS.map((point, index) => {
    const target = FLOWER_POINTS[index];

    return {
      x: point.x + (target.x - point.x) * eased,
      y: point.y + (target.y - point.y) * eased,
    };
  });

  return smoothClosedPath(points);
}
