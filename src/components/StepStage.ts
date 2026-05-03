export function renderStepStage(
  container: HTMLElement,
  selectedStage: string,
  onSelect: (id: string) => void,
  onBack: () => void,
  onNext: () => void
) {
  const options = [
    { id: 'exploring', name: 'Exploring an idea', explanation: 'Initial concept stage and feasibility checking.' },
    { id: 'developing', name: 'Developing a design', explanation: 'Active creation of curricula or workflows.' },
    { id: 'preparing', name: 'Preparing for implementation', explanation: 'Finalizing details before rollout.' },
    { id: 'governance', name: 'Governance / approval stage', explanation: 'Seeking formal approval or audit readiness.' },
    { id: 'reviewing', name: 'Reviewing or improving', explanation: 'Optimising existing systems based on data.' },
  ];

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title">Where are you in your process?</h2>
      <p class="step-description">Maturity levels affect which tools are most relevant to your current needs.</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Early-stage projects focus on capability and definition (Layer 0-1), while later stages require evidence generation and change management (Layer 4). Identifying your stage prevents tool fatigue by prioritizing immediate needs.
    </div>
    <div class="options-grid">
      ${options.map(opt => `
        <div class="option-card ${selectedStage === opt.id ? 'selected' : ''}" data-id="${opt.id}">
          <div class="option-name">${opt.name}</div>
          <div class="option-explanation">${opt.explanation}</div>
        </div>
      `).join('')}
    </div>
    <div class="button-group">
      <button class="btn btn-secondary" id="back-btn">Back</button>
      <button class="btn btn-primary" id="next-btn" ${!selectedStage ? 'disabled' : ''}>Next</button>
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
