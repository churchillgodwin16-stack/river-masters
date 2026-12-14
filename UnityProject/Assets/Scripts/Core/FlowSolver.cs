using System;
using System.Collections.Generic;
using UnityEngine;

namespace EchoWater.Core
{
    [Flags]
    public enum PipePort
    {
        None = 0,
        North = 1,
        East = 2,
        South = 4,
        West = 8,
        All = North | East | South | West
    }

    [Serializable]
    public sealed class PipeNode
    {
        public Vector2Int Cell;
        public PipePort OpenPorts;
        public PipePort EntryPorts = PipePort.All;
        public PipePort ExitPorts = PipePort.All;
        public bool IsSource;
        public bool IsGardenInlet;
        public bool IsMechanismOpen = true;
        [Min(0)] public int PressureCost;

        public bool HasPort(PipePort port) => (OpenPorts & port) != 0;
        public bool CanEnter(PipePort side) => (EntryPorts & side) != 0;
        public bool CanExit(PipePort side) => (ExitPorts & side) != 0;
    }

    public sealed class FlowResult
    {
        public readonly HashSet<Vector2Int> WetCells = new HashSet<Vector2Int>();
        public readonly HashSet<Vector2Int> LeakingCells = new HashSet<Vector2Int>();
        public bool ReachedGarden;
        public int RemainingPressure;
    }

    /// <summary>
    /// Deterministic graph solver. It validates physical port alignment, valve direction,
    /// mechanism state, and pressure. Rendering reads FlowResult; it never decides flow.
    /// </summary>
    public static class FlowSolver
    {
        private static readonly PipePort[] Directions =
        {
            PipePort.North, PipePort.East, PipePort.South, PipePort.West
        };

        public static FlowResult Evaluate(IReadOnlyList<PipeNode> nodes, int startingPressure)
        {
            if (nodes == null) throw new ArgumentNullException(nameof(nodes));

            var result = new FlowResult { RemainingPressure = Mathf.Max(0, startingPressure) };
            var byCell = new Dictionary<Vector2Int, PipeNode>();

            foreach (var node in nodes)
            {
                if (node == null) continue;
                byCell[node.Cell] = node;
            }

            PipeNode source = null;
            foreach (var node in nodes)
            {
                if (node != null && node.IsSource && node.IsMechanismOpen)
                {
                    source = node;
                    break;
                }
            }

            if (source == null || startingPressure <= 0) return result;

            var pressureAt = new Dictionary<Vector2Int, int>();
            var queue = new Queue<PipeNode>();
            pressureAt[source.Cell] = startingPressure;
            queue.Enqueue(source);

            while (queue.Count > 0)
            {
                var current = queue.Dequeue();
                int pressure = pressureAt[current.Cell];
                result.WetCells.Add(current.Cell);
                result.RemainingPressure = Mathf.Max(result.RemainingPressure, pressure);

                if (current.IsGardenInlet)
                {
                    result.ReachedGarden = true;
                    continue;
                }

                foreach (var direction in Directions)
                {
                    if (!current.HasPort(direction) || !current.CanExit(direction))
                        continue;

                    Vector2Int nextCell = current.Cell + Offset(direction);
                    PipePort enteringSide = Opposite(direction);

                    if (!byCell.TryGetValue(nextCell, out var next) ||
                        !next.IsMechanismOpen ||
                        !next.HasPort(enteringSide) ||
                        !next.CanEnter(enteringSide))
                    {
                        result.LeakingCells.Add(current.Cell);
                        continue;
                    }

                    int nextPressure = pressure - Mathf.Max(0, next.PressureCost);
                    if (nextPressure <= 0)
                    {
                        result.LeakingCells.Add(current.Cell);
                        continue;
                    }

                    if (pressureAt.TryGetValue(nextCell, out int previousPressure) &&
                        previousPressure >= nextPressure)
                        continue;

                    pressureAt[nextCell] = nextPressure;
                    queue.Enqueue(next);
                }
            }

            result.RemainingPressure = pressureAt.Count == 0
                ? 0
                : Mathf.Max(0, GetMinimumPressure(pressureAt));
            return result;
        }

        private static int GetMinimumPressure(Dictionary<Vector2Int, int> pressures)
        {
            int minimum = int.MaxValue;
            foreach (int pressure in pressures.Values)
                minimum = Math.Min(minimum, pressure);
            return minimum == int.MaxValue ? 0 : minimum;
        }

        private static Vector2Int Offset(PipePort direction)
        {
            switch (direction)
            {
                case PipePort.North: return Vector2Int.up;
                case PipePort.East: return Vector2Int.right;
                case PipePort.South: return Vector2Int.down;
                case PipePort.West: return Vector2Int.left;
                default: throw new ArgumentOutOfRangeException(nameof(direction));
            }
        }

        private static PipePort Opposite(PipePort direction)
        {
            switch (direction)
            {
                case PipePort.North: return PipePort.South;
                case PipePort.East: return PipePort.West;
                case PipePort.South: return PipePort.North;
                case PipePort.West: return PipePort.East;
                default: return PipePort.None;
            }
        }
    }
}
