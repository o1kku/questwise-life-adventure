import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { initSquat, updateSquat, type SquatEvent, type SquatState } from "@/lib/squat";

export interface SquatView {
  reps: number;
  knee: number | null;
  depthPct: number;
  cue: string | null;
  visible: boolean;
  lastEvent: SquatEvent;
}

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

// Module-level so React StrictMode's double mount reuses one landmarker.
let landmarkerPromise: Promise<PoseLandmarker> | null = null;
function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(WASM);
      return PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL, delegate: "GPU" },
        runningMode: "VIDEO",
        numPoses: 1,
      });
    })();
    landmarkerPromise.catch(() => { landmarkerPromise = null; });
  }
  return landmarkerPromise;
}

export function usePoseLandmarker(videoRef: RefObject<HTMLVideoElement | null>) {
  const [status, setStatus] = useState<"idle" | "loading" | "running" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<SquatView>({ reps: 0, knee: null, depthPct: 0, cue: null, visible: false, lastEvent: null });
  const squat = useRef<SquatState>(initSquat());
  const raf = useRef<number | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const alive = useRef(true);

  const stop = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; stop(); };
  }, [stop]);

  const start = useCallback(async () => {
    const video = videoRef.current;
    if (!video || stream.current) return;
    setStatus("loading"); setError(null);
    try {
      const [landmarker, media] = await Promise.all([
        getLandmarker(),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 }, audio: false }),
      ]);
      if (!alive.current) { media.getTracks().forEach((t) => t.stop()); return; }
      stream.current = media;
      video.srcObject = media;
      await video.play();
      setStatus("running");
      let lastTime = -1;
      const loop = () => {
        if (video.currentTime !== lastTime && video.videoWidth > 0) {
          lastTime = video.currentTime;
          const res = landmarker.detectForVideo(video, performance.now());
          const lm = res.landmarks[0];
          if (lm) {
            const out = updateSquat(squat.current, lm, performance.now(), video.videoWidth / video.videoHeight);
            squat.current = out.state;
            setView((v) => ({
              reps: out.state.reps,
              knee: out.knee ?? null,
              depthPct: out.depthPct ?? v.depthPct,
              cue: out.cue ?? (out.event === "rep" ? "Nice rep!" : null),
              visible: out.visible,
              lastEvent: out.event ?? v.lastEvent,
            }));
          } else {
            setView((v) => ({ ...v, visible: false, cue: "Step into the frame" }));
          }
        }
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    } catch (e) {
      stop();
      setStatus("error");
      setError(e instanceof Error && e.name === "NotAllowedError" ? "Camera access was blocked." : "Couldn't start the camera or pose model.");
    }
  }, [videoRef, stop]);

  const resetReps = useCallback(() => {
    squat.current = initSquat();
    setView({ reps: 0, knee: null, depthPct: 0, cue: null, visible: false, lastEvent: null });
  }, []);

  return { status, error, view, start, stop, resetReps };
}
