const pause = () => new Promise<void>((r) => setTimeout(r));

/**
 * Loads the 3D scene. Its libraries are large, and starting them all together holds the page still for a
 * quarter of a second. They start one piece at a time with a gap in between.
 */
export async function loadScene() {
  await import("./core");
  await pause();
  await import("./renderer");
  await pause();
  await import("./canvas");
  await pause();
  return (await import("../Scene")).default;
}
