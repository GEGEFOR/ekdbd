import React from 'react';
import { ReconstructionProps } from './reconstructionShared';
import { Fig01NetworkLinks } from './Fig01NetworkLinks';
import { Fig02PcmTiming } from './Fig02PcmTiming';
import { Fig03SamplingSpectra } from './Fig03SamplingSpectra';
import { Fig06TdmSchematic } from './Fig06TdmSchematic';
import { Fig07QuantizerChar } from './Fig07QuantizerChar';
import { Fig11LinearDecoder } from './Fig11LinearDecoder';
import { Fig12PdhHierarchies } from './Fig12PdhHierarchies';
import { Fig17PllSchematic } from './Fig17PllSchematic';
import { Fig19SyncReceiver } from './Fig19SyncReceiver';
import { Fig21MultiplexingTiming } from './Fig21MultiplexingTiming';
import { Fig24And25Clt } from './Fig24And25Clt';
import { Fig26FotsSchematic } from './Fig26FotsSchematic';
import { Fig27Stm1Matrix } from './Fig27Stm1Matrix';
import { Fig28SdhMuxTree } from './Fig28SdhMuxTree';
import { Fig34ByteInterleave } from './Fig34ByteInterleave';
import { Fig38AdmSmux } from './Fig38AdmSmux';
import { Fig43SoaAmp } from './Fig43SoaAmp';
import { Fig47To49Topologies } from './Fig47To49Topologies';
import { Fig52SyncStar } from './Fig52SyncStar';
import { Fig59WdmTransponders } from './Fig59WdmTransponders';
import { Fig66EdfaAmp } from './Fig66EdfaAmp';
import { Fig70UltraLongWdm } from './Fig70UltraLongWdm';
import { Fig74DwdmArch } from './Fig74DwdmArch';
import { Fig75WdmLines } from './Fig75WdmLines';
import { Fig76OpticalSpectrum } from './Fig76OpticalSpectrum';
import { Fig79OtnFrame } from './Fig79OtnFrame';
import { Fig80OtnMuxHierarchy } from './Fig80OtnMuxHierarchy';
import { Fig81OtnSwitch } from './Fig81OtnSwitch';

export type { ReconstructionLayers, ReconstructionProps } from './reconstructionShared';

export const RECONSTRUCTION_REGISTRY: Record<string, React.ComponentType<ReconstructionProps>> = {
  'fig-01': Fig01NetworkLinks,
  'fig-02': Fig02PcmTiming,
  'fig-03': Fig03SamplingSpectra,
  'fig-06': Fig06TdmSchematic,
  'fig-07': Fig07QuantizerChar,
  'fig-11': Fig11LinearDecoder,
  'fig-12': Fig12PdhHierarchies,
  'fig-17': Fig17PllSchematic,
  'fig-19': Fig19SyncReceiver,
  'fig-21': Fig21MultiplexingTiming,
  'fig-24-25': Fig24And25Clt,
  'fig-26': Fig26FotsSchematic,
  'fig-27': Fig27Stm1Matrix,
  'fig-28': Fig28SdhMuxTree,
  'fig-34': Fig34ByteInterleave,
  'fig-38': Fig38AdmSmux,
  'fig-43': Fig43SoaAmp,
  'fig-47-49': Fig47To49Topologies,
  'fig-52': Fig52SyncStar,
  'fig-59': Fig59WdmTransponders,
  'fig-66': Fig66EdfaAmp,
  'fig-70': Fig70UltraLongWdm,
  'fig-74': Fig74DwdmArch,
  'fig-75': Fig75WdmLines,
  'fig-76': Fig76OpticalSpectrum,
  'fig-79': Fig79OtnFrame,
  'fig-80': Fig80OtnMuxHierarchy,
  'fig-81': Fig81OtnSwitch,
};

export function getReconstructionComponent(
  reconstructionId?: string
): React.ComponentType<ReconstructionProps> | null {
  if (!reconstructionId) return null;
  return RECONSTRUCTION_REGISTRY[reconstructionId] ?? null;
}
