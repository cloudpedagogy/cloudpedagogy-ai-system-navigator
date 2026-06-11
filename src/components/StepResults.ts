import type { Tool } from '../data/tools';
import { tools } from '../data/tools';
import type { Pathway } from '../data/pathways';

export function renderStepResults(
  container: HTMLElement, 
  pathway: Pathway, 
  pathwayTools: Tool[],
  onReset: () => void,
  onExport: () => void
) {
  const optionalToolIds = ['wf-gov-designer', 'gov-risk-scanner', 'human-ai-decision', 'evidence-gen'];
  const optionalTools = optionalToolIds.map(id => tools.find(t => t.id === id)).filter(Boolean) as Tool[];

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title">Recommended Pathway</h2>
      <div class="pathway-summary">
        <div class="pathway-name">${pathway.name}</div>
        <p class="step-description">Follow these stages to move from defining your AI system through to implementation, governance, and evidence.</p>
      </div>
    </div>
    
    <div class="tool-list">
      ${pathwayTools.map((tool) => {
        if (!tool) return '';
        return `
          <div class="tool-item">
            <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
            <div class="tool-content">
              <div class="tool-header">
                <div class="tool-title">${tool.name}</div>
                ${tool.launchUrl !== '#' ? `
                  <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                ` : ''}
              </div>
              <div class="tool-rationale">${tool.rationale}</div>
              <div class="tool-outputs">
                <div class="output-label">Expected Outputs</div>
                <div class="output-tags">
                  ${tool.outputs.map(o => `<span class="output-tag">${o}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>

    <div class="outcome-card">
      <div class="outcome-title">Final Outcome</div>
      <p><strong>This is what you will achieve:</strong></p>
      <p>${pathway.finalOutcome}</p>
    </div>

    <div class="workspace-card">
      <div class="workspace-badge">Active Operational Environment</div>
      <div class="workspace-content">
        <div class="workspace-header">
          <div class="workspace-title-group">
            <h3 class="workspace-title">AI Assurance & Review Workspace</h3>
            <div class="workspace-subtitle">Ecosystem Hub</div>
          </div>
          <a href="http://cloudpedagogy-ai-assurance-review-system.s3-website.eu-west-2.amazonaws.com/" 
             target="_blank" 
             rel="noopener noreferrer" 
             class="btn btn-primary workspace-btn">
            Launch workspace &nearrow;
          </a>
        </div>
        <p class="workspace-description">
          Seamlessly transition from strategic design to active system oversight. Use this unified human-in-the-loop operational environment to audit AI outputs, log evidence, assess governance fragility, and perform continuous risk evaluations tailored to your pathway.
        </p>
        <div class="workspace-capabilities">
          <div class="workspace-caps-label">Key Workspace Capabilities</div>
          <div class="output-tags">
            <span class="output-tag">AI Output Review</span>
            <span class="output-tag">Evidence & Grounding</span>
            <span class="output-tag">Fragility Analysis</span>
            <span class="output-tag">Operational Risk Evaluation</span>
          </div>
        </div>
      </div>
    </div>

    <div style="margin-top: 4rem; padding-top: 2rem; border-top: 1px solid var(--border-color);">
      <h3 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 0.5rem;">Optional: Deepen governance and evidence</h3>
      <p style="color: var(--text-muted); margin-bottom: 2rem;">If you need more detailed governance, risk analysis, or institutional evidence, continue with these steps.</p>
      
      <div class="tool-list" style="padding-left: 0;">
        <style>
          .optional-pathway .tool-list::before { display: none; }
          .optional-pathway .tool-item { padding: 1.5rem 0; }
        </style>
        <div class="optional-pathway">
          ${optionalTools.map((tool) => `
            <div class="tool-item" style="border-bottom: 1px solid var(--border-color); last-child { border-bottom: none; }">
              <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
              <div class="tool-content">
                <div class="tool-header">
                  <div class="tool-title">${tool.name}</div>
                  <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                </div>
                <div class="tool-rationale">${tool.rationale}</div>
                <div class="tool-outputs">
                  <div class="output-label">Expected Outputs</div>
                  <div class="output-tags">
                    ${tool.outputs.map(o => `<span class="output-tag">${o}</span>`).join('')}
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="button-group" style="margin-top: 3rem;">
      <button class="btn btn-secondary" id="reset-btn">Start Over</button>
      <button class="btn btn-primary" id="export-btn">Export pathway</button>
    </div>
  `;

  container.querySelector('#reset-btn')?.addEventListener('click', onReset);
  container.querySelector('#export-btn')?.addEventListener('click', onExport);
}
