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
      <h2 class="step-title" tabindex="-1">What do you need to produce?</h2>
      <p class="step-description">Choose the outputs you want to generate (select one or more).</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Outputs define the success of your AI system. A "Decision record" is critical for accountability, while a "QA evidence pack" is essential for formal accreditation and institutional review.
    </div>
    <fieldset class="step-fieldset">
      <legend class="visually-hidden">Choose the outputs you want to generate</legend>
      <div class="options-grid">
        ${options.map(opt => `
          <label class="option-card ${selectedOutputs.includes(opt.id) ? 'selected' : ''}" for="output-${opt.id}">
            <div class="option-card-header">
              <input 
                type="checkbox" 
                id="output-${opt.id}" 
                name="output" 
                value="${opt.id}" 
                class="option-input option-checkbox" 
                ${selectedOutputs.includes(opt.id) ? 'checked' : ''} 
              />
              <span class="option-name">${opt.name}</span>
            </div>
            <div class="option-explanation">${opt.explanation}</div>
          </label>
        `).join('')}
      </div>
    </fieldset>
    <div class="button-group">
      <button class="btn btn-secondary" id="back-btn" type="button">Back</button>
      <button class="btn btn-primary" id="next-btn" type="button" ${selectedOutputs.length === 0 ? 'disabled' : ''}>Show Recommended Pathway</button>
    </div>
  `;

  const checkboxes = container.querySelectorAll<HTMLInputElement>('input[name="output"]');
  checkboxes.forEach(input => {
    input.addEventListener('change', () => {
      onToggle(input.value);
    });
  });

  container.querySelector('#back-btn')?.addEventListener('click', onBack);
  container.querySelector('#next-btn')?.addEventListener('click', onNext);
}
