import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { MERGED_KNOWLEDGE_BASE } from '../data/index';
import {
  ALL_VISUAL_SPECS,
  computeAmiEncoding,
  computeCoderSteps,
  computeOpticalBudget,
  computeOtnAndWdm,
  computeQuantization,
  computeSamplingSpectrum,
  computeStmStats,
  computeStuffingSimulation,
  getVisualForBlock,
  getVisualsForSubtopic,
} from './index';

test('computeSamplingSpectrum detects clean band and aliasing correctly', () => {
  const clean = computeSamplingSpectrum(3.4, 8, 8);
  assert.equal(clean.minSampleKHz, 6.8);
  assert.equal(clean.guardBandKHz, 1.2);
  assert.equal(clean.hasAliasing, false);
  assert.equal(clean.foldbackKHz, null);
  assert.equal(clean.bitrateKbps, 64);
  assert.equal(clean.samplePeriodUs, 125);
  assert.equal(clean.levels, 256);

  const alias = computeSamplingSpectrum(3.4, 5, 8);
  assert.equal(alias.hasAliasing, true);
  assert.equal(alias.guardBandKHz, -1.8);
  assert.equal(alias.foldbackKHz, 1.6);
});

test('computeQuantization calculates Δ, Δ²/12, SNR, and clipping flag', () => {
  const normal = computeQuantization(4, 8, 1.25);
  assert.equal(normal.levels, 256);
  assert.equal(normal.isClipped, false);
  assert.ok(Math.abs(normal.noisePower - (normal.stepDelta ** 2) / 12) < 1e-5);
  assert.ok(normal.snrDb > 49 && normal.snrDb < 50.5);
  assert.equal(normal.codeBinary.length, 8);

  const clipped = computeQuantization(4, 4, 6.5);
  assert.equal(clipped.isClipped, true);
  assert.equal(clipped.levelIndex, 15);
});

test('computeCoderSteps matches textbook Tables 1 and 2 for ±105.3Δ', () => {
  const uni = computeCoderSteps(105.3, false);
  assert.equal(uni.codeword, '01101001');
  assert.equal(uni.reconstructedDelta, 105);
  assert.ok(Math.abs(uni.finalResidualDelta - 0.3) < 0.001);
  assert.equal(uni.rows.length, 8);

  const bi = computeCoderSteps(-105.3, true);
  assert.equal(bi.signBit, '0');
  assert.equal(bi.magnitudeBits, '1101001');
  assert.equal(bi.codeword, '01101001');
  assert.equal(bi.reconstructedDelta, -105);
  assert.ok(Math.abs(bi.finalResidualDelta - 0.3) < 0.001);
});

test('computeStuffingSimulation distinguishes positive, negative, and synchronized modes', () => {
  const pos = computeStuffingSimulation(2048, 2054, 20);
  assert.equal(pos.stuffingType, 'positive');
  assert.ok(pos.points.some((p) => p.event === 'positive_stuff' && p.kss === '111'));

  const neg = computeStuffingSimulation(2054, 2048, 20);
  assert.equal(neg.stuffingType, 'negative');
  assert.ok(neg.points.some((p) => p.event === 'negative_stuff' && p.kss === '000'));

  const sync = computeStuffingSimulation(2048, 2048, 12);
  assert.equal(sync.stuffingType, 'synchronized');
  assert.equal(sync.periodCycles, null);
  assert.ok(sync.points.every((p) => p.event === 'none'));
});

test('computeStmStats returns exact ITU-T STM-1 and STM-64 metrics', () => {
  const stm1 = computeStmStats(1);
  assert.equal(stm1.totalCols, 270);
  assert.equal(stm1.totalBytes, 2430);
  assert.equal(stm1.sohBytes, 81);
  assert.equal(stm1.payloadBytes, 2349);
  assert.equal(stm1.bitrateMbps, 155.52);
  assert.equal(stm1.sohBitrateMbps, 5.184);
  assert.equal(stm1.payloadBitrateMbps, 150.336);
  assert.equal(stm1.e1Capacity, 63);

  const stm64 = computeStmStats(64);
  assert.equal(stm64.e1Capacity, 4032);
  assert.ok(Math.abs(stm64.bitrateMbps - 9953.28) < 0.01);
});

test('computeOpticalBudget evaluates link viability with and without EDFA', () => {
  const withoutAmp = computeOpticalBudget({
    txPowerDbm: 2,
    rxSensitivityDbm: -24,
    distanceKm: 130,
    fiberLossDbPerKm: 0.22,
    spliceCount: 25,
    spliceLossDb: 0.08,
    connectorCount: 2,
    connectorLossDb: 0.5,
    systemMarginDb: 3,
    amplifierGainDb: 0,
    amplifierAtKm: 65,
  });
  assert.equal(withoutAmp.isLinkViable, false);
  assert.ok(withoutAmp.powerMarginDb < 0);

  const withAmp = computeOpticalBudget({
    txPowerDbm: 2,
    rxSensitivityDbm: -24,
    distanceKm: 130,
    fiberLossDbPerKm: 0.22,
    spliceCount: 25,
    spliceLossDb: 0.08,
    connectorCount: 2,
    connectorLossDb: 0.5,
    systemMarginDb: 3,
    amplifierGainDb: 20,
    amplifierAtKm: 65,
  });
  assert.equal(withAmp.isLinkViable, true);
  assert.ok(withAmp.powerMarginDb > 10);
});

test('computeOtnAndWdm computes OTU2 10.709 Gbps from STM-64 9.953 Gbps', () => {
  const res = computeOtnAndWdm(80, 9.953);
  assert.ok(Math.abs(res.otuRateGbps - 10.709) < 0.005);
  assert.ok(res.totalOtuTbps > res.totalClientTbps);
});

test('computeAmiEncoding alternates polarity and flags bipolar violations', () => {
  const ok = computeAmiEncoding('10110010');
  assert.deepEqual(
    ok.symbols.map((s) => s.level),
    [1, 0, -1, 1, 0, 0, -1, 0]
  );
  assert.equal(ok.violationIndices.length, 0);
  assert.equal(ok.dcBalance, 0);

  const bad = computeAmiEncoding('10110010', 2);
  assert.ok(bad.violationIndices.length > 0);
});

test('all visual registry entries map to real blocks, images, nodes, and edges', () => {
  const allBlockIds = new Set<string>();
  for (const topic of MERGED_KNOWLEDGE_BASE.topics) {
    for (const sub of topic.subtopics) {
      for (const blk of sub.blocks) {
        allBlockIds.add(blk.id);
      }
    }
  }

  assert.ok(ALL_VISUAL_SPECS.length >= 25);

  const seenIds = new Set<string>();
  for (const spec of ALL_VISUAL_SPECS) {
    assert.ok(!seenIds.has(spec.id), `Duplicate spec id: ${spec.id}`);
    seenIds.add(spec.id);

    assert.ok(allBlockIds.has(spec.blockId), `Missing blockId in KB: ${spec.blockId}`);
    assert.equal(getVisualForBlock(spec.blockId)?.id, spec.id);
    assert.ok(getVisualsForSubtopic(spec.subtopicId).some((s) => s.id === spec.id));

    // Verify original scan exists on disk
    const relPath = spec.originalImageUrl.replace(/^\//, '');
    const absPath = path.join(process.cwd(), 'public', relPath);
    assert.ok(fs.existsSync(absPath), `Missing image asset for ${spec.id}: ${absPath}`);

    const nodeIds = new Set(spec.nodes.map((n) => n.id));
    const edgeIds = new Set(spec.edges.map((e) => e.id));

    for (const edge of spec.edges) {
      assert.ok(nodeIds.has(edge.from), `${spec.id}: edge.from missing ${edge.from}`);
      assert.ok(nodeIds.has(edge.to), `${spec.id}: edge.to missing ${edge.to}`);
    }

    if (spec.kind === 'diagram') {
      assert.ok(spec.nodes.length >= 3, `${spec.id}: diagram needs >= 3 nodes`);
      assert.ok(spec.steps.length >= 3, `${spec.id}: diagram needs >= 3 steps`);
    }

    for (const step of spec.steps) {
      for (const nid of step.activeNodeIds) {
        assert.ok(nodeIds.has(nid), `${spec.id}/${step.id}: unknown node ${nid}`);
      }
      for (const eid of step.activeEdgeIds) {
        assert.ok(edgeIds.has(eid), `${spec.id}/${step.id}: unknown edge ${eid}`);
      }
      for (const tok of step.signalTokens ?? []) {
        assert.ok(edgeIds.has(tok.edgeId), `${spec.id}/${step.id}: token edge missing ${tok.edgeId}`);
      }
    }

    assert.ok(spec.deepGuide, `${spec.id}: missing deepGuide`);
    assert.ok(spec.legendItems && spec.legendItems.length > 0, `${spec.id}: missing legendItems`);

    for (const hs of spec.hotspots ?? []) {
      assert.ok(nodeIds.has(hs.nodeId), `${spec.id}: hotspot nodeId missing ${hs.nodeId}`);
      assert.ok(hs.x >= 0 && hs.x <= 100 && hs.y >= 0 && hs.y <= 100, `${spec.id}: hotspot out of bounds`);
      assert.ok(hs.width > 0 && hs.width <= 100 && hs.height > 0 && hs.height <= 100, `${spec.id}: hotspot invalid size`);
    }

    for (const q of spec.quiz ?? []) {
      if (q.relatedNodeId) {
        assert.ok(nodeIds.has(q.relatedNodeId), `${spec.id}/${q.id}: unknown relatedNodeId ${q.relatedNodeId}`);
      }
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${spec.id}/${q.id}: invalid correctIndex`);
    }

    for (const node of spec.nodes) {
      for (const rid of node.relatedNodeIds ?? []) {
        assert.ok(nodeIds.has(rid), `${spec.id}/${node.id}: unknown relatedNodeId ${rid}`);
      }
    }

    for (const cg of spec.compositeGroups ?? []) {
      for (const nid of cg.nodeIds) {
        assert.ok(nodeIds.has(nid), `${spec.id}/${cg.id}: unknown compositeGroup nodeId ${nid}`);
      }
      for (const lid of cg.linkedNodeIds ?? []) {
        assert.ok(nodeIds.has(lid), `${spec.id}/${cg.id}: unknown compositeGroup linkedNodeId ${lid}`);
      }
    }
  }
});

test('visual explanations cover 100% (46/46) of diagram/formula/process/table blocks', () => {
  const targetTypes = new Set(['diagram', 'formula', 'process', 'table', 'comparative_table']);
  const missing: string[] = [];
  let total = 0;

  for (const topic of MERGED_KNOWLEDGE_BASE.topics) {
    for (const sub of topic.subtopics) {
      for (const blk of sub.blocks) {
        if (targetTypes.has(blk.type)) {
          total++;
          if (!getVisualForBlock(blk.id)) {
            missing.push(`${blk.id} (${blk.type})`);
          }
        }
      }
    }
  }

  assert.equal(missing.length, 0, `Missing visual specs for: ${missing.join(', ')}`);
  assert.ok(total >= 46, `Expected >= 46 visualizable blocks, got ${total}`);
});

test('100% (28/28) of diagram specs have faithful reconstructionId and PDF hotspots', async () => {
  const { RECONSTRUCTION_REGISTRY } = await import('./reconstructions/index');
  const diagrams = ALL_VISUAL_SPECS.filter((s) => s.kind === 'diagram');
  assert.equal(diagrams.length, 28, `Expected 28 diagram specs, got ${diagrams.length}`);
  const missingRecon: string[] = [];
  const missingHotspots: string[] = [];

  for (const spec of diagrams) {
    if (!spec.reconstructionId || !RECONSTRUCTION_REGISTRY[spec.reconstructionId]) {
      missingRecon.push(`${spec.id} (${spec.reconstructionId ?? 'NONE'})`);
    }
    if (!spec.hotspots || spec.hotspots.length < 3) {
      missingHotspots.push(`${spec.id} (hs=${spec.hotspots?.length ?? 0})`);
    }
  }

  assert.equal(missingRecon.length, 0, `Diagrams missing reconstruction: ${missingRecon.join(', ')}`);
  assert.equal(missingHotspots.length, 0, `Diagrams missing >=3 PDF hotspots: ${missingHotspots.join(', ')}`);
});

