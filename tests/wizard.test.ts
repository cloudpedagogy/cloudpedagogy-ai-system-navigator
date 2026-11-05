import { describe, it, expect, beforeEach } from 'vitest';
import { App } from '../src/app';

describe('Wizard navigation, selection state, and accessibility', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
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
});
