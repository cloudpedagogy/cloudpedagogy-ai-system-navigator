export function renderStepContext(
  container: HTMLElement,
  selectedContext: string,
  onSelect: (id: string) => void,
  onBack: () => void,
  onNext: () => void
) {
  const options = [
    { id: 'curriculum', name: 'Curriculum design', explanation: 'Aligning educational design and learning outcomes with capability frameworks and institutional governance.' },
    { id: 'assessment', name: 'AI-aware assessment', explanation: 'Designing academic integrity baselines and resilient assessments backed by auditable verification methods.' },
    { id: 'workflow-gov', name: 'AI workflow governance', explanation: 'Implementing operational governance, robust human-in-the-loop protocols, and active risk oversight.' },
    { id: 'research', name: 'Research workflow', explanation: 'Establishing ethical accountability, safety protocols, and strict oversight pathways for AI-supported research.' },
    { id: 'capability', name: 'Capability assessment', explanation: 'Mapping organizational AI capabilities, measuring governance literacy, and baselining strategic readiness.' },
    { id: 'qa', name: 'QA / evidence preparation', explanation: 'Compiling structured assurance evidence, building compliance trails, and preparing for external governance audits.' },
    { id: 'general', name: 'General exploration', explanation: 'Establishing foundational system objects, initial risk baselines, and exploratory governance pathways.' },
  ];

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title" tabindex="-1">What are you trying to do with AI?</h2>
      <p class="step-description">Your context determines the type of system and the pathway of tools required.</p>
    </div>
    <div class="decision-guidance">
      <strong>Why this matters:</strong>
      Selecting your system context maps out the precise oversight and accountability pathways required. Whether focusing on learning design or operational workflows, early contextual anchoring establishes a clear trajectory for assurance evidence, operational risk controls, and governance durability.
    </div>
    <fieldset class="step-fieldset">
      <legend class="visually-hidden">Choose your AI system context</legend>
      <div class="options-grid">
        ${options.map(opt => `
          <label class="option-card ${selectedContext === opt.id ? 'selected' : ''}" for="context-${opt.id}">
            <div class="option-card-header">
              <input 
                type="radio" 
                id="context-${opt.id}" 
                name="context" 
                value="${opt.id}" 
                class="option-input option-radio" 
                ${selectedContext === opt.id ? 'checked' : ''} 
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
      <button class="btn btn-primary" id="next-btn" type="button" ${!selectedContext ? 'disabled' : ''}>Next</button>
    </div>
  `;

  const radioInputs = container.querySelectorAll<HTMLInputElement>('input[name="context"]');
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
