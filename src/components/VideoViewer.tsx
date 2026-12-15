import type { Item } from '../lib/types'

/** Native playback with controls. Autoplay only when the visitor hasn't asked for reduced motion. */
export function VideoViewer({ item, autoPlay }: { item: Item; autoPlay: boolean }) {
  return (
    <video
      key={item.id}
      className="h-full w-full bg-black object-contain"
      src={item.src}
      poster={item.full}
      controls
      autoPlay={autoPlay}
      playsInline
      preload="metadata"
      controlsList="nodownload"
      disablePictureInPicture={false}
      aria-label={item.alt}
    />
  )
}
