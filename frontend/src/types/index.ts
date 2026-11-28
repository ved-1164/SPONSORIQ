export interface KPITargets {
  version: string;
  confirmed_partnerships_goal: number;
  qualified_brands_goal: number;
  implied_revenue_target_inr: number;
  launch_plan: {
    confirmed_goal: number;
    qualified_goal: number;
  };
}

export interface KPIActuals {
  confirmed_partnerships: number;
  confirmed_value_inr: number;
  avg_confirmed_deal_inr: number;
  qualified_brands: number;
  total_opportunities: number;
  unweighted_pipeline_inr: number;
  weighted_pipeline_inr: number;
}

export interface KPIGaps {
  partnership_gap: number;
  partnership_achievement_pct: number;
  qualification_gap: number;
  qualification_achievement_pct: number;
  revenue_gap_inr: number;
}

export interface KPICollections {
  historical_cash_collected_inr: number;
  historical_cash_note: string;
  operational_invoiced_inr: number;
  operational_collected_inr: number;
  outstanding_invoiced_inr: number;
}

export interface KPISummary {
  targets: KPITargets;
  actuals: KPIActuals;
  gaps: KPIGaps;
  collections: KPICollections;
}

export interface FunnelStage {
  id: string;
  name: string;
  count: number;
  conversion_from_prev: number;
  cumulative_conversion: number;
}

export interface FunnelData {
  stages: FunnelStage[];
  qualification_breakdown: Record<string, number>;
  pipeline_stage_distribution: Record<string, number>;
  channel_performance: Record<string, {
    outreach: number;
    replies: number;
    positive: number;
    response_rate_pct: number;
  }>;
}

export interface BrandScore {
  brand_id: string;
  brand_name: string;
  industry: string;
  owner_name: string;
  owner_id: string;
  qualification_status: string;
  opportunity_stage: string;
  proposed_value_inr: number;
  confirmed_value_inr: number;
  total_score: number;
  score_breakdown: {
    qualification: number;
    engagement: number;
    deal_potential: number;
    affinity: number;
  };
  contacts_count: number;
  interactions_count: number;
  reason: string;
  suggested_next_action: string;
}

export interface CampaignMetric {
  campaign_id: string;
  campaign_name: string;
  channel: string;
  channel_type?: string;
  context_note?: string;
  objective: string;
  audience: string;
  owner_name: string;
  brands_targeted: number;
  attempts_count: number;
  interactions_count: number;
  replies_count: number;
  positive_replies: number;
  response_rate_pct: number;
  brands_qualified: number;
  qualification_rate_pct: number;
  deals_created: number;
  confirmed_deals: number;
  deal_conversion_rate_pct: number;
  proposed_pipeline_inr: number;
  confirmed_value_inr: number;
}

export interface DealCard {
  opportunity_id: string;
  opportunity_name: string;
  brand_id: string;
  brand_name: string;
  primary_contact_name: string;
  support_type: string;
  stage: string;
  proposed_value_inr: number;
  confirmed_value_inr: number;
  owner_name: string;
  effective_at: string;
  has_operational_override?: boolean;
}

export interface PipelineStage {
  title: string;
  deals: DealCard[];
  total_proposed_inr: number;
  total_confirmed_inr: number;
}

export interface PipelineData {
  total_deals: number;
  stages: Record<string, PipelineStage>;
}

export interface OperationalTaskItem {
  task_id: string;
  title: string;
  description?: string;
  brand_id?: string;
  brand_name?: string;
  opportunity_id?: string;
  campaign_id?: string;
  assigned_to: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  created_by: string;
  ai_recommendation_reason?: string;
  created_at: string;
}

export interface PaymentItem {
  payment_id: string;
  opportunity_id: string;
  brand_id: string;
  brand_name: string;
  invoice_number: string;
  invoice_amount_inr: number;
  amount_received_inr: number;
  payment_status: 'invoiced' | 'partially_paid' | 'fully_paid' | 'overdue';
  payment_date?: string;
  receipt_reference?: string;
  logged_by: string;
  created_at: string;
}

export interface SimulationResult {
  parameters: {
    lost_deal_ids: string[];
    outreach_volume_multiplier: number;
    conversion_rate_lift_pct: number;
    avg_deal_size_lift_pct: number;
  };
  baseline: {
    confirmed_partnerships: number;
    confirmed_value_inr: number;
    weighted_pipeline_inr: number;
    target_revenue_inr: number;
    revenue_gap_inr: number;
    deal_gap: number;
  };
  simulation_result: {
    projected_confirmed_deals: number;
    projected_total_revenue_inr: number;
    revised_deal_gap: number;
    revised_revenue_gap_inr: number;
    lost_deals_impact_inr: number;
    lost_deals_details: Array<{
      opportunity_id: string;
      brand_name: string;
      proposed_value_inr: number;
      previous_stage: string;
    }>;
    incremental_revenue_from_outreach_inr: number;
    target_achievement_probability_pct: number;
  };
}

export interface ProposedAction {
  title: string;
  description?: string;
  brand_id?: string;
  brand_name?: string;
  opportunity_id?: string;
  assigned_to: string;
  due_date: string;
  priority: string;
  reason: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tool_calls?: Array<{ name: string; arguments: any }>;
  proposed_actions?: ProposedAction[];
  timestamp: string;
}
