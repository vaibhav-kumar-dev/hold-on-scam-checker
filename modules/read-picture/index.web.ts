// In a browser the words are read by Tesseract, which also runs on the visitor's own device.
// A site that has the files in its own /ocr folder uses those. Any other gets them from a public library.

type Worker = { recognize(image: string): Promise<{ data: { text: string } }>; terminate(): Promise<unknown> };
type Tesseract = { createWorker(language: string, mode: number, options: Record<string, unknown>): Promise<Worker> };

const VERSION = "7";
let loading: Promise<{ engine: Tesseract; options: Record<string, unknown> }> | null = null;

function script(src: string): Promise<void> {
  return new Promise((done, failed) => {
    const tag = document.createElement("script");
    tag.src = src;
    tag.onload = () => done();
    tag.onerror = () => failed(new Error("The reader could not be loaded"));
    document.head.appendChild(tag);
  });
}

async function load() {
  const own = new URL("ocr/", document.baseURI).href;
  const here = await fetch(own + "tesseract.min.js", { method: "HEAD" }).then(
    (r) => r.ok && /javascript/.test(r.headers.get("content-type") ?? ""),
    () => false,
  );
  await script(here ? own + "tesseract.min.js" : `https://cdn.jsdelivr.net/npm/tesseract.js@${VERSION}/dist/tesseract.min.js`);
  const engine = (globalThis as unknown as { Tesseract?: Tesseract }).Tesseract;
  if (!engine) throw new Error("The reader could not be loaded");
  const options = here ? { workerPath: own + "worker.min.js", corePath: own, langPath: own, workerBlobURL: false } : {};
  return { engine, options };
}

export async function readPicture(uri: string): Promise<string> {
  loading ??= load().catch((e) => {
    loading = null;
    throw e;
  });
  const { engine, options } = await loading;
  const worker = await engine.createWorker("eng", 1, options);
  try {
    return (await worker.recognize(uri)).data.text;
  } finally {
    await worker.terminate();
  }
}
