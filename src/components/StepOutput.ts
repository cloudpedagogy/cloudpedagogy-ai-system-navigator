export function renderStepOutput(
  container: HTMLElement,
  selectedOutputs: string[],
  onToggle: (id: string) => void,
  onBack: () => void,
  onNext: () => void
) {
  const options = [
    { id: 'structured-workflow', name: 'Structured workflow', explanation: 'Clear step-by-step processes for AI use.' },
    { id: 'risk-profile', name: 'Risk / governance profile', explanation: 'Identification and mitigation of AI risks.' },
    { id: 'ai-usage-guidance', name: 'AI usage guidance', explanation: 'Policies and advice for end-users.' },
    { id: 'capability-insight', name: 'Capability insight', explanation: 'Data on skills and readiness levels.' },
    { id: 'qa-evidence', name: 'QA evidence pack', explanation: 'Documentation for quality assurance and compliance.' },
    { id: 'decision-record', name: 'Decision record', explanation: 'A log of human accountability and rationale.' },
  ];

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title">What do you need to produce?</h2>
      <p class="step-description">Choose the outputs you want to generate (select one or more).</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Outputs define the success of your AI system. A "Decision record" is critical for accountability, while a "QA evidence pack" is essential for formal accreditation and institutional review.
    </div>
    <div class="options-grid">
      ${options.map(opt => `
        <div class="option-card ${selectedOutputs.includes(opt.id) ? 'selected' : ''}" data-id="${opt.id}">
          <div style="display: flex; align-items: center;">
            <div class="multi-select-indicator"></div>
            <div class="option-name">${opt.name}</div>
          </div>
          <div class="option-explanation" style="margin-left: 1.75rem;">${opt.explanation}</div>
        </div>
      `).join('')}
    </div>
    <div class="button-group">
      <button class="btn btn-secondary" id="back-btn">Back</button>
      <button class="btn btn-primary" id="next-btn" ${selectedOutputs.length === 0 ? 'disabled' : ''}>Show Recommended Pathway</button>
    </div>
  `;

  container.querySelectorAll('.option-card').forEach(card => {
    card.addEventListener('click', () => {
      onToggle(card.getAttribute('data-id') || '');
    });
  });

  container.querySelector('#back-btn')?.addEventListener('click', onBack);
  container.querySelector('#next-btn')?.addEventListener('click', onNext);
}
