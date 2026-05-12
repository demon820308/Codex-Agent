// 与 Rust serde 结构一一对应

export interface VerifyItem {
  category: string;
  rel_path: string;
  exists: boolean;
  required: boolean;
}

export interface VerifyResult {
  root: string;
  items: VerifyItem[];
  total_required: number;
  found_required: number;
  ok: boolean;
}

export interface CopyProgress {
  copied: number;
  total: number;
  current: string;
}

export interface CopyResult {
  copied_count: number;
  files: string[];
}

export interface TaskBoard {
  schema_version?: number;
  updated_at?: string | null;
  sprint?: string[];
  todo?: string[];
  doing?: string[];
  review?: string[];
  done?: string[];
  blocked?: string[];
}

export interface AgentStatusEntry {
  state: string;
  current_task: string | null;
  last_action_at: string | null;
}

export interface AgentStatus {
  schema_version?: number;
  updated_at?: string | null;
  agents?: Record<string, AgentStatusEntry>;
}

export interface LatestAction {
  schema_version?: number;
  step: number | null;
  agent: string | null;
  task_id: string | null;
  input?: string[];
  output?: string[];
  status: string;
  timestamp: string | null;
  next_step: number | null;
}

export interface Blocker {
  id?: string;
  fingerprint?: string;
  attempts?: number;
  last_error?: string;
  escalated_at?: string;
  [k: string]: unknown;
}

export interface Blockers {
  schema_version?: number;
  updated_at?: string | null;
  blockers?: Blocker[];
}

export interface MemoryBundle {
  decisions: string | null;
  issues: string | null;
  progress: string | null;
  tech_notes: string | null;
  changelog: string | null;
}

export interface ReportsBundle {
  architecture_review: string | null;
  code_review: string | null;
  qa_report: string | null;
  security_report: string | null;
  verification_report: string | null;
}

export interface CheckpointInfo {
  name: string;
  rel_path: string;
  snapshot: Record<string, unknown> | null;
  has_requirements: boolean;
  has_tasks: boolean;
  has_acceptance: boolean;
}

export interface ProjectSnapshot {
  root: string;
  exists: boolean;
  prd: string | null;
  requirements: string | null;
  acceptance: string | null;
  tasks: string | null;
  task_board: TaskBoard | null;
  agent_status: AgentStatus | null;
  latest_action: LatestAction | null;
  blockers: Blockers | null;
  memory: MemoryBundle;
  reports: ReportsBundle;
  checkpoints: CheckpointInfo[];
}
