import type { Tool } from './tools';
import { tools } from './tools';

export interface Pathway {
  id: string;
  name: string;
  triggers: {
    context: string[];
    stage: string[];
    output: string[];
  };
  steps: string[]; // Tool IDs
  explanation: string;
  finalOutcome: string;
}

export interface TailoredTool {
  tool: Tool;
  role: 'mandatory-foundation' | 'core-step' | 'tailored-step' | 'supporting-step';
  rationale: string;
}

export interface PathwayRecommendation {
  pathway: Pathway;
  context: string;
  stage: string;
  outputs: string[];
  recommendedTools: TailoredTool[];
  optionalTools: TailoredTool[];
  stageGuidance: string;
  outputGuidance: string[];
  disclaimer: string;
}

export const pathways: Pathway[] = [
  {
    id: 'curriculum-design-path',
    name: 'Curriculum Innovation Pathway',
    triggers: {
      context: ['curriculum'],
      stage: ['exploring', 'developing'],
      output: ['structured-workflow', 'ai-usage-guidance'],
    },
    steps: [
      'gov-passport',
      'curr-alignment',
      'curr-refactor',
      'cap-prog-mapping',
      'curr-change-mgr'
    ],
    explanation: 'This pathway guides you from initial system definition through curriculum alignment and automated refactoring, ensuring your programme is AI-ready and governed.',
    finalOutcome: 'An AI-aligned curriculum with clear governance and implementation tracking.',
  },
  {
    id: 'assessment-integrity-path',
    name: 'Assessment Integrity & Design Pathway',
    triggers: {
      context: ['assessment'],
      stage: ['developing', 'preparing'],
      output: ['qa-evidence', 'risk-profile'],
    },
    steps: [
      'gov-passport',
      'assessment-design',
      'ai-integrity',
      'wf-gov-designer',
      'evidence-gen'
    ],
    explanation: 'Focused on academic standards, this pathway helps you design resilient assessments and generate the necessary evidence for quality assurance.',
    finalOutcome: 'Robust, AI-resilient assessments with a complete QA evidence pack.',
  },
  {
    id: 'governance-workflow-path',
    name: 'Strategic Governance Pathway',
    triggers: {
      context: ['workflow-gov', 'sustainability', 'maintainability', 'resilience', 'long-term viability', 'vendor dependency', 'infrastructure dependency', 'organisational sustainability', 'capability sustainability', 'system longevity', 'scaling review', 'pre-deployment review', 'operational sustainability'],
      stage: ['governance', 'reviewing'],
      output: ['risk-profile', 'decision-record'],
    },
    steps: [
      'gov-passport',
      'wf-gov-designer',
      'gov-risk-scanner',
      'ai-ethics-review',
      'ai-sustainability-impact-review',
      'human-ai-decision',
      'ai-incident-register',
      'gov-maturity'
    ],
    explanation: 'A rigorous pathway for establishing, auditing, and maturing your AI governance framework and operational workflows.',
    finalOutcome: 'A high-maturity governance framework with active risk monitoring and decision logging.',
  },
  {
    id: 'capability-development-path',
    name: 'Capability Readiness Pathway',
    triggers: {
      context: ['capability'],
      stage: ['exploring', 'reviewing'],
      output: ['capability-insight'],
    },
    steps: [
      'cap-self-assessment',
      'cap-dashboard',
      'cap-gaps-risk',
      'cap-stress-test'
    ],
    explanation: 'Designed to baseline and stress-test your human capabilities, this pathway identifies risks and gaps without requiring full system governance initially.',
    finalOutcome: 'A clear understanding of organizational AI readiness and a roadmap for skill development.',
  },
  {
    id: 'research-governance-path',
    name: 'Research Integrity Pathway',
    triggers: {
      context: ['research'],
      stage: ['exploring', 'developing'],
      output: ['decision-record', 'risk-profile'],
    },
    steps: [
      'gov-passport',
      'ai-ethics-review',
      'ai-sustainability-impact-review',
      'research-wf',
      'human-ai-decision',
      'ai-incident-register',
      'evidence-gen'
    ],
    explanation: 'Ensures that AI-supported research follows ethical protocols and maintains a clear record of human accountability.',
    finalOutcome: 'Ethically governed research workflows with full traceability of human-AI interactions.',
  },
  {
    id: 'qa-readiness-path',
    name: 'QA & Evidence Readiness Pathway',
    triggers: {
      context: ['qa'],
      stage: ['reviewing', 'governance'],
      output: ['qa-evidence', 'decision-record'],
    },
    steps: [
      'gov-passport',
      'gov-risk-scanner',
      'ai-incident-register',
      'evidence-gen',
      'prog-gov-dashboard'
    ],
    explanation: 'Optimised for demonstrating compliance and quality, this pathway automates evidence gathering and provides high-level governance oversight.',
    finalOutcome: 'A comprehensive evidence pack ready for audit, backed by continuous governance monitoring.',
  },
  {
    id: 'general-exploration-path',
    name: 'AI System Foundations Pathway',
    triggers: {
      context: ['general'],
      stage: ['exploring'],
      output: ['structured-workflow', 'capability-insight'],
    },
    steps: [
      'gov-passport',
      'cap-self-assessment',
      'wf-gov-designer',
      'cap-studio'
    ],
    explanation: 'A broad entry point to help you define your system, assess readiness, and start building your first governed AI workflows.',
    finalOutcome: 'A defined AI system concept with a preliminary workflow and capability baseline.',
  }
];

export function findPathway(context: string, stage: string, selectedOutputs: string[]): Pathway {
  // Try to find the best match
  // 1. Filter by context
  // 2. Filter by stage
  // 3. Filter by output overlap
  
  const matches = pathways.filter(p => 
    p.triggers.context.includes(context) || p.triggers.context.includes('general')
  );

  if (matches.length === 0) return pathways[pathways.length - 1]; // Fallback to general

  // Sort by score
  const scored = matches.map(p => {
    let score = 0;
    if (p.triggers.context.includes(context)) score += 10;
    if (p.triggers.stage.includes(stage)) score += 5;
    const outputMatch = p.triggers.output.filter(o => selectedOutputs.includes(o)).length;
    score += outputMatch * 2;
    return { pathway: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  
  return scored[0].pathway;
}

export function recommendPathway(
  context: string,
  stage: string,
  selectedOutputs: string[]
): PathwayRecommendation {
  const pathway = findPathway(context, stage, selectedOutputs);

  // 1. Stage Guidance
  const stageGuidanceMap: Record<string, string> = {
    exploring: 'At the exploration stage, priority is placed on establishing core system definitions, baseline capability, and preliminary concepts before investing in operational workflows or change rollout.',
    developing: 'During the development stage, focus centers on active workflow and component design with embedded governance touchpoints and integrity controls.',
    preparing: 'In the preparation stage, priority shifts to pre-deployment gates: formal ethical reviews, sustainability assessments, and verification of human oversight.',
    governance: 'At the formal governance stage, recommendations emphasize rigorous risk scanning, ethical verification, sustainability review, decision logging, and compliance audit readiness.',
    reviewing: 'In the review stage, emphasis is placed on operational oversight, incident and near-miss monitoring, continuous improvement, and governance maturity benchmarking.',
  };
  const stageGuidance = stageGuidanceMap[stage] || 'Follow these stages to progress your AI-supported system responsibly.';

  // 2. Mandatory Foundation
  const isCapabilityPath = pathway.id === 'capability-development-path';
  const foundationToolId = isCapabilityPath ? 'cap-self-assessment' : 'gov-passport';
  const foundationTool = tools.find(t => t.id === foundationToolId);

  const recommendedSequence: TailoredTool[] = [];
  const optionalList: TailoredTool[] = [];

  if (foundationTool) {
    recommendedSequence.push({
      tool: foundationTool,
      role: 'mandatory-foundation',
      rationale: isCapabilityPath
        ? 'Foundational capability baseline: assesses individual and team AI literacy before undertaking strategic development.'
        : 'Mandatory system definition prerequisite: establishes core model, data, risk, and oversight baseline before deeper implementation.',
    });
  }

  const isEarlyStage = stage === 'exploring';
  const isReviewStage = stage === 'reviewing';
  const isGovStage = stage === 'governance' || stage === 'preparing';

  // 3. Process core steps from pathway definition preserving relative domain order
  for (const stepId of pathway.steps) {
    if (stepId === foundationToolId) continue;
    const tool = tools.find(t => t.id === stepId);
    if (!tool) continue;

    // In early exploration, defer post-deployment monitoring and rollout change management
    if (isEarlyStage && (stepId === 'curr-change-mgr' || stepId === 'ai-incident-register' || stepId === 'gov-maturity')) {
      optionalList.push({
        tool,
        role: 'supporting-step',
        rationale: `Deferred for early-stage exploration: ${tool.rationale.toLowerCase()} (relevant once active rollout or review begins).`,
      });
      continue;
    }

    // In early exploration, pre-deployment ethics and sustainability reviews are secondary unless risk profile output is requested
    if (isEarlyStage && (stepId === 'ai-ethics-review' || stepId === 'ai-sustainability-impact-review') && !selectedOutputs.includes('risk-profile')) {
      optionalList.push({
        tool,
        role: 'supporting-step',
        rationale: `Pre-deployment review step: conduct formal ${tool.name} prior to institutional approval or rollout.`,
      });
      continue;
    }

    let rationale = tool.rationale;
    if (isReviewStage && (stepId === 'ai-incident-register' || stepId === 'gov-maturity')) {
      rationale = `Prioritised for operational review: ${tool.rationale}`;
    } else if (isGovStage && (stepId === 'gov-risk-scanner' || stepId === 'ai-ethics-review' || stepId === 'ai-sustainability-impact-review')) {
      rationale = `Prioritised for governance approval: ${tool.rationale}`;
    }

    recommendedSequence.push({
      tool,
      role: 'core-step',
      rationale,
    });
  }

  // 4. Output-Driven Tailoring: position injected tools deterministically
  const outputGuidance: string[] = [];

  const injectOrElevate = (
    toolId: string,
    role: TailoredTool['role'],
    rationale: string,
    placement: 'after-foundation' | 'mid-design' | 'pre-evidence' | 'at-end'
  ) => {
    const existingIdx = recommendedSequence.findIndex(item => item.tool.id === toolId);
    if (existingIdx !== -1) {
      recommendedSequence[existingIdx].role = role;
      recommendedSequence[existingIdx].rationale = rationale;
      return;
    }

    const tool = tools.find(t => t.id === toolId);
    if (!tool) return;

    const newItem: TailoredTool = { tool, role, rationale };

    if (placement === 'after-foundation') {
      recommendedSequence.splice(1, 0, newItem);
    } else if (placement === 'at-end') {
      const changeMgrIdx = recommendedSequence.findIndex(item => item.tool.id === 'curr-change-mgr');
      if (changeMgrIdx !== -1) {
        recommendedSequence.splice(changeMgrIdx, 0, newItem);
      } else {
        recommendedSequence.push(newItem);
      }
    } else if (placement === 'mid-design') {
      const lateIdx = recommendedSequence.findIndex(item => 
        item.tool.id === 'curr-change-mgr' || item.tool.id === 'evidence-gen' || item.tool.id === 'ai-incident-register'
      );
      if (lateIdx !== -1) {
        recommendedSequence.splice(lateIdx, 0, newItem);
      } else {
        recommendedSequence.push(newItem);
      }
    } else if (placement === 'pre-evidence') {
      const evidenceIdx = recommendedSequence.findIndex(item => item.tool.id === 'evidence-gen');
      if (evidenceIdx !== -1) {
        recommendedSequence.splice(evidenceIdx, 0, newItem);
      } else {
        const changeIdx = recommendedSequence.findIndex(item => item.tool.id === 'curr-change-mgr');
        if (changeIdx !== -1) {
          recommendedSequence.splice(changeIdx, 0, newItem);
        } else {
          recommendedSequence.push(newItem);
        }
      }
    }
  };

  for (const out of selectedOutputs) {
    switch (out) {
      case 'structured-workflow': {
        const isAlreadyInPathway = pathway.steps.includes('wf-gov-designer');
        injectOrElevate(
          'wf-gov-designer',
          isAlreadyInPathway ? 'core-step' : 'tailored-step',
          'Tailored for Structured Workflow: maps out human-in-the-loop controls and process touchpoints.',
          'mid-design'
        );
        outputGuidance.push('Structured workflow output selected: workflow governance designer included with embedded human-in-the-loop oversight.');
        break;
      }
      case 'risk-profile': {
        const isAlreadyInPathway = pathway.steps.includes('gov-risk-scanner');
        injectOrElevate(
          'gov-risk-scanner',
          isAlreadyInPathway ? 'core-step' : 'tailored-step',
          'Tailored for Risk/Governance Profile: scans workflows to uncover governance gaps and operational risks.',
          'mid-design'
        );
        outputGuidance.push('Risk profile output selected: governance risk scanning included to evaluate operational vulnerabilities.');
        break;
      }
      case 'qa-evidence': {
        const isAlreadyInPathway = pathway.steps.includes('evidence-gen');
        injectOrElevate(
          'evidence-gen',
          isAlreadyInPathway ? 'core-step' : 'tailored-step',
          'Tailored for QA Evidence Pack: automates compilation of auditable governance evidence and compliance records.',
          'at-end'
        );
        outputGuidance.push('QA evidence pack output selected: automated evidence pack generator positioned to compile audit documentation.');
        break;
      }
      case 'decision-record': {
        const isAlreadyInPathway = pathway.steps.includes('human-ai-decision');
        injectOrElevate(
          'human-ai-decision',
          isAlreadyInPathway ? 'core-step' : 'tailored-step',
          'Tailored for Decision Record: provides traceable records of human interventions and accountability.',
          'pre-evidence'
        );
        outputGuidance.push('Decision record output selected: human–AI decision logging tool included for accountability tracking.');
        break;
      }
      case 'capability-insight': {
        const isAlreadyInPathway = pathway.steps.includes('cap-self-assessment');
        injectOrElevate(
          'cap-self-assessment',
          isAlreadyInPathway ? 'core-step' : 'tailored-step',
          'Tailored for Capability Insight: baselines team skills and identifies literacy gaps.',
          'after-foundation'
        );
        outputGuidance.push('Capability insight output selected: capability assessment included to baseline team AI readiness.');
        break;
      }
      case 'ai-usage-guidance': {
        if (context === 'assessment') {
          injectOrElevate(
            'ai-integrity',
            'tailored-step',
            'Tailored for AI Usage Guidance: establishes institutional assessment integrity baselines, student AI use boundaries, and mitigation strategies.',
            'mid-design'
          );
          outputGuidance.push('AI usage guidance selected: prioritised assessment integrity design to define student AI usage boundaries and verification rules.');
        } else if (context === 'curriculum') {
          const isProgMappingInSeq = recommendedSequence.some(item => item.tool.id === 'cap-prog-mapping');
          if (isProgMappingInSeq) {
            injectOrElevate(
              'cap-prog-mapping',
              'tailored-step',
              'Tailored for AI Usage Guidance: maps responsible AI capability standards and learning boundaries across academic modules.',
              'mid-design'
            );
          } else {
            injectOrElevate(
              'wf-gov-designer',
              'tailored-step',
              'Tailored for AI Usage Guidance: defines curriculum governance controls and pedagogical AI usage boundaries.',
              'mid-design'
            );
          }
          outputGuidance.push('AI usage guidance selected: aligned programme modules with responsible AI literacy and pedagogical usage boundaries (note: institutional policy drafting is handled at the institutional level).');
        } else if (context === 'research') {
          injectOrElevate(
            'ai-ethics-review',
            'tailored-step',
            'Tailored for AI Usage Guidance: establishes research protocol boundaries, ethical AI disclosures, and researcher accountability standards.',
            'mid-design'
          );
          outputGuidance.push('AI usage guidance selected: embedded research ethics review and protocol guidelines for responsible AI utilization in academic investigation.');
        } else if (context === 'capability') {
          injectOrElevate(
            'cap-self-assessment',
            'tailored-step',
            'Tailored for AI Usage Guidance: benchmarks team understanding of institutional AI usage policies and responsible conduct.',
            'after-foundation'
          );
          outputGuidance.push('AI usage guidance selected: baselines staff governance literacy and awareness of safe AI usage guidelines.');
        } else {
          injectOrElevate(
            'wf-gov-designer',
            'tailored-step',
            'Tailored for AI Usage Guidance: defines initial human oversight rules and operational boundaries for AI use.',
            'mid-design'
          );
          outputGuidance.push('AI usage guidance selected: embedded core human oversight controls and operational usage rules.');
        }
        break;
      }
    }
  }

  // 5. Populate optional supporting tools with complementary tools and remaining pathway steps
  for (const stepId of pathway.steps) {
    if (!recommendedSequence.some(item => item.tool.id === stepId) && !optionalList.some(item => item.tool.id === stepId)) {
      const tool = tools.find(t => t.id === stepId);
      if (tool) {
        optionalList.push({
          tool,
          role: 'supporting-step',
          rationale: tool.rationale,
        });
      }
    }
  }

  // Add complementary high-value governance tools to optional if not already recommended
  const complementaryIds = ['wf-gov-designer', 'gov-risk-scanner', 'human-ai-decision', 'evidence-gen'];
  for (const compId of complementaryIds) {
    if (!recommendedSequence.some(item => item.tool.id === compId) && !optionalList.some(item => item.tool.id === compId)) {
      const compTool = tools.find(t => t.id === compId);
      if (compTool) {
        optionalList.push({
          tool: compTool,
          role: 'supporting-step',
          rationale: compTool.rationale,
        });
      }
    }
  }

  // Remove any tool from optional that ended up in recommended
  const recommendedIds = new Set(recommendedSequence.map(item => item.tool.id));
  const optionalTools = optionalList.filter(item => !recommendedIds.has(item.tool.id));

  const disclaimer = 'Advisory Note: Recommendations provide structured guidance for educational and institutional governance. They do not constitute formal legal advice, regulatory compliance certification, or binding approval under statutory frameworks.';

  return {
    pathway,
    context,
    stage,
    outputs: selectedOutputs,
    recommendedTools: recommendedSequence,
    optionalTools,
    stageGuidance,
    outputGuidance,
    disclaimer,
  };
}
