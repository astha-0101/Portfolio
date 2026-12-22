import { useMemo } from 'react';
import { STOOL } from '../config';
import { buildStool } from './stoolBuilder';

/** Wooden stool fitted to the SitIdle clip. Origin = floor point under her hips (same as her feet origin). */
export default function Stool({ position = [0, 0, 0], rotationY = 0 }) {
  const obj = useMemo(() => buildStool(STOOL), []);
  return <primitive object={obj} position={position} rotation-y={rotationY} />;
}
