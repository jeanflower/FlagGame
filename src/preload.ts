import { getImageProps } from 'next/image';
import { MediaData } from './App';

const PARALLEL_DOWNLOADS = 8;
const MAX_WAIT_FOR_VISIBLE_MS = 3000;

// Wait for the images on screen, so preloading doesn't compete with them.
// Off-screen images load lazily and may never finish, hence the time limit.
function visibleImagesLoaded(): Promise<unknown> {
  const pending = Array.from(document.images)
    .filter((img) => !img.complete)
    .map((img) => new Promise<void>((resolve) => {
      img.addEventListener('load', () => resolve(), { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    }));
  return Promise.race([
    Promise.all(pending),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT_FOR_VISIBLE_MS)),
  ]);
}

function loadImage(image: NonNullable<MediaData['image']>, width: number): Promise<void> {
  // Use the same URLs that <Image> will ask for, so the browser cache is hit
  const { props } = getImageProps({ src: image, alt: '', width });
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.fetchPriority = 'low';
    if (props.srcSet) {
      img.srcset = props.srcSet;
    }
    img.src = props.src;
  });
}

// Download images in the background so that later questions appear quickly.
// width must match the width given to <Image>. Returns a function to stop.
export function preloadImages(images: MediaData[], width: number): () => void {
  let stopped = false;
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) {
    return () => {};
  }

  const queue = images.flatMap((entry) => entry.image ? [entry.image] : []);
  const worker = async () => {
    while (!stopped) {
      const next = queue.shift();
      if (!next) {
        return;
      }
      await loadImage(next, width);
    }
  };
  visibleImagesLoaded().then(() => {
    for (let i = 0; i < PARALLEL_DOWNLOADS; i++) {
      worker();
    }
  });

  return () => {
    stopped = true;
  };
}
