import type { Tool } from '../data/tools';
import type { Pathway, PathwayRecommendation, TailoredTool } from '../data/pathways';
import { recommendPathway } from '../data/pathways';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderStepResults(
  container: HTMLElement, 
  recommendationOrPathway: PathwayRecommendation | Pathway, 
  pathwayToolsOrReset?: Tool[] | (() => void),
  onResetOrExport?: () => void,
  onExportHandler?: () => void
) {
  let recommendation: PathwayRecommendation;
  let onReset: () => void;
  let onExport: () => void;

  if ('recommendedTools' in recommendationOrPathway) {
    recommendation = recommendationOrPathway;
    onReset = pathwayToolsOrReset as () => void;
    onExport = onResetOrExport as () => void;
  } else {
    // Legacy signature compatibility
    const pathway = recommendationOrPathway;
    onReset = onResetOrExport as () => void;
    onExport = onExportHandler as () => void;
    // Derive a recommendation
    const context = pathway.triggers.context[0] || 'general';
    const stage = pathway.triggers.stage[0] || 'exploring';
    const outputs = pathway.triggers.output || [];
    recommendation = recommendPathway(context, stage, outputs);
  }

  const { pathway, recommendedTools, optionalTools } = recommendation;

  container.innerHTML = `
    <div class="step-header">
      <h2 class="step-title" tabindex="-1">Recommended Pathway</h2>
      <div class="pathway-summary">
        <div class="pathway-name">${pathway.name}</div>
        <p class="step-description">${pathway.explanation}</p>
        <div class="selection-tags">
          <span class="selection-pill"><strong>Context:</strong> ${recommendation.context}</span>
          <span class="selection-pill"><strong>Stage:</strong> ${recommendation.stage}</span>
          <span class="selection-pill"><strong>Outputs:</strong> ${recommendation.outputs.join(', ') || 'None selected'}</span>
        </div>
      </div>
    </div>

    <div class="stage-guidance-card">
      <div class="stage-guidance-title">Stage-Aware Guidance (${recommendation.stage})</div>
      <p class="stage-guidance-text">${recommendation.stageGuidance}</p>
    </div>

    ${recommendation.outputGuidance && recommendation.outputGuidance.length > 0 ? `
      <div class="output-guidance-card">
        <div class="output-guidance-title">Deliverable Guidance & Tailoring Notes</div>
        <ul class="output-guidance-list">
          ${recommendation.outputGuidance.map(g => `<li class="output-guidance-item">${escapeHtml(g)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    <div class="section-title">
      <h3>Recommended Activities & Tools</h3>
      <p class="section-desc">Tailored to your context, current lifecycle stage, and desired outputs.</p>
    </div>
    
    <div class="tool-list">
      ${recommendedTools.map((item: TailoredTool) => {
        const { tool, role, rationale } = item;
        const roleLabel = role.replace('-step', '').replace('-', ' ');
        const roleClass = role.includes('mandatory') 
          ? 'role-mandatory' 
          : role.includes('tailored') 
            ? 'role-tailored' 
            : 'role-core';

        return `
          <div class="tool-item">
            <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
            <div class="tool-content">
              <div class="tool-header">
                <div class="tool-title-group">
                  <div class="tool-title">${tool.name}</div>
                  <span class="role-badge ${roleClass}">${roleLabel}</span>
                </div>
                ${tool.launchUrl !== '#' ? `
                  <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                ` : `
                  <span class="tool-status-badge">Specification / In Development</span>
                `}
              </div>
              <div class="tool-rationale">${rationale}</div>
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

    ${optionalTools.length > 0 ? `
      <div class="optional-pathway-section">
        <h3 class="optional-pathway-title">Optional: Supporting Governance & Evidence Activities</h3>
        <p class="optional-pathway-desc">These complementary tools deepen governance oversight, institutional evidence, or post-deployment monitoring as your system matures.</p>
        
        <div class="optional-pathway">
          <div class="tool-list">
            ${optionalTools.map((item: TailoredTool) => {
              const { tool, rationale } = item;
              return `
                <div class="tool-item">
                  <div class="layer-badge layer-${tool.layer}-badge">Layer ${tool.layer}</div>
                  <div class="tool-content">
                    <div class="tool-header">
                      <div class="tool-title-group">
                        <div class="tool-title">${tool.name}</div>
                        <span class="role-badge role-supporting">Supporting</span>
                      </div>
                      ${tool.launchUrl !== '#' ? `
                        <a href="${tool.launchUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;">Launch tool</a>
                      ` : `
                        <span class="tool-status-badge">Specification / In Development</span>
                      `}
                    </div>
                    <div class="tool-rationale">${rationale}</div>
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
        </div>
      </div>
    ` : ''}

    <div class="advisory-notice">
      <strong>Advisory Notice:</strong>
      ${recommendation.disclaimer}
    </div>

    <div class="button-group" style="margin-top: 3rem;">
      <button class="btn btn-secondary" id="reset-btn" type="button">Start Over</button>
      <button class="btn btn-primary" id="export-btn" type="button">Export pathway</button>
    </div>
  `;

  container.querySelector('#reset-btn')?.addEventListener('click', onReset);
  container.querySelector('#export-btn')?.addEventListener('click', onExport);
}
