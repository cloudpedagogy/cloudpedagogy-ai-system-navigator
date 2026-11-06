import { describe, it, expect, beforeEach } from 'vitest';
import { App } from '../src/app';

describe('Wizard navigation, selection state, and accessibility', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    localStorage.clear();
    window.confirm = () => true;
    document.body.innerHTML = '<div id="app"></div>';
    container = document.getElementById('app') as HTMLDivElement;
  });

  it('initializes at Step 1 and focuses the step title', () => {
    const app = new App('app');
    app.init();

    expect(app.getState().step).toBe(1);
    const title = container.querySelector('.step-title');
    expect(title).toBeDefined();
    expect(title?.getAttribute('tabindex')).toBe('-1');
    expect(title?.textContent).toBe('Design your AI-supported system');

    const startBtn = container.querySelector<HTMLButtonElement>('#start-btn');
    expect(startBtn).toBeDefined();
    expect(startBtn?.getAttribute('type')).toBe('button');
  });

  it('navigates from Step 1 to Step 2 on clicking Start', () => {
    const app = new App('app');
    app.init();

    const startBtn = container.querySelector<HTMLButtonElement>('#start-btn');
    startBtn?.click();

    expect(app.getState().step).toBe(2);
    const title = container.querySelector('.step-title');
    expect(title?.textContent).toBe('What are you trying to do with AI?');
    expect(document.activeElement).toBe(title);
  });

  it('uses semantic fieldset and native radio inputs for Step 2 (Context)', () => {
    const app = new App('app');
    app.init();
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();

    const fieldset = container.querySelector('fieldset.step-fieldset');
    expect(fieldset).toBeDefined();
    const legend = fieldset?.querySelector('legend');
    expect(legend).toBeDefined();

    const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"][name="context"]');
    expect(radios.length).toBe(7);

    const nextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(nextBtn?.disabled).toBe(true);

    // Select "assessment" radio
    const assessmentRadio = container.querySelector<HTMLInputElement>('#context-assessment');
    expect(assessmentRadio).toBeDefined();
    assessmentRadio!.checked = true;
    assessmentRadio!.dispatchEvent(new Event('change'));

    expect(app.getState().context).toBe('assessment');
    const updatedNextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(updatedNextBtn?.disabled).toBe(false);
  });

  it('navigates to Step 3 and uses native radio inputs for Stage', () => {
    const app = new App('app');
    app.init();
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();

    const assessmentRadio = container.querySelector<HTMLInputElement>('#context-assessment');
    assessmentRadio!.checked = true;
    assessmentRadio!.dispatchEvent(new Event('change'));

    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    expect(app.getState().step).toBe(3);
    const title = container.querySelector('.step-title');
    expect(title?.textContent).toBe('Where are you in your process?');
    expect(document.activeElement).toBe(title);

    const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"][name="stage"]');
    expect(radios.length).toBe(5);

    const nextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(nextBtn?.disabled).toBe(true);

    const devRadio = container.querySelector<HTMLInputElement>('#stage-developing');
    devRadio!.checked = true;
    devRadio!.dispatchEvent(new Event('change'));

    expect(app.getState().stage).toBe('developing');
    const updatedNextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(updatedNextBtn?.disabled).toBe(false);
  });

  it('navigates to Step 4 and uses native checkboxes for Outputs', () => {
    const app = new App('app');
    app.init();
    // Step 1 -> 2
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();
    // Step 2 -> 3
    const contextRadio = container.querySelector<HTMLInputElement>('#context-assessment');
    contextRadio!.checked = true;
    contextRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 3 -> 4
    const stageRadio = container.querySelector<HTMLInputElement>('#stage-developing');
    stageRadio!.checked = true;
    stageRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    expect(app.getState().step).toBe(4);
    const title = container.querySelector('.step-title');
    expect(title?.textContent).toBe('What do you need to produce?');
    expect(document.activeElement).toBe(title);

    const checkboxes = container.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="output"]');
    expect(checkboxes.length).toBe(6);

    const nextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(nextBtn?.disabled).toBe(true);

    // Toggle two outputs
    const qaCb = container.querySelector<HTMLInputElement>('#output-qa-evidence');
    qaCb!.checked = true;
    qaCb!.dispatchEvent(new Event('change'));
    expect(app.getState().outputs).toContain('qa-evidence');

    const riskCb = container.querySelector<HTMLInputElement>('#output-risk-profile');
    riskCb!.checked = true;
    riskCb!.dispatchEvent(new Event('change'));
    expect(app.getState().outputs).toContain('risk-profile');

    const updatedNextBtn = container.querySelector<HTMLButtonElement>('#next-btn');
    expect(updatedNextBtn?.disabled).toBe(false);
  });

  it('supports Back navigation preserving selections', () => {
    const app = new App('app');
    app.init();
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();

    // Select context
    const contextRadio = container.querySelector<HTMLInputElement>('#context-curriculum');
    contextRadio!.checked = true;
    contextRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    expect(app.getState().step).toBe(3);

    // Click back to step 2
    container.querySelector<HTMLButtonElement>('#back-btn')?.click();
    expect(app.getState().step).toBe(2);

    // Verify context selection was preserved
    const radio = container.querySelector<HTMLInputElement>('#context-curriculum');
    expect(radio?.checked).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('#next-btn')?.disabled).toBe(false);
  });

  it('renders Step 5 results and allows resetting', () => {
    const app = new App('app');
    app.init();
    // Step 1
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();
    // Step 2
    const contextRadio = container.querySelector<HTMLInputElement>('#context-workflow-gov');
    contextRadio!.checked = true;
    contextRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 3
    const stageRadio = container.querySelector<HTMLInputElement>('#stage-governance');
    stageRadio!.checked = true;
    stageRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 4
    const outputCb = container.querySelector<HTMLInputElement>('#output-risk-profile');
    outputCb!.checked = true;
    outputCb!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Step 5
    expect(app.getState().step).toBe(5);
    const pathwayName = container.querySelector('.pathway-name');
    expect(pathwayName?.textContent).toBe('Strategic Governance Pathway');

    // Reset
    const resetBtn = container.querySelector<HTMLButtonElement>('#reset-btn');
    expect(resetBtn).toBeDefined();
    resetBtn?.click();

    expect(app.getState().step).toBe(1);
    expect(app.getState().context).toBe('');
    expect(app.getState().stage).toBe('');
    expect(app.getState().outputs).toEqual([]);
  });

  it('renders tailored recommendations on Step 5 and dynamically recalculates on answer revision', () => {
    const app = new App('app');
    app.init();
    // Step 1 -> 2
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();
    // Step 2: Curriculum
    const contextRadio = container.querySelector<HTMLInputElement>('#context-curriculum');
    contextRadio!.checked = true;
    contextRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 3: Exploring
    const stageRadio = container.querySelector<HTMLInputElement>('#stage-exploring');
    stageRadio!.checked = true;
    stageRadio!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 4: Structured workflow
    const outputCb = container.querySelector<HTMLInputElement>('#output-structured-workflow');
    outputCb!.checked = true;
    outputCb!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Verify initial Step 5 rendering
    expect(app.getState().step).toBe(5);
    const guidance = container.querySelector('.stage-guidance-card');
    expect(guidance?.textContent).toContain('exploration stage');
    const advisory = container.querySelector('.advisory-notice');
    expect(advisory?.textContent).toContain('Advisory Note');

    // Initially in exploring, curr-change-mgr is deferred to optional
    const primaryToolTitles = Array.from(
      container.querySelectorAll('.tool-list:not(.optional-pathway .tool-list) .tool-title')
    ).map(el => el.textContent);
    expect(primaryToolTitles).toContain('AI System Governance Passport');
    expect(primaryToolTitles).not.toContain('Curriculum Change Manager');

    const optionalToolTitles = Array.from(
      container.querySelectorAll('.optional-pathway .tool-title')
    ).map(el => el.textContent);
    expect(optionalToolTitles).toContain('Curriculum Change Manager');

    // Revise answer: restart and go through with governance stage and QA output
    const resetBtn = container.querySelector<HTMLButtonElement>('#reset-btn');
    resetBtn?.click();
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();

    // Context: Curriculum
    const ctx2 = container.querySelector<HTMLInputElement>('#context-curriculum');
    ctx2!.checked = true;
    ctx2!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Stage: Governance
    const stage2 = container.querySelector<HTMLInputElement>('#stage-governance');
    stage2!.checked = true;
    stage2!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Output: QA Evidence
    const out2 = container.querySelector<HTMLInputElement>('#output-qa-evidence');
    out2!.checked = true;
    out2!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Verify Step 5 recalculated dynamically
    expect(app.getState().step).toBe(5);
    const updatedGuidance = container.querySelector('.stage-guidance-card');
    expect(updatedGuidance?.textContent).toContain('formal governance stage');

    const updatedPrimaryTitles = Array.from(
      container.querySelectorAll('.tool-list:not(.optional-pathway .tool-list) .tool-title')
    ).map(el => el.textContent);
    // In governance stage with QA evidence, both Curriculum Change Manager and Evidence Pack Generator are recommended!
    expect(updatedPrimaryTitles).toContain('Curriculum Change Manager');
    expect(updatedPrimaryTitles).toContain('Evidence Pack Generator');
  });

  it('displays Deliverable Guidance card on Step 5 when AI Usage Guidance is selected', () => {
    const app = new App('app');
    app.init();
    // Step 1 -> 2
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();
    // Step 2: Assessment
    const ctx = container.querySelector<HTMLInputElement>('#context-assessment');
    ctx!.checked = true;
    ctx!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 3: Developing
    const stage = container.querySelector<HTMLInputElement>('#stage-developing');
    stage!.checked = true;
    stage!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();
    // Step 4: AI Usage Guidance
    const outGuidance = container.querySelector<HTMLInputElement>('#output-ai-usage-guidance');
    outGuidance!.checked = true;
    outGuidance!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Verify Step 5
    expect(app.getState().step).toBe(5);
    const outputCard = container.querySelector('.output-guidance-card');
    expect(outputCard).toBeDefined();
    expect(outputCard?.textContent).toContain('Deliverable Guidance & Tailoring Notes');
    expect(outputCard?.textContent).toContain('student AI usage boundaries');
  });

  it('captures optional system profile fields on Step 1', () => {
    const app = new App('app');
    app.init();

    const nameInput = container.querySelector<HTMLInputElement>('#profile-system-name');
    const deptInput = container.querySelector<HTMLInputElement>('#profile-department');
    const riskSelect = container.querySelector<HTMLSelectElement>('#profile-indicative-risk');
    const descTextarea = container.querySelector<HTMLTextAreaElement>('#profile-description');

    expect(nameInput).toBeDefined();
    expect(deptInput).toBeDefined();
    expect(riskSelect).toBeDefined();
    expect(descTextarea).toBeDefined();

    nameInput!.value = 'Student Chatbot';
    nameInput!.dispatchEvent(new Event('input'));

    deptInput!.value = 'Computer Science';
    deptInput!.dispatchEvent(new Event('input'));

    riskSelect!.value = 'medium';
    riskSelect!.dispatchEvent(new Event('change'));

    descTextarea!.value = 'Provides interactive coding help';
    descTextarea!.dispatchEvent(new Event('input'));

    const profile = app.getState().profile;
    expect(profile?.systemName).toBe('Student Chatbot');
    expect(profile?.department).toBe('Computer Science');
    expect(profile?.indicativeRisk).toBe('medium');
    expect(profile?.description).toBe('Provides interactive coding help');
  });

  it('autosaves draft to localStorage and restores valid draft state on app restart', () => {
    const app1 = new App('app');
    app1.init();

    // Fill profile on Step 1
    const nameInput = container.querySelector<HTMLInputElement>('#profile-system-name');
    nameInput!.value = 'Lab AI Assistant';
    nameInput!.dispatchEvent(new Event('input'));

    container.querySelector<HTMLButtonElement>('#start-btn')?.click();

    // Select context on Step 2
    const ctx = container.querySelector<HTMLInputElement>('#context-research');
    ctx!.checked = true;
    ctx!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    // Select stage on Step 3
    const stage = container.querySelector<HTMLInputElement>('#stage-developing');
    stage!.checked = true;
    stage!.dispatchEvent(new Event('change'));

    // Verify localStorage has saved draft at step 3
    const rawDraft = localStorage.getItem('cloudpedagogy_navigator_draft_v1');
    expect(rawDraft).not.toBeNull();
    const parsedDraft = JSON.parse(rawDraft!);
    expect(parsedDraft.step).toBe(3);
    expect(parsedDraft.context).toBe('research');
    expect(parsedDraft.stage).toBe('developing');
    expect(parsedDraft.profile.systemName).toBe('Lab AI Assistant');

    // Simulate page reload / new App instance
    document.body.innerHTML = '<div id="app"></div>';
    const app2 = new App('app');
    app2.init();

    // Verify restored state
    expect(app2.getState().step).toBe(3);
    expect(app2.getState().context).toBe('research');
    expect(app2.getState().stage).toBe('developing');
    expect(app2.getState().profile?.systemName).toBe('Lab AI Assistant');

    // Check DOM heading shows Step 3 title
    const title = document.querySelector('.step-title');
    expect(title?.textContent).toBe('Where are you in your process?');
  });

  it('renders system profile on Step 5, saves assessment, and manages history via modal', () => {
    // Mock window.confirm for deletion confirmation
    const originalConfirm = window.confirm;
    window.confirm = () => true;

    try {
      const app = new App('app');
      app.init();

      // Step 1: fill profile
      const nameInput = container.querySelector<HTMLInputElement>('#profile-system-name');
      nameInput!.value = 'Ethics Review Pilot';
      nameInput!.dispatchEvent(new Event('input'));
      const riskSelect = container.querySelector<HTMLSelectElement>('#profile-indicative-risk');
      riskSelect!.value = 'high';
      riskSelect!.dispatchEvent(new Event('change'));

      container.querySelector<HTMLButtonElement>('#start-btn')?.click();

      // Step 2: Context
      const ctx = container.querySelector<HTMLInputElement>('#context-research');
      ctx!.checked = true;
      ctx!.dispatchEvent(new Event('change'));
      container.querySelector<HTMLButtonElement>('#next-btn')?.click();

      // Step 3: Stage
      const stage = container.querySelector<HTMLInputElement>('#stage-governance');
      stage!.checked = true;
      stage!.dispatchEvent(new Event('change'));
      container.querySelector<HTMLButtonElement>('#next-btn')?.click();

      // Step 4: Outputs
      const out = container.querySelector<HTMLInputElement>('#output-decision-record');
      out!.checked = true;
      out!.dispatchEvent(new Event('change'));
      container.querySelector<HTMLButtonElement>('#next-btn')?.click();

      // Step 5: Verify profile summary
      expect(app.getState().step).toBe(5);
      const profileCard = container.querySelector('.profile-summary-card');
      expect(profileCard).toBeDefined();
      expect(profileCard?.textContent).toContain('Ethics Review Pilot');
      expect(profileCard?.textContent).toContain('HIGH RISK');

      // Save assessment
      const saveBtn = container.querySelector<HTMLButtonElement>('#save-assessment-btn');
      expect(saveBtn).toBeDefined();
      saveBtn?.click();

      const feedback = container.querySelector('.save-feedback-msg');
      expect(feedback?.textContent).toContain('Assessment saved to browser history');

      const savedBadge = container.querySelector('.saved-count-badge');
      expect(savedBadge?.textContent).toBe('1');

      // Open Saved Assessments Modal via Header button
      const headerBtn = container.querySelector<HTMLButtonElement>('#header-saved-btn');
      headerBtn?.click();

      const modal = document.querySelector('#saved-assessments-modal');
      expect(modal).toBeDefined();
      expect(modal?.textContent).toContain('Ethics Review Pilot');
      expect(modal?.textContent).toContain('HIGH RISK');

      // Test Duplicate as Draft
      const duplicateBtn = modal?.querySelector<HTMLButtonElement>('.btn-duplicate');
      expect(duplicateBtn).toBeDefined();
      duplicateBtn?.click();

      // Verify app navigated to Step 1 with duplicate draft
      expect(app.getState().step).toBe(1);
      expect(app.getState().profile?.systemName).toBe('Ethics Review Pilot (Copy)');
      expect(app.getState().context).toBe('research');

      // Open modal again and test Delete
      headerBtn?.click();
      const updatedModal = document.querySelector('#saved-assessments-modal');
      const deleteBtn = updatedModal?.querySelector<HTMLButtonElement>('.btn-delete');
      expect(deleteBtn).toBeDefined();
      deleteBtn?.click();

      // Verify empty state in modal
      expect(updatedModal?.textContent).toContain('No saved assessments found');

      // Close modal
      const closeBtn = updatedModal?.querySelector<HTMLButtonElement>('#modal-close-btn');
      closeBtn?.click();
      expect(document.querySelector('#saved-assessments-modal')).toBeNull();
    } finally {
      window.confirm = originalConfirm;
    }
  });

  it('restores multi-record backup archive seamlessly through the UI import control', async () => {
    const app = new App('app');
    app.init();

    // Open modal via header button
    container.querySelector<HTMLButtonElement>('#header-saved-btn')?.click();
    const modal = document.querySelector('#saved-assessments-modal');
    expect(modal).toBeDefined();

    const backupArchive = {
      app: 'cloudpedagogy-ai-system-navigator',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      type: 'navigator-backup',
      assessments: [
        {
          app: 'cloudpedagogy-ai-system-navigator',
          schemaVersion: 1,
          id: 'ui-backup-1',
          profile: { systemName: 'Restored System One', indicativeRisk: 'low' },
          selections: { context: 'curriculum', stage: 'exploring', outputs: [] },
          pathwayId: 'curriculum-path',
          pathwayName: 'Curriculum Path',
        },
        {
          app: 'cloudpedagogy-ai-system-navigator',
          schemaVersion: 1,
          id: 'ui-backup-2',
          profile: { systemName: 'Restored System Two', indicativeRisk: 'high' },
          selections: { context: 'research', stage: 'reviewing', outputs: [] },
          pathwayId: 'research-path',
          pathwayName: 'Research Path',
        }
      ]
    };

    const file = new File([JSON.stringify(backupArchive)], 'backup.json', { type: 'application/json' });
    const fileInput = modal?.querySelector<HTMLInputElement>('#import-json-input');
    expect(fileInput).toBeDefined();

    // Simulate file selection
    Object.defineProperty(fileInput, 'files', {
      value: [file],
      writable: true,
    });

    fileInput!.dispatchEvent(new Event('change'));

    // Wait for async file reading and state update
    await new Promise(resolve => setTimeout(resolve, 50));

    const statusMsg = modal?.querySelector('#import-status-msg');
    expect(statusMsg?.textContent).toContain('Successfully restored 2 assessments from backup archive');

    // Verify modal list contains both restored systems
    expect(modal?.textContent).toContain('Restored System One');
    expect(modal?.textContent).toContain('Restored System Two');
  });

  it('protects unsaved assessments on Step 5 reset: cancels reset when confirmation rejected and resets when confirmed', () => {
    const app = new App('app');
    app.init();

    // Navigate to Step 5
    container.querySelector<HTMLButtonElement>('#start-btn')?.click();
    const ctx = container.querySelector<HTMLInputElement>('#context-assessment');
    ctx!.checked = true;
    ctx!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    const stage = container.querySelector<HTMLInputElement>('#stage-developing');
    stage!.checked = true;
    stage!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    const out = container.querySelector<HTMLInputElement>('#output-structured-workflow');
    out!.checked = true;
    out!.dispatchEvent(new Event('change'));
    container.querySelector<HTMLButtonElement>('#next-btn')?.click();

    expect(app.getState().step).toBe(5);

    // 1. User cancels reset confirmation
    window.confirm = () => false;
    const resetBtn = container.querySelector<HTMLButtonElement>('#reset-btn');
    resetBtn?.click();

    // Assert: state preserved at Step 5!
    expect(app.getState().step).toBe(5);
    expect(app.getState().context).toBe('assessment');
    expect(document.querySelector('.pathway-name')).not.toBeNull();

    // 2. User confirms reset
    window.confirm = () => true;
    resetBtn?.click();

    // Assert: wizard successfully reset to Step 1
    expect(app.getState().step).toBe(1);
    expect(app.getState().context).toBe('');
    expect(document.querySelector('.step-title')?.textContent).toBe('Design your AI-supported system');
  });

  it('restores focus to trigger element and closes when clicking modal backdrop or close button', () => {
    const app = new App('app');
    app.init();

    const headerBtn = container.querySelector<HTMLButtonElement>('#header-saved-btn');
    expect(headerBtn).toBeDefined();

    // Focus header button and open modal
    headerBtn?.focus();
    expect(document.activeElement).toBe(headerBtn);
    headerBtn?.click();

    const modal = document.querySelector<HTMLDivElement>('#saved-assessments-modal');
    expect(modal).toBeDefined();

    // Initial focus should be on the close button
    const closeBtn = modal?.querySelector<HTMLButtonElement>('#modal-close-btn');
    expect(document.activeElement).toBe(closeBtn);

    // Test backdrop click dismiss: clicking backdrop itself (target === modal) closes modal
    modal?.click();
    expect(document.querySelector('#saved-assessments-modal')).toBeNull();

    // Focus must be restored to headerBtn
    expect(document.activeElement).toBe(headerBtn);

    // Open again and test close button restoration
    headerBtn?.click();
    expect(document.querySelector('#saved-assessments-modal')).toBeDefined();
    const closeBtn2 = document.querySelector<HTMLButtonElement>('#modal-close-btn');
    closeBtn2?.click();
    expect(document.querySelector('#saved-assessments-modal')).toBeNull();
    expect(document.activeElement).toBe(headerBtn);
  });
});
