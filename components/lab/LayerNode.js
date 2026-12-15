import { memo } from 'react';

// The labelled box drawn behind the components of one layer. It is decoration:
// it cannot be selected or focused, and pointer events pass through it.
function LayerNode({ data }) {
  const { layer } = data;

  return (
    <div className="h-full w-full rounded-2xl border border-white/[0.07] bg-white/[0.025]">
      <p className="flex items-center gap-2 px-4 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
        <span className="tabular-nums text-neutral-600">
          {String(layer.number).padStart(2, '0')}
        </span>
        {layer.title}
      </p>
    </div>
  );
}

export default memo(LayerNode);
