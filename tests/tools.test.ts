import { describe, it, expect } from 'vitest';
import { tools } from '../src/data/tools';

describe('Tools registry regression tests', () => {
  it('contains all 29 registered tools with unique IDs', () => {
    expect(tools.length).toBe(29);
    const ids = tools.map(t => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(tools.length);
  });

  it('validates that every tool conforms to the Tool interface', () => {
    const validLayers = new Set(['0', '1', '2', '3', '4', '5']);

    for (const tool of tools) {
      expect(tool.id).toBeTruthy();
      expect(typeof tool.id).toBe('string');
      expect(tool.name).toBeTruthy();
      expect(typeof tool.name).toBe('string');
      expect(validLayers.has(tool.layer)).toBe(true);
      expect(tool.category).toBeTruthy();
      expect(typeof tool.category).toBe('string');
      expect(tool.description).toBeTruthy();
      expect(typeof tool.description).toBe('string');
      expect(tool.whenToUse).toBeTruthy();
      expect(typeof tool.whenToUse).toBe('string');
      expect(tool.rationale).toBeTruthy();
      expect(typeof tool.rationale).toBe('string');
      expect(Array.isArray(tool.outputs)).toBe(true);
      expect(tool.outputs.length).toBeGreaterThan(0);
      expect(tool.launchUrl).toBeTruthy();
      expect(typeof tool.launchUrl).toBe('string');
    }
  });

  it('correctly registers AI Sustainability Impact Review System (10th application)', () => {
    const sustainabilityTool = tools.find(t => t.id === 'ai-sustainability-impact-review');
    expect(sustainabilityTool).toBeDefined();
    expect(sustainabilityTool?.name).toBe('AI Sustainability Impact Review System');
    expect(sustainabilityTool?.layer).toBe('1');
    expect(sustainabilityTool?.category).toBe('Governance Engineering');
    expect(sustainabilityTool?.launchUrl).toBe('http://cloudpedagogy-ai-sustainability-impact-review.s3-website.eu-west-2.amazonaws.com/');
    expect(sustainabilityTool?.outputs).toEqual([
      'Sustainability impact review',
      'Category risk scores',
      'Priority mitigation actions',
      'Decision notes',
      'Review summary'
    ]);
  });

  it('contains the foundational Layer 0 Governance Passport', () => {
    const passport = tools.find(t => t.id === 'gov-passport');
    expect(passport).toBeDefined();
    expect(passport?.layer).toBe('0');
    expect(passport?.name).toBe('AI System Governance Passport');
  });

  it('contains the remaining core governance suite tools', () => {
    const requiredTools = [
      'wf-gov-designer',
      'gov-risk-scanner',
      'human-ai-decision',
      'gov-maturity',
      'ai-ethics-review',
      'ai-incident-register'
    ];
    for (const id of requiredTools) {
      const found = tools.find(t => t.id === id);
      expect(found, `Tool ${id} should be present in tools.ts`).toBeDefined();
    }
  });

  it('validates launch URLs for all tools (valid AWS S3 website endpoint or placeholder for in-development tools)', () => {
    let placeholderCount = 0;
    let liveUrlCount = 0;

    for (const tool of tools) {
      if (tool.launchUrl === '#') {
        placeholderCount++;
        expect(['integration-sdk', 'course-engine']).toContain(tool.id);
      } else {
        liveUrlCount++;
        expect(tool.launchUrl).toMatch(/^http:\/\/.*\.s3-website/);
      }
    }

    expect(placeholderCount).toBe(2);
    expect(liveUrlCount).toBe(27);
  });
});
