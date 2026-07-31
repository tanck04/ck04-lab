import { useEffect, useRef, useState } from "react";
import type {
  ExhibitCameraTarget,
  ExhibitDefinition,
  ExhibitEvent,
  ExhibitSnapshot,
  ExhibitState,
} from "../../contracts/exhibit";
import type { MutableRefObject } from "react";
import type { InputManagerLike } from "../../contracts/input";
import type { CameraArbiterLike, Vec3 } from "../../contracts/camera";
import type { QualityMode } from "../../contracts/quality";
import { exhibitReducer } from "./exhibitReducer";
import { useTriggerZone } from "../core/useTriggerZone";
import type { InteractionRegistry } from "../core/interactionRegistry";
import { useFacilityStore } from "../../state/facilityStore";

interface ExhibitHostProps {
  definition: ExhibitDefinition;
  input: InputManagerLike;
  cameraArbiter: CameraArbiterLike;
  quality: QualityMode;
  reducedMotion: boolean;
  registry: InteractionRegistry;
  getPlayerPosition: () => Vec3;
  cameraTarget: MutableRefObject<ExhibitCameraTarget | null>;
}

const SNAPSHOT_THROTTLE_MS = 100; // <=10Hz

/**
 * Generic host: owns one exhibit's reducer instance, wires the trigger zone
 * to ATTRACT/DEPART, throttles snapshot publication, and mirrors semantic
 * state into the facility store. Room-specific behavior — camera framing,
 * scanner interaction, ring stepping — lives entirely inside the exhibit's
 * own `Component` (docs/exhibits/wsss.md §11 module contract).
 */
export function ExhibitHost({
  definition,
  input,
  cameraArbiter,
  quality,
  reducedMotion,
  registry,
  getPlayerPosition,
  cameraTarget,
}: ExhibitHostProps) {
  // The host only mounts once the exhibit chunk is resolving, so the LOAD
  // transition has already conceptually happened. Running it through the
  // reducer in a lazy initializer keeps the reducer the single source of
  // transition truth while avoiding a synchronous setState inside an effect,
  // which React 19 flags as a cascading render.
  const [state, setState] = useState<ExhibitState>(() =>
    exhibitReducer("unloaded", { type: "LOAD" }),
  );
  const lastPublish = useRef(0);

  const send = (event: ExhibitEvent) => {
    setState((prev) => exhibitReducer(prev, event));
  };

  useEffect(() => {
    useFacilityStore.getState().setExhibitState(state);
  }, [state]);

  useEffect(() => {
    useFacilityStore.getState().setExhibitDispatch(send);
    // LOAD was applied in the state initializer; READY completes the sequence
    // on the next frame, in a callback rather than synchronously.
    const frame = requestAnimationFrame(() => send({ type: "READY" }));
    return () => {
      cancelAnimationFrame(frame);
      useFacilityStore.getState().setExhibitDispatch(null);
    };
  }, []);

  useTriggerZone({
    getPlayerPosition,
    center: definition.position,
    enterRadius: definition.triggerEnterRadius,
    exitRadius: definition.triggerExitRadius,
    onEnter: () => send({ type: "ATTRACT" }),
    onExit: () => send({ type: "DEPART" }),
  });

  const publish = (snapshot: ExhibitSnapshot) => {
    const now = performance.now();
    if (now - lastPublish.current < SNAPSHOT_THROTTLE_MS) return;
    lastPublish.current = now;
    useFacilityStore.getState().setExhibitSnapshot(snapshot);
  };

  const Component = definition.Component;
  return (
    <Component
      state={state}
      send={send}
      publish={publish}
      registerInteractable={registry.register}
      input={input}
      cameraArbiter={cameraArbiter}
      cameraTarget={cameraTarget}
      quality={quality}
      reducedMotion={reducedMotion}
    />
  );
}
