import React from 'react';
import SkeletonBlock from './SkeletonBlock.jsx';

function SkeletonGrid() {
  return <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }, (_, i) => <SkeletonBlock key={i} />)}</div>;
}

export default React.memo(SkeletonGrid);
