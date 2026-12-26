import React, { useEffect, useRef } from 'react';
import type { PoseLandmarkPoint } from '../../types/pose';
import { LANDMARKS, SKELETON_CONNECTIONS, getVisibility } from '../../services/pose/geometry';

interface PoseCanvasOverlayProps {
  landmarks: PoseLandmarkPoint[] | null;
  width: number;
  height: number;
  mirrored?: boolean;
  kneeAngle?: number | null;
  isWarning?: boolean;
}

const KEY_JOINTS = new Set<number>([
  LANDMARKS.NOSE,
  LANDMARKS.LEFT_SHOULDER,
  LANDMARKS.RIGHT_SHOULDER,
  LANDMARKS.LEFT_HIP,
  LANDMARKS.RIGHT_HIP,
  LANDMARKS.LEFT_KNEE,
  LANDMARKS.RIGHT_KNEE,
  LANDMARKS.LEFT_ANKLE,
  LANDMARKS.RIGHT_ANKLE,
]);

export const PoseCanvasOverlay: React.FC<PoseCanvasOverlayProps> = ({
  landmarks,
  width,
  height,
  mirrored = true,
  kneeAngle = null,
  isWarning = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Only resize backing buffer when dimensions actually change (avoids 60Hz GPU reallocations)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.clearRect(0, 0, width, height);

    if (!landmarks || landmarks.length === 0) return;

    const toXY = (pt: PoseLandmarkPoint) => ({
      x: (mirrored ? 1 - pt.x : pt.x) * width,
      y: pt.y * height,
    });

    const accent = isWarning ? '#F59E0B' : '#E34D32';

    // Draw bones
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2.5, Math.min(5, width / 180));
    ctx.strokeStyle = 'rgba(246, 245, 240, 0.85)';

    for (const [startIdx, endIdx] of SKELETON_CONNECTIONS) {
      const a = landmarks[startIdx];
      const b = landmarks[endIdx];
      if (!a || !b) continue;
      if (getVisibility(a) < 0.35 || getVisibility(b) < 0.35) continue;

      const pa = toXY(a);
      const pb = toXY(b);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // Draw joint dots
    for (let i = 0; i < landmarks.length; i += 1) {
      if (!KEY_JOINTS.has(i)) continue;
      const pt = landmarks[i];
      if (!pt || getVisibility(pt) < 0.35) continue;
      const { x, y } = toXY(pt);
      const isKnee = i === LANDMARKS.LEFT_KNEE || i === LANDMARKS.RIGHT_KNEE;

      if (isKnee) {
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fillStyle = isWarning
          ? 'rgba(245, 158, 11, 0.28)'
          : 'rgba(227, 77, 50, 0.30)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, y, isKnee ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#F6F5F0';
      ctx.stroke();
    }

    // Draw live knee angle badge near the more visible knee
    if (kneeAngle !== null) {
      const leftKnee = landmarks[LANDMARKS.LEFT_KNEE];
      const rightKnee = landmarks[LANDMARKS.RIGHT_KNEE];
      const targetKnee =
        getVisibility(leftKnee) >= getVisibility(rightKnee) ? leftKnee : rightKnee;
      if (targetKnee && getVisibility(targetKnee) >= 0.4) {
        const { x, y } = toXY(targetKnee);
        const label = `${Math.round(kneeAngle)}°`;
        ctx.font = '600 13px "Red Hat Mono", monospace';
        const metrics = ctx.measureText(label);
        const padX = 8;
        const boxW = metrics.width + padX * 2;
        const boxH = 24;
        const bx = Math.min(width - boxW - 8, x + 16);
        const by = Math.max(8, Math.min(height - boxH - 8, y - 12));

        ctx.fillStyle = 'rgba(28, 28, 28, 0.88)';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F6F5F0';
        ctx.fillText(label, bx + padX, by + 16.5);
      }
    }
  }, [landmarks, width, height, mirrored, kneeAngle, isWarning]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none object-cover"
    />
  );
};
