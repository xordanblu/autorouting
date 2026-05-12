import type { Obstacle } from "autorouting-dataset/lib/types"

interface PointWithLayer {
  x: number
  y: number
  layer: string
}

const isCloseTo = (a: number, b: number) => Math.abs(a - b) < 0.0001

export const getObstaclesFromRoute = (
  route: PointWithLayer[],
  source_trace_id: string,
  { viaDiameter = 0.5 }: { viaDiameter?: number } = {},
): Obstacle[] => {
  const obstacles: Obstacle[] = []
  for (let i = 0; i < route.length - 1; i++) {
    const [start, end] = [route[i], route[i + 1]]
    const prev = i - 1 >= 0 ? route[i - 1] : null

    const isHorz = isCloseTo(start.y, end.y)
    const isVert = isCloseTo(start.x, end.x)

    if (!isHorz && !isVert) {
      const segmentLength = Math.sqrt(
        (start.x - end.x) ** 2 + (start.y - end.y) ** 2,
      )
      const steps = Math.max(1, Math.ceil(segmentLength / 0.1))
      for (let step = 0; step < steps; step++) {
        const t = (step + 0.5) / steps
        obstacles.push({
          type: "rect",
          layers: [start.layer],
          center: {
            x: start.x + (end.x - start.x) * t,
            y: start.y + (end.y - start.y) * t,
          },
          width: 0.1,
          height: 0.1,
          connectedTo: [source_trace_id],
        })
      }
    } else {
      obstacles.push({
        type: "rect",
        layers: [start.layer],
        center: {
          x: (start.x + end.x) / 2,
          y: (start.y + end.y) / 2,
        },
        width: isHorz ? Math.abs(start.x - end.x) : 0.1, // TODO use route width
        height: isVert ? Math.abs(start.y - end.y) : 0.1, // TODO use route width
        connectedTo: [source_trace_id],
      })
    }

    if (prev && prev.layer === start.layer && start.layer !== end.layer) {
      const via: Obstacle = {
        type: "rect",
        layers: [start.layer, end.layer],
        center: {
          x: start.x,
          y: start.y,
        },
        connectedTo: [source_trace_id],
        width: viaDiameter,
        height: viaDiameter,
      }
      obstacles.push(via)
    }
  }
  return obstacles
}
