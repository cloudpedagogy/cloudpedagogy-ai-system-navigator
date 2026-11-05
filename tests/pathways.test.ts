import { describe, it, expect } from 'vitest';
import { pathways, findPathway, recommendPathway } from '../src/data/pathways';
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

  describe('Context-Aware Governance Pathway Refinement (Batch 2)', () => {
    it('selects the primary pathway based on context across all 7 contexts', () => {
      const contexts = ['curriculum', 'assessment', 'workflow-gov', 'capability', 'research', 'qa', 'general'];
      for (const ctx of contexts) {
        const rec = recommendPathway(ctx, 'exploring', []);
        expect(rec.context).toBe(ctx);
        expect(rec.pathway).toBeDefined();
        expect(rec.recommendedTools.length).toBeGreaterThan(0);
      }
    });

    it('anchors Layer 0 Governance Passport as mandatory foundation for governance pathways', () => {
      const govContexts = ['curriculum', 'assessment', 'workflow-gov', 'research', 'qa', 'general'];
      for (const ctx of govContexts) {
        const rec = recommendPathway(ctx, 'exploring', []);
        const firstTool = rec.recommendedTools[0];
        expect(firstTool.tool.id).toBe('gov-passport');
        expect(firstTool.role).toBe('mandatory-foundation');
        expect(firstTool.tool.layer).toBe('0');
        expect(firstTool.rationale).toContain('Mandatory system definition prerequisite');
      }
    });

    it('anchors Layer 1A Capability Assessment as mandatory foundation for capability pathway', () => {
      const rec = recommendPathway('capability', 'exploring', []);
      const firstTool = rec.recommendedTools[0];
      expect(firstTool.tool.id).toBe('cap-self-assessment');
      expect(firstTool.role).toBe('mandatory-foundation');
      expect(firstTool.tool.layer).toBe('1');
      expect(firstTool.rationale).toContain('Foundational capability baseline');
    });

    it('demonstrates stage-dependent tailoring in curriculum context', () => {
      // Exploring stage defers change management and focuses on alignment/readiness
      const exploringRec = recommendPathway('curriculum', 'exploring', ['structured-workflow']);
      const exploringToolIds = exploringRec.recommendedTools.map(t => t.tool.id);
      expect(exploringToolIds).not.toContain('curr-change-mgr');
      const deferredInOptional = exploringRec.optionalTools.some(t => t.tool.id === 'curr-change-mgr');
      expect(deferredInOptional).toBe(true);

      // Governance stage includes change management in recommended sequence
      const govRec = recommendPathway('curriculum', 'governance', ['structured-workflow']);
      const govToolIds = govRec.recommendedTools.map(t => t.tool.id);
      expect(govToolIds).toContain('curr-change-mgr');
    });

    it('demonstrates stage-dependent tailoring in strategic governance pathway', () => {
      // Exploring stage defers post-deployment incident monitoring
      const exploringRec = recommendPathway('workflow-gov', 'exploring', ['risk-profile']);
      const exploringIds = exploringRec.recommendedTools.map(t => t.tool.id);
      expect(exploringIds).not.toContain('ai-incident-register');

      // Reviewing stage prioritizes active incident monitoring and maturity benchmarking
      const reviewingRec = recommendPathway('workflow-gov', 'reviewing', ['decision-record']);
      const reviewingIds = reviewingRec.recommendedTools.map(t => t.tool.id);
      expect(reviewingIds).toContain('ai-incident-register');
      expect(reviewingIds).toContain('gov-maturity');
    });

    it('demonstrates output-dependent tailoring', () => {
      // Selecting qa-evidence injects evidence-gen
      const recWithQA = recommendPathway('curriculum', 'developing', ['qa-evidence']);
      const qaItem = recWithQA.recommendedTools.find(t => t.tool.id === 'evidence-gen');
      expect(qaItem).toBeDefined();
      expect(qaItem?.role).toBe('tailored-step');
      expect(qaItem?.rationale).toContain('Tailored for QA Evidence Pack');

      // Selecting decision-record injects human-ai-decision
      const recWithDecision = recommendPathway('curriculum', 'developing', ['decision-record']);
      const decisionItem = recWithDecision.recommendedTools.find(t => t.tool.id === 'human-ai-decision');
      expect(decisionItem).toBeDefined();
      expect(decisionItem?.role).toBe('tailored-step');
      expect(decisionItem?.rationale).toContain('Tailored for Decision Record');

      // Selecting risk-profile injects gov-risk-scanner
      const recWithRisk = recommendPathway('curriculum', 'developing', ['risk-profile']);
      const riskItem = recWithRisk.recommendedTools.find(t => t.tool.id === 'gov-risk-scanner');
      expect(riskItem).toBeDefined();
      expect(riskItem?.role).toBe('tailored-step');
      expect(riskItem?.rationale).toContain('Tailored for Risk/Governance Profile');
    });

    it('produces distinct, meaningful recommendations for different combinations (Scenarios A, B, C)', () => {
      // Scenario A: Curriculum exploring with workflow
      const scenarioA = recommendPathway('curriculum', 'exploring', ['structured-workflow']);
      const idsA = scenarioA.recommendedTools.map(t => t.tool.id);

      // Scenario B: Curriculum governance with QA evidence and risk profile
      const scenarioB = recommendPathway('curriculum', 'governance', ['qa-evidence', 'risk-profile']);
      const idsB = scenarioB.recommendedTools.map(t => t.tool.id);

      // Scenario C: Governance workflow reviewing with decision record
      const scenarioC = recommendPathway('workflow-gov', 'reviewing', ['decision-record']);
      const idsC = scenarioC.recommendedTools.map(t => t.tool.id);

      // Verify Scenario A and B differ substantially despite sharing the same curriculum context
      expect(idsA).not.toEqual(idsB);
      expect(idsB).toContain('gov-risk-scanner');
      expect(idsB).toContain('evidence-gen');
      expect(idsB).toContain('curr-change-mgr');
      expect(idsA).not.toContain('curr-change-mgr');

      // Verify Scenario C prioritizes operational review tools
      expect(idsC).toContain('ai-incident-register');
      expect(idsC).toContain('gov-maturity');
      expect(idsC).toContain('human-ai-decision');
    });

    it('preserves chronological workflow sequence rather than numerical layer ordering', () => {
      // 1. Curriculum: Alignment (Layer 2) must precede Refactoring (Layer 2)
      const currRec = recommendPathway('curriculum', 'developing', ['structured-workflow']);
      const currIds = currRec.recommendedTools.map(t => t.tool.id);
      const alignIdx = currIds.indexOf('curr-alignment');
      const refactorIdx = currIds.indexOf('curr-refactor');
      expect(alignIdx).toBeGreaterThanOrEqual(0);
      expect(refactorIdx).toBeGreaterThanOrEqual(0);
      expect(alignIdx).toBeLessThan(refactorIdx);

      // 2. Assessment: Assessment Design Engine (Layer 2) must precede AI Integrity Design Tool (Layer 2)
      const assessRec = recommendPathway('assessment', 'developing', ['ai-usage-guidance']);
      const assessIds = assessRec.recommendedTools.map(t => t.tool.id);
      const designIdx = assessIds.indexOf('assessment-design');
      const integrityIdx = assessIds.indexOf('ai-integrity');
      expect(designIdx).toBeGreaterThanOrEqual(0);
      expect(integrityIdx).toBeGreaterThanOrEqual(0);
      expect(designIdx).toBeLessThan(integrityIdx);

      // 3. Research: Research Workflow Engine (Layer 2) must precede Human-AI Decision Record and Incident Register (Layer 1B)
      const researchRec = recommendPathway('research', 'reviewing', ['decision-record']);
      const researchIds = researchRec.recommendedTools.map(t => t.tool.id);
      const wfIdx = researchIds.indexOf('research-wf');
      const decisionIdx = researchIds.indexOf('human-ai-decision');
      const incidentIdx = researchIds.indexOf('ai-incident-register');
      expect(wfIdx).toBeGreaterThanOrEqual(0);
      expect(decisionIdx).toBeGreaterThanOrEqual(0);
      expect(incidentIdx).toBeGreaterThanOrEqual(0);
      expect(wfIdx).toBeLessThan(decisionIdx);
      expect(wfIdx).toBeLessThan(incidentIdx);

      // 4. Evidence compilation follows the activities generating its evidence
      const qaRec = recommendPathway('curriculum', 'governance', ['qa-evidence', 'risk-profile']);
      const qaIds = qaRec.recommendedTools.map(t => t.tool.id);
      const evidenceIdx = qaIds.indexOf('evidence-gen');
      const riskScannerIdx = qaIds.indexOf('gov-risk-scanner');
      expect(evidenceIdx).toBeGreaterThan(riskScannerIdx);
    });

    it('handles AI Usage Guidance output with context-sensitive recommendations and outputGuidance notes', () => {
      // Assessment context
      const assessRec = recommendPathway('assessment', 'developing', ['ai-usage-guidance']);
      expect(assessRec.outputGuidance).toBeDefined();
      expect(assessRec.outputGuidance.length).toBeGreaterThan(0);
      expect(assessRec.outputGuidance.some(g => g.includes('student AI usage boundaries'))).toBe(true);
      expect(assessRec.recommendedTools.some(t => t.tool.id === 'ai-integrity')).toBe(true);

      // Curriculum context
      const currRec = recommendPathway('curriculum', 'exploring', ['ai-usage-guidance']);
      expect(currRec.outputGuidance.some(g => g.includes('pedagogical usage boundaries'))).toBe(true);
      expect(currRec.recommendedTools.some(t => t.tool.id === 'curr-alignment')).toBe(true);

      // Research context
      const researchRec = recommendPathway('research', 'preparing', ['ai-usage-guidance']);
      expect(researchRec.outputGuidance.some(g => g.includes('research ethics review'))).toBe(true);
      expect(researchRec.recommendedTools.some(t => t.tool.id === 'ai-ethics-review')).toBe(true);

      // Workflow governance context
      const govRec = recommendPathway('workflow-gov', 'governance', ['ai-usage-guidance']);
      expect(govRec.outputGuidance.some(g => g.includes('operational usage rules'))).toBe(true);
    });

    it('produces deterministic results on repeated invocations', () => {
      const run1 = recommendPathway('research', 'developing', ['decision-record', 'risk-profile']);
      const run2 = recommendPathway('research', 'developing', ['decision-record', 'risk-profile']);
      expect(run1).toEqual(run2);
    });

    it('includes AI Sustainability Impact Review and prioritizes it appropriately', () => {
      const recGov = recommendPathway('workflow-gov', 'governance', ['risk-profile']);
      const sustItem = recGov.recommendedTools.find(t => t.tool.id === 'ai-sustainability-impact-review');
      expect(sustItem).toBeDefined();
      expect(sustItem?.rationale).toContain('Prioritised for governance approval');

      // Check research pathway inclusion
      const recResearch = recommendPathway('research', 'preparing', ['decision-record']);
      const sustResearch = recResearch.recommendedTools.find(t => t.tool.id === 'ai-sustainability-impact-review');
      expect(sustResearch).toBeDefined();
    });

    it('handles unreachable trigger values as valid programmatic matching aliases', () => {
      // 12 extra triggers exist on governance-workflow-path
      const aliases = ['sustainability', 'maintainability', 'resilience', 'long-term viability'];
      for (const alias of aliases) {
        const rec = recommendPathway(alias, 'governance', ['risk-profile']);
        expect(rec.pathway.id).toBe('governance-workflow-path');
        expect(rec.recommendedTools.some(t => t.tool.id === 'ai-sustainability-impact-review')).toBe(true);
      }
    });

    it('includes appropriate stage guidance and non-regulatory advisory disclaimer', () => {
      const rec = recommendPathway('assessment', 'developing', ['qa-evidence']);
      expect(rec.stageGuidance).toContain('active workflow and component design');
      expect(rec.disclaimer).toContain('Advisory Note');
      expect(rec.disclaimer).toContain('do not constitute formal legal advice, regulatory compliance certification');
    });
  });
});
