import { useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { RootState } from "@react-three/fiber";
import type { InputManagerLike } from "../contracts/input";
import type { CameraArbiterLike } from "../contracts/camera";
import type { ExhibitCameraTarget } from "../contracts/exhibit";
import { useFacilityStore } from "../state/facilityStore";
import { buildDeviceProfile, resolveQuality } from "../platform/deviceProfile";
import { installTestBridge, type RendererCounters } from "../platform/testBridge";
import { createFacilityWorld, PLAYER_SPAWN } from "./facility/roomLayout";
import { SliceRoom } from "./facility/SliceRoom";
import { PlayerController, type PlayerRuntime } from "./player/PlayerController";
import { CameraRig } from "./core/CameraRig";
import { InteractionSystem } from "./core/InteractionSystem";
import { InputFrameReset } from "./core/InputFrameReset";
import { createInteractionRegistry } from "./core/interactionRegistry";
import { ExhibitHost } from "./exhibits/ExhibitHost";
import { EXHIBIT_REGISTRY } from "./exhibits/registry";

export interface ExperienceRootProps {
  input: InputManagerLike;
  cameraArbiter: CameraArbiterLike;
}

/**
 * The ONLY module in the app rendering `<Canvas>`. Mounts once and never
 * remounts on quality/panel/reduced-motion change — `dpr` is a reactive prop,
 * not a `key`. No DOM lives inside the Canvas tree; all overlay DOM is a
 * sibling rendered by `ExperienceMount`.
 */
export default function ExperienceRoot({ input, cameraArbiter }: ExperienceRootProps) {
  const qualityMode = useFacilityStore((s) => s.qualityMode);
  const resolvedQuality = useFacilityStore((s) => s.resolvedQuality);
  const reducedMotion = useFacilityStore((s) => s.reducedMotion);

  const deviceProfileRef = useRef<ReturnType<typeof buildDeviceProfile> | null>(null);
  const rendererRef = useRef<RootState["gl"] | null>(null);

  const world = useMemo(() => createFacilityWorld(), []);
  const registry = useMemo(() => createInteractionRegistry(), []);
  const cameraTarget = useRef<ExhibitCameraTarget | null>(null);
  const playerRuntime = useRef<PlayerRuntime>({
    position: new THREE.Vector3(PLAYER_SPAWN.x, PLAYER_SPAWN.y, PLAYER_SPAWN.z),
    facing: Math.PI, // spawn facing the hero plane at -Z, per world-map.md §4.
    speed: 0,
  }).current;

  useEffect(() => {
    const detach = input.attach(window);
    return detach;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recompute resolved quality whenever the user changes the mode explicitly.
  // `auto` itself only resolves once, at the first device profile read below.
  useEffect(() => {
    if (!deviceProfileRef.current) return;
    useFacilityStore
      .getState()
      .setResolvedQuality(resolveQuality(qualityMode, deviceProfileRef.current));
  }, [qualityMode]);

  const dpr: [number, number] = resolvedQuality?.dpr ?? [1, 1];
  const shadows = resolvedQuality?.shadows ?? false;
  const quality = resolvedQuality?.mode ?? "medium";

  return (
    <Canvas
      dpr={dpr}
      shadows={shadows}
      camera={{ position: [0, 3, 8], fov: 52, near: 0.1, far: 100 }}
      gl={{ antialias: true, localClippingEnabled: true }}
      onCreated={(glState) => {
        rendererRef.current = glState.gl;
        // The ONLY place allowed to read gl.capabilities — never probed from
        // src/platform/** (would emit jsdom stderr under unit tests).
        const maxTextureSize = glState.gl.capabilities.maxTextureSize;
        const deviceProfile = buildDeviceProfile(
          typeof navigator !== "undefined" ? navigator : undefined,
          maxTextureSize,
        );
        deviceProfileRef.current = deviceProfile;
        const store = useFacilityStore.getState();
        store.setResolvedQuality(resolveQuality(store.qualityMode, deviceProfile));
        store.setPhase("ready");

        glState.gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          useFacilityStore.getState().setError({
            kind: "runtime",
            message: "The 3D renderer lost its graphics context.",
            retryable: true,
          });
          useFacilityStore.getState().setPhase("error");
        });

        installTestBridge({
          input,
          getState: () => {
            const s = useFacilityStore.getState();
            return {
              facilityPhase: s.phase,
              cameraOwner: s.cameraOwner,
              exhibitState: s.exhibitState,
              exhibitStage: s.exhibitSnapshot?.activeStageIndex ?? null,
              qualityMode: s.qualityMode,
              reducedMotion: s.reducedMotion,
              playerPosition: {
                x: playerRuntime.position.x,
                y: playerRuntime.position.y,
                z: playerRuntime.position.z,
              },
            };
          },
          getRendererCounters: (): RendererCounters | null => {
            const gl = rendererRef.current;
            if (!gl) return null;
            return {
              geometries: gl.info.memory.geometries,
              textures: gl.info.memory.textures,
              calls: gl.info.render.calls,
              triangles: gl.info.render.triangles,
            };
          },
          onTeleport: () => {
            // Slice 1 has a single spawn/exhibit anchor; teleport is a no-op
            // placeholder for the fast-travel contract, wired in a later slice.
          },
        });
      }}
    >
      <SliceRoom shadows={shadows} />
      <PlayerController
        input={input}
        world={world}
        spawn={PLAYER_SPAWN}
        runtime={playerRuntime}
        quality={quality}
      />
      <CameraRig
        arbiter={cameraArbiter}
        playerRuntime={playerRuntime}
        world={world}
        reducedMotion={reducedMotion}
        exhibitTarget={cameraTarget}
      />
      <InteractionSystem input={input} registry={registry} />
      {EXHIBIT_REGISTRY.map((definition) => (
        <ExhibitHost
          key={definition.id}
          definition={definition}
          input={input}
          cameraArbiter={cameraArbiter}
          quality={qualityMode}
          reducedMotion={reducedMotion}
          registry={registry}
          getPlayerPosition={() => ({
            x: playerRuntime.position.x,
            y: playerRuntime.position.y,
            z: playerRuntime.position.z,
          })}
          cameraTarget={cameraTarget}
        />
      ))}
      {/* MUST BE LAST. Drains unclaimed input presses only after every
          consumer above has had its frame. See InputFrameReset. */}
      <InputFrameReset input={input} />
    </Canvas>
  );
}
