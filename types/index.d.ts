export declare const VERSION: string;
export declare const SKILLS_ROOT: string;
export declare const AGENT_TARGETS: Record<string, string>;

export interface SkillSummary {
  slug: string;
  description: string;
  path: string;
}

export interface ValidationReport {
  valid: boolean;
  count: number;
  errors: string[];
  results: Array<{ slug: string; valid: boolean; errors: string[] }>;
}

export declare function listSkills(skillsRoot?: string): SkillSummary[];
export declare function searchSkills(query: string, skillsRoot?: string): SkillSummary[];
export declare function readSkillContent(slug: string, skillsRoot?: string): string;
export declare function resolveAgentTargetDir(agent: string, cwd?: string): string;
export declare function installSkills(opts?: { slugs?: string[]; all?: boolean; agent?: string; targetDir?: string; skillsRoot?: string }): Array<{ slug: string; path: string }>;
export declare function validateSkillsDirectory(skillsRoot?: string): ValidationReport;
export declare function generateCompletion(shell: 'bash' | 'zsh' | 'fish' | 'pwsh'): string;
