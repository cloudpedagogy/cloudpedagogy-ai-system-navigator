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
      <h2 class="step-title" tabindex="-1">Where are you in your process?</h2>
      <p class="step-description">Maturity levels affect which tools are most relevant to your current needs.</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Early-stage projects focus on capability and definition (Layer 0-1), while later stages require evidence generation and change management (Layer 4). Identifying your stage prevents tool fatigue by prioritizing immediate needs.
    </div>
    <fieldset class="step-fieldset">
      <legend class="visually-hidden">Choose your project stage</legend>
      <div class="options-grid">
        ${options.map(opt => `
          <label class="option-card ${selectedStage === opt.id ? 'selected' : ''}" for="stage-${opt.id}">
            <div class="option-card-header">
              <input 
                type="radio" 
                id="stage-${opt.id}" 
                name="stage" 
                value="${opt.id}" 
                class="option-input option-radio" 
                ${selectedStage === opt.id ? 'checked' : ''} 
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
      <button class="btn btn-primary" id="next-btn" type="button" ${!selectedStage ? 'disabled' : ''}>Next</button>
    </div>
  `;

  const radioInputs = container.querySelectorAll<HTMLInputElement>('input[name="stage"]');
  radioInputs.forEach(input => {
    input.addEventListener('change', () => {
      if (input.checked) {
        onSelect(input.value);
      }
    });
  });

  container.querySelector('#back-btn')?.addEventListener('click', onBack);
  container.querySelector('#next-btn')?.addEventListener('click', onNext);
}
