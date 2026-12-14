using UnityEngine;

namespace EchoWater.Core
{
    public static class PipePortRotation
    {
        /// <summary>Rotates a port mask clockwise by 90-degree steps.</summary>
        public static PipePort RotateClockwise(PipePort ports, int quarterTurns)
        {
            int turns = ((quarterTurns % 4) + 4) % 4;
            for (int i = 0; i < turns; i++)
            {
                PipePort rotated = PipePort.None;
                if ((ports & PipePort.North) != 0) rotated |= PipePort.East;
                if ((ports & PipePort.East) != 0) rotated |= PipePort.South;
                if ((ports & PipePort.South) != 0) rotated |= PipePort.West;
                if ((ports & PipePort.West) != 0) rotated |= PipePort.North;
                ports = rotated;
            }
            return ports;
        }

        public static PipePort RotateCounterClockwise(PipePort ports, int quarterTurns)
        {
            return RotateClockwise(ports, -quarterTurns);
        }
    }
}
