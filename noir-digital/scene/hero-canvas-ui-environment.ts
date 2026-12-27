import {
  BoxGeometry,
  Color,
  DoubleSide,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  OrthographicCamera,
  PMREMGenerator,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import {
  HERO_CANVAS_UI_GLASS_CONFIG,
  HERO_CANVAS_UI_REFLECTOR_CONFIG,
} from "@/scene/hero-canvas-ui-glass-config";
import { compileScenePrograms } from "@/scene/scene-program-compile";

const ENVIRONMENT_CUBE_SIZE = 256;

function createOpticalMaterial(color: string, intensity: number): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color: new Color(color).multiplyScalar(intensity),
    side: DoubleSide,
    toneMapped: false,
  });
}

export function createHeroCanvasUiEnvironmentRoom(): RoomEnvironment {
  const room = new RoomEnvironment();
  for (const reflectorConfig of HERO_CANVAS_UI_REFLECTOR_CONFIG) {
    const reflector = new Mesh(
      new BoxGeometry(1, 1, 1),
      createOpticalMaterial(reflectorConfig.color, reflectorConfig.intensity),
    );
    const [positionX, positionY, positionZ] = reflectorConfig.position;
    const [rotationX, rotationY, rotationZ] = reflectorConfig.rotation;
    const [scaleX, scaleY, scaleZ] = reflectorConfig.scale;
    reflector.position.set(positionX, positionY, positionZ);
    reflector.rotation.set(rotationX, rotationY, rotationZ);
    reflector.scale.set(scaleX, scaleY, scaleZ);
    reflector.userData["canvasUiOptical"] = true;
    reflector.userData["canvasUiRole"] = "reflector";
    room.add(reflector);
  }

  return room;
}

function drawEnvironment(pmrem: PMREMGenerator, room: RoomEnvironment): WebGLRenderTarget {
  return pmrem.fromScene(room, HERO_CANVAS_UI_GLASS_CONFIG.environmentBlur, 0.1, 1000, {
    size: ENVIRONMENT_CUBE_SIZE,
  });
}

export function createHeroCanvasUiEnvironment(gl: WebGLRenderer): WebGLRenderTarget {
  const room = createHeroCanvasUiEnvironmentRoom();
  const pmrem = new PMREMGenerator(gl);
  try {
    return drawEnvironment(pmrem, room);
  } finally {
    room.dispose();
    pmrem.dispose();
  }
}

/** The generator keeps the two programs that blur the map to itself, and only builds them to draw it. */
interface GeneratorInternals {
  readonly _allocateTargets?: () => unknown;
  readonly _blurMaterial?: Material | null;
  readonly _ggxMaterial?: Material | null;
  readonly _lodMeshes?: readonly Mesh[];
  readonly _setSize?: (size: number) => void;
}

/** What the generator will blur the map with, or nothing when another version of three keeps it elsewhere. */
export function readBlurMeshes(pmrem: PMREMGenerator): readonly Mesh[] {
  const internals = pmrem as unknown as GeneratorInternals;
  internals._setSize?.(ENVIRONMENT_CUBE_SIZE);
  internals._allocateTargets?.();
  const geometry = internals._lodMeshes?.[0]?.geometry;
  if (!geometry) return [];
  return [internals._blurMaterial, internals._ggxMaterial]
    .filter((material) => !!material)
    .map((material) => new Mesh(geometry, material));
}

/** Same map as `createHeroCanvasUiEnvironment`, which stops the page for half a second to build its programs. */
export async function prepareHeroCanvasUiEnvironment(
  gl: WebGLRenderer,
): Promise<WebGLRenderTarget> {
  const room = createHeroCanvasUiEnvironmentRoom();
  const pmrem = new PMREMGenerator(gl);
  const camera = new OrthographicCamera();
  try {
    const subjects: readonly Object3D[] = [room, ...readBlurMeshes(pmrem)];
    await Promise.all(
      subjects.map((subject) => compileScenePrograms(gl, subject, camera, "buffer")),
    );
    return drawEnvironment(pmrem, room);
  } finally {
    room.dispose();
    pmrem.dispose();
  }
}
