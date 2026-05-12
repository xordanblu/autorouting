import { expect, test } from "bun:test"
import type { Obstacle } from "solver-utils"
import { IJumpAutorouter } from "../v2"
import { ObstacleList } from "../v2/lib/ObstacleList"

test("ijump-astar: routes a direct diagonal as one segment", () => {
  const input = {
    layerCount: 1,
    minTraceWidth: 0.1,
    bounds: { minX: -1, maxX: 3, minY: -1, maxY: 3 },
    obstacles: [],
    connections: [
      {
        name: "diagonal_trace",
        pointsToConnect: [
          { x: 0, y: 0, layer: "top" },
          { x: 2, y: 2, layer: "top" },
        ],
      },
    ],
  }

  const [result] = new IJumpAutorouter({ input }).solve()

  expect(result.solved).toBe(true)
  if (!result.solved) return
  expect(result.route.map(({ x, y }) => ({ x, y }))).toEqual([
    { x: 0, y: 0 },
    { x: 2, y: 2 },
  ])
})

test("ObstacleList detects diagonal ray intersections", () => {
  const obstacleList = new ObstacleList([
    {
      type: "rect",
      center: { x: 1, y: 1 },
      width: 0.5,
      height: 0.5,
      layers: ["top"],
      connectedTo: [],
    } as Obstacle,
  ])

  const collision = obstacleList.getDirectionCollisionInfo(
    { x: 0, y: 0 },
    { dx: 1, dy: 1 },
  )
  expect(collision.wallDistance).toBeCloseTo(0.75)
  expect(collision.obstacle?.center).toEqual({ x: 1, y: 1 })

  const miss = obstacleList.getDirectionCollisionInfo(
    { x: 0, y: 0 },
    { dx: 1, dy: -1 },
  )
  expect(miss.wallDistance).toBe(Infinity)
})
