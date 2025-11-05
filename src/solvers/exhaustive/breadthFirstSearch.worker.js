/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost } from "../cost";
import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

const setDifference = (setA, setB) => {
  const ret = new Set(setA);
  setB.forEach(p => ret.delete(p));
  return ret;
};

const breadthFirstSearch = async (points) => {

  breadthFirstSearch.solverKey    = "breadthFirstSearch";
  breadthFirstSearch.friendlyName = "Breadth First Search";
  breadthFirstSearch.group        = "Exhaustive";


  const start = points.shift();           
  const remaining = new Set(points);      
  const queue = [{ path: [start], visited: new Set() }];

  let overallBestCost = null;
  let overallBestPath = null;

  while (queue.length) {
    const { path, visited } = queue.shift();

    const previewCost = pathCost([...path, path[0]]);

    self.setEvaluatingPaths(
      () => ({
        paths: [
          { path: path.slice(0, path.length - 1),               color: EVALUATING_SEGMENT_COLOR },
          { path: path.slice(path.length - 2, path.length + 1), color: EVALUATING_PATH_COLOR   }
        ],
        cost: previewCost
      }),
      2
    );
    await self.sleep();

    const available = setDifference(remaining, visited);

    if (available.size === 0) {
      const completeTour = [...path, path[0]];
      const cost = pathCost(completeTour);

      self.setEvaluatingPath(
        () => ({
          path: { path: completeTour, color: EVALUATING_SEGMENT_COLOR },
          cost
        })
      );
      await self.sleep();

      if (overallBestCost === null || cost < overallBestCost) {
        overallBestCost = cost;
        overallBestPath = completeTour;
        self.setBestPath(overallBestPath, overallBestCost);
      }
      continue;
    }

    for (const p of available) {
      const nextVisited = new Set(visited);
      nextVisited.add(p);
      const nextPath = [...path, p];

      self.setEvaluatingPath(
        () => ({
          path: {
            path: nextPath.slice(nextPath.length - 2, nextPath.length + 1),
            color: EVALUATING_PATH_COLOR
          },
          cost: pathCost([...nextPath, nextPath[0]])
        }),
        2
      );
      await self.sleep();

      queue.push({ path: nextPath, visited: nextVisited });

      await self.sleep();
    }
  }

  return [overallBestCost, overallBestPath];
};

breadthFirstSearch.solverKey    = "breadthFirstSearch";
breadthFirstSearch.friendlyName = "Breadth First Search";
breadthFirstSearch.group        = "Exhaustive";

makeSolver(breadthFirstSearch);
