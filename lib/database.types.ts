// Generated from the Supabase schema (supabase/migrations/0001_init.sql + 0002_resume_tailoring.sql + 0003_company_questions.sql).
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  full_name: string;
  phone: string | null;
  look: string;
  onboarded: boolean;
  created_at: string;
};

export type JobRow = {
  id: string;
  user_id: string;
  company_name: string;
  role_title: string;
  jd_text: string;
  company_url: string;
  cv_path: string | null;
  cv_text: string | null;
  interview_date: string | null;
  status: string;
  cv_status: "pending" | "done" | "failed";
  cv_error: string | null;
  questions_status: "pending" | "running" | "done" | "failed";
  questions_error: string | null;
  questions_updated_at: string | null;
  created_at: string;
};

export type JobProgressRow = { job_id: string; step: string; status: string; updated_at: string };

export type ResumeResultRow = {
  job_id: string;
  ats_before: number | null;
  ats_after: number | null;
  keywords_before: number | null;
  keywords_after: number | null;
  missing_skills: Json;
  changes: Json;
  accepted: Json;
  status: "pending" | "running" | "done" | "failed";
  error: string | null;
  impact_score: number | null;
  seniority_fit: number | null;
  parsed_resume: Json | null;
  jd_keywords: Json;
  skill_choices: Json;
  answers: Json;
  rejected: Json;
  updated_at: string;
  created_at: string;
};

export type CompanyBriefRow = {
  job_id: string;
  sections: Json;
  talking_points: Json;
  questions_to_ask: Json;
  sources: Json;
  status: "pending" | "running" | "done" | "failed";
  error: string | null;
  site_url: string | null;
  quiz: Json;
  quiz_score: number | null;
  updated_at: string;
  created_at: string;
};

export type QuestionRow = {
  id: string;
  job_id: string;
  text: string;
  category: string;
  source_label: string;
  why_they_ask: string | null;
  practised: boolean;
  weak: boolean;
  sort: number;
  hint: string | null;
  model_answer: string | null;
  hint_used: boolean;
  attempts: number;
  best_score: number | null;
  created_at: string;
};

export type PracticeAnswerRow = {
  id: string;
  question_id: string;
  answer_text: string;
  scores: Json;
  feedback: Json;
  created_at: string;
};

export type InterviewRow = {
  id: string;
  job_id: string;
  round: number;
  status: string;
  started_at: string;
  ended_at: string | null;
  duration_sec: number | null;
  transcript: Json;
  plan: Json;
  created_at: string;
};

export type ScorecardRow = {
  interview_id: string;
  overall: number | null;
  dimensions: Json;
  delivery_stats: Json;
  inconsistencies: Json;
  top_fixes: Json;
  directors_cut: Json;
  archetype: string | null;
  verdict: string | null;
  created_at: string;
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: "14.18" };
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id">;
      jobs: Table<JobRow>;
      job_progress: Table<JobProgressRow, "job_id" | "step">;
      resume_results: Table<ResumeResultRow, "job_id">;
      company_briefs: Table<CompanyBriefRow, "job_id">;
      questions: Table<QuestionRow, "job_id" | "text" | "category" | "source_label">;
      practice_answers: Table<PracticeAnswerRow, "question_id" | "answer_text">;
      interviews: Table<InterviewRow, "job_id" | "round">;
      scorecards: Table<ScorecardRow, "interview_id">;
    };
    Views: { [_ in never]: never };
    Functions: { delete_my_account: { Args: never; Returns: undefined } };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
