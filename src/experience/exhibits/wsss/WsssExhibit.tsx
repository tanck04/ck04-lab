import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { ExhibitProps } from "../../../contracts/exhibit";
import {
  createInitialScannerState,
  moveScannerContinuous,
  stepScannerFine,
  stepStage,
  toggleSwap,
  updateSeen,
} from "./scannerModel";
import { WSSS_DEFAULT_STAGE_INDEX, WSSS_STAGES } from "./stages";
import { ComparisonScanner } from "./ComparisonScanner";
import { ExperimentRing } from "./ExperimentRing";
import { WSSS_ANCHOR } from "./anchor";
import { markExhibitCompleted } from "../../../platform/preferences";

const INTRO_MS_NORMAL = 900; // within the 1600ms cinematic cap.
const INTRO_MS_REDUCED = 120; // reduced-motion cut, per interaction-contracts.md §18.

/**
 * The WSSS exhibit root. Room-specific interaction lives entirely here per
 * the module contract (docs/exhibits/wsss.md §11): trigger-driven attract,
 * a 900ms authored push-in, a grabbed scanner with a refcounted movement
 * freeze, ring stepping, and a throttled snapshot publish. The scanner's
 * continuous position lives in `scannerRef`, never in React or Zustand state.
 */
export function WsssExhibit({
  state,
  send,
  publish,
  registerInteractable,
  input,
  cameraArbiter,
  cameraTarget,
  reducedMotion,
}: ExhibitProps) {
  const scannerRef = useRef(createInitialScannerState(WSSS_DEFAULT_STAGE_INDEX));
  const [grabbed, setGrabbed] = useState(false);
  const scopeDisposer = useRef<(() => void) | null>(null);
  const cameraDisposer = useRef<(() => void) | null>(null);
  const introTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Register/unregister the shared context-action prompt while approachable.
  useEffect(() => {
    if (state !== "idle" && state !== "attracting") return;
    const dispose = registerInteractable({
      id: "wsss-reactor",
      label: "WSSS Segmentation Reactor",
      actionLabel: "Inspect experiment",
      priority: 1,
      enabled: true,
      activate: () => {
        if (reducedMotion) {
          send({ type: "ACTIVATE" });
        } else {
          send({ type: "INTRODUCE" });
        }
      },
    });
    return dispose;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reducedMotion]);

  // Authored 900ms push-in (120ms cut under reduced motion), cancel-skippable.
  useEffect(() => {
    if (state !== "introducing") return;
    const duration = reducedMotion ? INTRO_MS_REDUCED : INTRO_MS_NORMAL;
    const releaseCamera = cameraArbiter.claim({
      owner: "exhibit",
      reason: "wsss-intro",
      maxDurationMs: duration,
    });
    cameraTarget.current = framingFor(scannerRef.current.stageIndex);
    introTimer.current = setTimeout(() => send({ type: "ACTIVATE" }), duration);
    return () => {
      if (introTimer.current) clearTimeout(introTimer.current);
      releaseCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reducedMotion]);

  // Entering `interactive` grabs the scanner: freeze movement, claim the
  // camera framing, and ALWAYS restore both on release (budget acceptance
  // criterion). Leaving `interactive` releases unconditionally.
  useEffect(() => {
    if (state === "interactive") {
      setGrabbed(true);
      scopeDisposer.current = input.pushScope("wsss-scanner", {
        label: "WSSS scanner",
        freezeMovement: true,
      });
      cameraDisposer.current = cameraArbiter.claim({
        owner: "exhibit",
        reason: "wsss-interactive",
      });
      cameraTarget.current = framingFor(scannerRef.current.stageIndex);
    }
    return () => {
      scopeDisposer.current?.();
      scopeDisposer.current = null;
      cameraDisposer.current?.();
      cameraDisposer.current = null;
      setGrabbed(false);
    };
  }, [state, input, cameraArbiter, cameraTarget]);

  // Resetting: return the scanner to the left edge and the default stage.
  useEffect(() => {
    if (state !== "resetting") return;
    scannerRef.current = createInitialScannerState(WSSS_DEFAULT_STAGE_INDEX);
    const timer = setTimeout(() => send({ type: "RESET_DONE" }), 200); // <=250ms budget.
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  /** Releases the scanner grab, always restoring movement and the camera. */
  const releaseGrab = () => {
    scopeDisposer.current?.();
    scopeDisposer.current = null;
    cameraDisposer.current?.();
    cameraDisposer.current = null;
    setGrabbed(false);
  };

  useFrame((_frame, delta) => {
    const scanner = scannerRef.current;

    // Escape, resolved against the topmost owner per interaction-contracts §5:
    // an open panel outranks an active exhibit step, which outranks leaving.
    //
    // This must live here rather than in InteractionSystem: that system only
    // calls `cancel()` on a *selected* interactable, and this exhibit only
    // registers one while idle/attracting — so nothing consumed `cancel` once
    // the visitor was actually interacting, and Escape did nothing.
    if (input.consumePressed("cancel")) {
      if (state === "detail-open") {
        send({ type: "CLOSE_DETAIL" });
      } else if (state === "interactive" && grabbed) {
        releaseGrab();
      } else if (state === "interactive") {
        send({ type: "DEPART" });
      }
    }

    if (state === "interactive" && grabbed) {
      const dt = Math.min(delta, 0.25);
      const fine = input.isDown("run");
      const decreaseAxis = input.isDown("scoped-axis-decrease") ? -1 : 0;
      const increaseAxis = input.isDown("scoped-axis-increase") ? 1 : 0;
      const axis = decreaseAxis + increaseAxis;

      if (fine) {
        if (input.consumePressed("scoped-axis-decrease")) {
          scanner.position = stepScannerFine(scanner.position, -1);
        }
        if (input.consumePressed("scoped-axis-increase")) {
          scanner.position = stepScannerFine(scanner.position, 1);
        }
      } else if (axis !== 0) {
        scanner.position = moveScannerContinuous(scanner.position, axis, dt);
      }

      if (input.consumePressed("scoped-step-prev")) {
        scanner.stageIndex = stepStage(scanner.stageIndex, -1, WSSS_STAGES.length);
      }
      if (input.consumePressed("scoped-step-next")) {
        scanner.stageIndex = stepStage(scanner.stageIndex, 1, WSSS_STAGES.length);
      }
      if (input.consumePressed("scoped-toggle")) {
        scanner.swapped = toggleSwap(scanner.swapped);
      }

      // A second `interact` press ungrabs without leaving `interactive`,
      // always restoring movement and the camera to the player.
      if (input.consumePressed("interact")) {
        releaseGrab();
      }

      cameraTarget.current = framingFor(scanner.stageIndex);
    } else if (
      state === "interactive" &&
      !grabbed &&
      input.consumePressed("interact")
    ) {
      scopeDisposer.current = input.pushScope("wsss-scanner", {
        label: "WSSS scanner",
        freezeMovement: true,
      });
      cameraDisposer.current = cameraArbiter.claim({
        owner: "exhibit",
        reason: "wsss-regrab",
      });
      setGrabbed(true);
    }

    const stage = WSSS_STAGES[scanner.stageIndex];
    const wasSeen = scanner.seen;
    scanner.seen = updateSeen(scanner.seen, stage.isRegression, scanner.position);
    if (!wasSeen && scanner.seen) markExhibitCompleted("wsss");

    publish({
      headline: "Frozen DINOv2 features for weakly-supervised segmentation",
      instruction:
        "Drag the scanner across the image to compare the prediction with its error map.",
      activeStageLabel: stage.stationLabel,
      activeStageIndex: scanner.stageIndex,
      metricRowLabels: [{ label: stage.metricLabel, evidenceId: "results-table" }],
      caveatEvidenceId: "results-table",
      seen: scanner.seen,
    });
  });

  const handleDrag = (fraction: number) => {
    scannerRef.current.position = fraction;
  };
  const handleSelectStage = (index: number) => {
    scannerRef.current.stageIndex = index;
  };

  if (state === "unloaded" || state === "unavailable" || state === "fallback") {
    return null; // greybox plinth only — SliceRoom already renders the plinth.
  }

  return (
    <group>
      <ComparisonScanner
        scannerRef={scannerRef}
        reducedMotion={reducedMotion}
        enabled={state === "interactive" && grabbed}
        onDrag={handleDrag}
        position={[WSSS_ANCHOR.x, WSSS_ANCHOR.y, WSSS_ANCHOR.z + 0.05]}
      />
      <ExperimentRing
        center={[WSSS_ANCHOR.x, WSSS_ANCHOR.y, WSSS_ANCHOR.z + 2.6]}
        scannerRef={scannerRef}
        onSelect={handleSelectStage}
      />
    </group>
  );
}

function framingFor(_stageIndex: number) {
  return {
    position: { x: WSSS_ANCHOR.x, y: WSSS_ANCHOR.y + 0.3, z: WSSS_ANCHOR.z + 3.6 },
    focus: { x: WSSS_ANCHOR.x, y: WSSS_ANCHOR.y, z: WSSS_ANCHOR.z },
  };
}
