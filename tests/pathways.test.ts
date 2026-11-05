import { describe, it, expect } from 'vitest';
import { pathways, findPathway } from '../src/data/pathways';
import { tools } from '../src/data/tools';

describe('Pathways regression tests', () => {
  const expectedPathwayIds = [
    'curriculum-design-path',
    'assessment-integrity-path',
    'governance-workflow-path',
    'capability-development-path',
    'research-governance-path',
    'qa-readiness-path',
    'general-exploration-path'
  ];

  it('contains all 7 baseline pathways with unique IDs', () => {
    expect(pathways.length).toBe(7);
    const ids = pathways.map(p => p.id);
    expect(new Set(ids).size).toBe(7);
    expect(ids).toEqual(expectedPathwayIds);
  });

  it('ensures every pathway step resolves to a valid tool definition in tools.ts', () => {
    const registeredToolIds = new Set(tools.map(t => t.id));

    for (const pathway of pathways) {
      expect(pathway.steps.length).toBeGreaterThan(0);
      for (const stepToolId of pathway.steps) {
        expect(
          registeredToolIds.has(stepToolId),
          `Pathway ${pathway.id} contains invalid tool reference: ${stepToolId}`
        ).toBe(true);
      }
    }
  });

  it('preserves AI Sustainability Impact Review in Strategic Governance Pathway steps and triggers', () => {
    const govPath = pathways.find(p => p.id === 'governance-workflow-path');
    expect(govPath).toBeDefined();
    expect(govPath?.steps).toContain('ai-sustainability-impact-review');

    // Verify ordering: ai-sustainability-impact-review sits between ai-ethics-review and human-ai-decision
    const ethicsIdx = govPath?.steps.indexOf('ai-ethics-review') ?? -1;
    const sustIdx = govPath?.steps.indexOf('ai-sustainability-impact-review') ?? -1;
    const humanAiIdx = govPath?.steps.indexOf('human-ai-decision') ?? -1;
    expect(ethicsIdx).toBeGreaterThanOrEqual(0);
    expect(sustIdx).toBe(ethicsIdx + 1);
    expect(humanAiIdx).toBe(sustIdx + 1);

    // Verify triggers include sustainability contexts
    expect(govPath?.triggers.context).toContain('sustainability');
    expect(govPath?.triggers.context).toContain('maintainability');
    expect(govPath?.triggers.context).toContain('resilience');
    expect(govPath?.triggers.context).toContain('long-term viability');
  });

  it('preserves AI Sustainability Impact Review in Research Integrity Pathway steps', () => {
    const researchPath = pathways.find(p => p.id === 'research-governance-path');
    expect(researchPath).toBeDefined();
    expect(researchPath?.steps).toContain('ai-sustainability-impact-review');

    const ethicsIdx = researchPath?.steps.indexOf('ai-ethics-review') ?? -1;
    const sustIdx = researchPath?.steps.indexOf('ai-sustainability-impact-review') ?? -1;
    const researchWfIdx = researchPath?.steps.indexOf('research-wf') ?? -1;
    expect(ethicsIdx).toBeGreaterThanOrEqual(0);
    expect(sustIdx).toBe(ethicsIdx + 1);
    expect(researchWfIdx).toBe(sustIdx + 1);
  });

  describe('Existing pathway-selection baseline behaviour', () => {
    it('selects the designated pathway for each known context', () => {
      expect(findPathway('curriculum', 'exploring', ['structured-workflow']).id).toBe('curriculum-design-path');
      expect(findPathway('assessment', 'developing', ['qa-evidence']).id).toBe('assessment-integrity-path');
      expect(findPathway('workflow-gov', 'governance', ['decision-record']).id).toBe('governance-workflow-path');
      expect(findPathway('capability', 'reviewing', ['capability-insight']).id).toBe('capability-development-path');
      expect(findPathway('research', 'exploring', ['risk-profile']).id).toBe('research-governance-path');
      expect(findPathway('qa', 'reviewing', ['qa-evidence']).id).toBe('qa-readiness-path');
      expect(findPathway('general', 'exploring', ['capability-insight']).id).toBe('general-exploration-path');
    });

    it('documents baseline finding: context score (+10) dominates stage (+5) and output (+2) weights', () => {
      // Even if stage and outputs do not match the curriculum pathway, curriculum context wins over general
      const result = findPathway('curriculum', 'reviewing', ['capability-insight']);
      expect(result.id).toBe('curriculum-design-path');
    });

    it('matches sustainability keyword triggers to Strategic Governance Pathway', () => {
      const result = findPathway('sustainability', 'governance', ['risk-profile']);
      expect(result.id).toBe('governance-workflow-path');
    });

    it('falls back to general pathway for unknown contexts', () => {
      const result = findPathway('unknown-context', 'exploring', []);
      expect(result.id).toBe('general-exploration-path');
    });
  });
});
