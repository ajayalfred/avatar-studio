import { useRef, useState } from 'react';
import { Omnitar, OmnitarGroup, type Activity, type OmnitarHandle } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import { orbit } from '@omnitar/react/avatars/orbit';
import '@omnitar/react/styles.css';

export default function App() {
  const avatar = useRef<OmnitarHandle>(null);
  const [activity, setActivity] = useState<Activity | null>('reading');
  return <>
    <Omnitar ref={avatar} avatar={otto} size={96} material="felt" theme="light"
      activity={activity} onActivityChange={setActivity} aria-label="Your development companion" />
    <button onClick={() => avatar.current?.play('jump')}>Jump</button>
    <button onClick={() => avatar.current?.express('happy')}>Happy</button>
    <button onClick={() => setActivity('planning')}>Plan</button>
    <OmnitarGroup>
      <Omnitar avatar={otto} size={48} expression="focused" />
      <Omnitar avatar={orbit} size={48} material="ghostly" theme="dark" />
    </OmnitarGroup>
  </>;
}
