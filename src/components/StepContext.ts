export function renderStepContext(
  container: HTMLElement,
  selectedContext: string,
  onSelect: (id: string) => void,
  onBack: () => void,
  onNext: () => void
) {
  const options = [
    { id: 'curriculum', name: 'Curriculum design', explanation: 'Aligning learning outcomes with AI capabilities.' },
    { id: 'assessment', name: 'AI-aware assessment', explanation: 'Designing resilient and integrity-focused assessments.' },
    { id: 'workflow-gov', name: 'AI workflow governance', explanation: 'Building human-in-the-loop operational processes.' },
    { id: 'research', name: 'Research workflow', explanation: 'Governing AI use in academic and applied research.' },
    { id: 'capability', name: 'Capability assessment', explanation: 'Measuring and developing AI readiness and skills.' },
    { id: 'qa', name: 'QA / evidence preparation', explanation: 'Gathering evidence for quality assurance and audits.' },
    { id: 'general', name: 'General exploration', explanation: 'Broad mapping of AI potential and foundations.' },
  ];

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title">What are you trying to do with AI?</h2>
      <p class="step-description">Your context determines the type of system and the pathway of tools required.</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Selecting the right context ensures that governance requirements are balanced against innovation goals. A curriculum focus requires deeper alignment mapping, while a workflow focus emphasizes operational controls.
    </div>
    <div class="options-grid">
      ${options.map(opt => `
        <div class="option-card ${selectedContext === opt.id ? 'selected' : ''}" data-id="${opt.id}">
          <div class="option-name">${opt.name}</div>
          <div class="option-explanation">${opt.explanation}</div>
        </div>
      `).join('')}
    </div>
    <div class="button-group">
      <button class="btn btn-secondary" id="back-btn">Back</button>
      <button class="btn btn-primary" id="next-btn" ${!selectedContext ? 'disabled' : ''}>Next</button>
    </div>
  `;

  container.querySelectorAll('.option-card').forEach(card => {
    card.addEventListener('click', () => {
      onSelect(card.getAttribute('data-id') || '');
    });
  });

  container.querySelector('#back-btn')?.addEventListener('click', onBack);
  container.querySelector('#next-btn')?.addEventListener('click', onNext);
}
