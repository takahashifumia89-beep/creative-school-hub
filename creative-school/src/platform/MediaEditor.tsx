import { MediaSourceDownloads } from "./MediaSourceDownloads";
import ImageWorkbench from "./media-image-editor";
import VideoWorkbench from "./media-video-editor";
import "./media-workspace.css";
import type { ImageDoc } from "./media-image-editor";
import type { VideoDoc } from "./media-video-editor";
export default function MediaEditor({
  kind,
  value,
  onChange,
  cacheScope = "local",
}: {
  kind: "image" | "video";
  value: ImageDoc | VideoDoc;
  onChange: (value: unknown) => void;
  cacheScope?: string;
}) {
  const video = kind === "video" ? (value as VideoDoc) : null;
  const files = video
    ? [...video.clips, ...(video.soundtrack ? [video.soundtrack] : [])]
    : [value as ImageDoc];
  return (
    <>
      <MediaSourceDownloads files={files} scope={cacheScope} />
      {video ? (
        <VideoWorkbench value={video} onChange={onChange} scope={cacheScope} />
      ) : (
        <ImageWorkbench
          value={value as ImageDoc}
          onChange={onChange}
          scope={cacheScope}
        />
      )}
    </>
  );
}
