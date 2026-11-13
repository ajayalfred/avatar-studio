import { useCallback, useEffect, useRef, useState } from 'react';
import catalog from '../avatar/catalog.generated.json';

const mediaUrl = file => `${import.meta.env.BASE_URL}media/${file}`;

export function RotationGallery({ active }) {
  const videos = useRef([]);
  const request = useRef(0);
  const activeRef = useRef(active);
  const [running, setRunning] = useState(false);
  activeRef.current = active;
  const pause = useCallback(() => {
    request.current += 1;
    videos.current.forEach(video => video?.pause());
    setRunning(false);
  }, []);
  useEffect(() => { if (!active) pause(); }, [active, pause]);
  useEffect(() => {
    const onVisibility = () => { if (document.hidden) pause(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      request.current += 1;
      videos.current.forEach(video => video?.pause());
    };
  }, [pause]);
  async function toggle() {
    if (running) { pause(); return; }
    if (!activeRef.current || document.hidden) return;
    const current = ++request.current;
    setRunning(true);
    const results = await Promise.allSettled(videos.current.map(video => video.play()));
    if (current !== request.current) return;
    if (!activeRef.current || document.hidden) { pause(); return; }
    setRunning(results.some(result => result.status === 'fulfilled'));
  }
  return (
    <>
      <div className="panel-toolbar"><button type="button" id="toggle-playback" onClick={toggle}>{running ? 'Pause' : 'Play'}</button></div>
      <div className="avatar-grid">
        {catalog.rotations.map((clip, index) => (
          <figure key={clip.file}>
            <video ref={element => { videos.current[index] = element; }} className="rotation" muted loop playsInline preload="none" width="768" height="768" poster={mediaUrl(clip.poster)} aria-label={`360 degree rotation of ${clip.label}`}>
              <source src={mediaUrl(clip.file)} type="video/webm" />
            </video>
            <figcaption>{clip.label}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
