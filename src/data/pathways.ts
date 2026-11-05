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
