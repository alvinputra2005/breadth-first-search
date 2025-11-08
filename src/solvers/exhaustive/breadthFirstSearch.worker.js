/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost } from "../cost";

import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

const setDifference = (setA, setB) => {
  const ret = new Set(setA);
  setB.forEach(p => {
    ret.delete(p);
  });
  return ret;
};

const bfs = async (points) => {
  const start = points.shift();
  const pointsSet = new Set(points);

  const queue = [];
  queue.push({ path: [start], visited: new Set() });

  let bestCost = null;
  let bestPath = null;

  while (queue.length > 0) {
    const { path, visited } = queue.shift();

    // 1) overlay abu-abu (segment & edge)
    self.setEvaluatingPaths(
      () => ({
        paths: [
          { path: path.slice(0, Math.max(0, path.length - 1)), color: EVALUATING_SEGMENT_COLOR },
          { path: path.slice(Math.max(0, path.length - 2)), color: EVALUATING_PATH_COLOR }
        ]
      }),
      2
    );
    await self.sleep();

    // 2) tampilkan KM real-time (pakai path yang ditutup ke start)
    const closed = path.length > 1 ? [...path, path[0]] : path;
    self.setEvaluatingPath(
      () => ({ path: { path: closed, color: EVALUATING_SEGMENT_COLOR } }),
      pathCost(closed)
    );
    await self.sleep();

    // 3) hitung titik yang belum dikunjungi
    const taken = new Set(path.slice(1)); // semua titik dalam path sudah terpakai
    visited.forEach(v => taken.add(v));
    const available = setDifference(pointsSet, taken);

    if (available.size === 0) {
      const backToStart = [...path, path[0]];
      const cost = pathCost(backToStart);

      self.setEvaluatingPath(
        () => ({ path: { path: backToStart, color: EVALUATING_SEGMENT_COLOR } }),
        cost
      );
      await self.sleep();

      if (bestCost === null || cost < bestCost) {
        bestCost = cost;
        bestPath = backToStart;
        self.setBestPath(bestPath, bestCost);
      }
      continue;
    }

    // 4) enqueue semua cabang berikutnya
    for (const p of available) {
      const nextVisited = new Set(visited);
      nextVisited.add(p);

      const nextPath = path.slice();
      nextPath.push(p);

      queue.push({ path: nextPath, visited: nextVisited });
    }
  }

  return [bestCost, bestPath];
};

export default makeSolver(bfs);
