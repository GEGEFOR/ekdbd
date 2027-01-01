import { enrichVisualSpec } from './enrichments';
import { RECONSTRUCTION_SPEC_OVERRIDES } from './registryAllReconstructions';
import { COMPOSITE_SPEC_OVERRIDES, VISUAL_REGISTRY_COMPOSITE } from './registryComposite';
import { VISUAL_REGISTRY_MISSING } from './registryMissing';
import { VISUAL_REGISTRY_PART1 } from './registryPart1';
import { VISUAL_REGISTRY_PART2 } from './registryPart2';
import { VisualExplanationSpec } from './types';

export * from './types';
export * from './math';

export const ALL_VISUAL_SPECS: VisualExplanationSpec[] = [
  ...VISUAL_REGISTRY_PART1,
  ...VISUAL_REGISTRY_PART2,
  ...VISUAL_REGISTRY_MISSING,
  ...VISUAL_REGISTRY_COMPOSITE,
]
  .map((spec) => {
    const comp = COMPOSITE_SPEC_OVERRIDES[spec.id];
    if (comp) return comp;
    const recon = RECONSTRUCTION_SPEC_OVERRIDES[spec.id];
    if (!recon) return spec;
    return {
      ...recon,
      blockId: spec.blockId,
      topicId: spec.topicId,
      subtopicId: spec.subtopicId,
      sourceFile: spec.sourceFile,
      pdfPage: spec.pdfPage,
      bookPage: spec.bookPage,
    };
  })
  .map(enrichVisualSpec);

const BY_BLOCK_ID = new Map<string, VisualExplanationSpec>();
const BY_SUBTOPIC_ID = new Map<string, VisualExplanationSpec[]>();

for (const spec of ALL_VISUAL_SPECS) {
  BY_BLOCK_ID.set(spec.blockId, spec);
  const arr = BY_SUBTOPIC_ID.get(spec.subtopicId) ?? [];
  arr.push(spec);
  BY_SUBTOPIC_ID.set(spec.subtopicId, arr);
}

export function getVisualForBlock(blockId: string): VisualExplanationSpec | undefined {
  return BY_BLOCK_ID.get(blockId);
}

export function getVisualsForSubtopic(subtopicId: string): VisualExplanationSpec[] {
  return BY_SUBTOPIC_ID.get(subtopicId) ?? [];
}

export function getAllVisualBlockIds(): string[] {
  return Array.from(BY_BLOCK_ID.keys());
}
