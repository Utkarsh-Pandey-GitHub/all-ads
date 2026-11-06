/**
 * One hundred original decision prompts informed by the linked research frameworks.
 * Framework references are not evidence about an individual company. Runtime answers
 * must use that run's company observations and retrieved, dated market/news evidence.
 * These are advisory choices: no answer authorizes spend or external actions.
 */
export interface MarketingQuestion {
 id:string;
 category:string;
 question:string;
 options:string[];
 criteria:string[];
 sourceUrls:string[];
}
export const marketingResearchSources = [
  {
    "id": "sba-plan",
    "title": "SBA \u2014 Plan your business",
    "url": "https://www.sba.gov/counseling/plan-your-business/"
  },
  {
    "id": "sba-sales",
    "title": "SBA \u2014 Marketing and sales",
    "url": "https://www.sba.gov/counseling/manage-your-business/"
  },
  {
    "id": "market-research",
    "title": "business.gov.au \u2014 Do market research",
    "url": "https://business.gov.au/marketing-and-advertising/do-market-research"
  },
  {
    "id": "marketing-plan",
    "title": "business.gov.au \u2014 Develop your marketing plan",
    "url": "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
  },
  {
    "id": "strategy",
    "title": "Business Queensland \u2014 Writing a marketing strategy and plan",
    "url": "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan"
  },
  {
    "id": "customer-research",
    "title": "Business Queensland \u2014 Planning market and customer research",
    "url": "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
  },
  {
    "id": "linkedin",
    "title": "LinkedIn \u2014 Audience targeting best practices",
    "url": "https://www.linkedin.com/help/lms/answer/a422051"
  },
  {
    "id": "linkedin-ads",
    "title": "LinkedIn \u2014 How to advertise",
    "url": "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
  },
  {
    "id": "google-campaigns",
    "title": "Google Ads API \u2014 Campaigns",
    "url": "https://developers.google.com/google-ads/api/docs/campaigns/overview"
  },
  {
    "id": "google-video",
    "title": "Google Ads \u2014 Effective video creative",
    "url": "https://support.google.com/google-ads/answer/14783551"
  },
  {
    "id": "meta-creative",
    "title": "Meta Blueprint \u2014 Creative diversification",
    "url": "https://metaspark.facebookblueprint.com/student/activity/707402"
  },
  {
    "id": "experiments",
    "title": "Google Ads \u2014 Experiments",
    "url": "https://business.google.com/us/ad-tools/google-ad-experiments/"
  },
  {
    "id": "measurement",
    "title": "Think with Google \u2014 Modern marketing measurement",
    "url": "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/"
  },
  {
    "id": "trends",
    "title": "Google Trends \u2014 Understanding the data",
    "url": "https://support.google.com/trends/answer/4365533"
  },
  {
    "id": "trends-start",
    "title": "Google Search Central \u2014 Get started with Google Trends",
    "url": "https://developers.google.com/search/docs/monitor-debug/trends-start"
  },
  {
    "id": "industry-news",
    "title": "BLS \u2014 Newsroom and release calendar",
    "url": "https://www.bls.gov/newsroom/"
  },
  {
    "id": "marketing-news",
    "title": "Think with Google \u2014 Consumer and marketing insights",
    "url": "https://business.google.com/us/think/"
  },
  {
    "id": "claims",
    "title": "FTC \u2014 Advertising guidance for small businesses",
    "url": "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
  },
  {
    "id": "endorsements",
    "title": "FTC \u2014 Endorsements, influencers, and reviews",
    "url": "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
  }
] as const;
export const marketingQuestions:MarketingQuestion[] = [
  {
    "id": "mq_001",
    "category": "company_offer",
    "question": "Which offer should anchor the first campaign?",
    "options": [
      "core_product",
      "specialist_service",
      "entry_offer",
      "insufficient_evidence"
    ],
    "criteria": [
      "Compare verified offers, customer value, and delivery readiness.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_002",
    "category": "company_offer",
    "question": "What commercial model best describes the business?",
    "options": [
      "one_time_purchase",
      "recurring_subscription",
      "consultative_sale",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use pricing and purchase-flow evidence; do not infer revenue.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_003",
    "category": "company_offer",
    "question": "Which customer outcome should lead the strategy?",
    "options": [
      "save_time",
      "reduce_cost",
      "improve_results",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the outcome to supported product features and customer evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_004",
    "category": "company_offer",
    "question": "How should the product be demonstrated?",
    "options": [
      "interactive_demo",
      "guided_walkthrough",
      "physical_use_case",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use observed interfaces, product type, and available demonstration assets.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_005",
    "category": "company_offer",
    "question": "What purchase commitment should advertising request first?",
    "options": [
      "direct_purchase",
      "trial_or_sample",
      "sales_conversation",
      "insufficient_evidence"
    ],
    "criteria": [
      "Compare actual checkout, trial, and contact paths with likely sales complexity.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_006",
    "category": "company_offer",
    "question": "Which offering boundary should be stated prominently?",
    "options": [
      "geographic_coverage",
      "eligibility_or_fit",
      "implementation_requirements",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use documented limits and avoid promising inaccessible services.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_007",
    "category": "company_offer",
    "question": "What should the next research step validate about pricing?",
    "options": [
      "public_price_accuracy",
      "total_cost_of_ownership",
      "custom_quote_process",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use published prices and terms; do not fabricate unpublished fees.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_008",
    "category": "company_offer",
    "question": "Which proof of delivery is most credible to lead with?",
    "options": [
      "observable_product",
      "documented_case_study",
      "verifiable_credentials",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prefer evidence users can inspect, with clear limits on claims.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_009",
    "category": "company_offer",
    "question": "Which business constraint should shape the initial campaign?",
    "options": [
      "fulfillment_capacity",
      "sales_capacity",
      "product_readiness",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use owner inputs and observed availability; a website alone cannot prove capacity.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_010",
    "category": "company_offer",
    "question": "What company information needs owner confirmation first?",
    "options": [
      "audience_fit",
      "commercial_terms",
      "service_scope",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prioritize ambiguities that would change the offer or campaign promise.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/plan-your-business/",
      "https://www.sba.gov/counseling/manage-your-business/"
    ]
  },
  {
    "id": "mq_011",
    "category": "industry_market",
    "question": "Which market lens should organize further research?",
    "options": [
      "local_service_area",
      "national_category",
      "international_niche",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match verified service coverage, language, and product distribution.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_012",
    "category": "industry_market",
    "question": "Which competitive set deserves the first comparison?",
    "options": [
      "direct_specialists",
      "broad_incumbents",
      "do_it_yourself_alternatives",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use cited alternatives serving the same customer need, not invented competitors.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_013",
    "category": "industry_market",
    "question": "What demand evidence should be obtained before scaling?",
    "options": [
      "customer_interviews",
      "search_interest",
      "transaction_history",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the evidence most likely to resolve the current uncertainty.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_014",
    "category": "industry_market",
    "question": "What is the best initial segmentation basis?",
    "options": [
      "customer_problem",
      "industry_vertical",
      "usage_context",
      "insufficient_evidence"
    ],
    "criteria": [
      "Favor a segment the company can serve and distinguish with evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_015",
    "category": "industry_market",
    "question": "Which market barrier should messaging address first?",
    "options": [
      "switching_effort",
      "lack_of_trust",
      "price_resistance",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use observed objections, reviews, or customer research, not stereotypes.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_016",
    "category": "industry_market",
    "question": "How should competitive pricing be investigated?",
    "options": [
      "published_prices",
      "like_for_like_quotes",
      "customer_value_research",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require comparable scope, date, currency, and terms.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_017",
    "category": "industry_market",
    "question": "Which demand pattern should the plan test?",
    "options": [
      "seasonal_demand",
      "trigger_event_demand",
      "steady_recurring_demand",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use dated market or transaction evidence; do not guess seasonality.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_018",
    "category": "industry_market",
    "question": "Which market gap has the strongest support?",
    "options": [
      "underserved_use_case",
      "poor_customer_experience",
      "missing_specialist_capability",
      "insufficient_evidence"
    ],
    "criteria": [
      "Only select a gap supported by company and competitor evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_019",
    "category": "industry_market",
    "question": "What expansion research should follow the first market?",
    "options": [
      "adjacent_geography",
      "adjacent_customer_segment",
      "adjacent_use_case",
      "insufficient_evidence"
    ],
    "criteria": [
      "Compare delivery fit and demand evidence before recommending expansion.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_020",
    "category": "industry_market",
    "question": "Which market uncertainty most limits strategy confidence?",
    "options": [
      "market_size",
      "competitive_pressure",
      "customer_willingness_to_pay",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the uncertainty whose resolution would most alter investment.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/marketing-and-advertising/do-market-research",
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct"
    ]
  },
  {
    "id": "mq_021",
    "category": "audience_buying_group",
    "question": "Who should the first campaign primarily address?",
    "options": [
      "end_user",
      "economic_buyer",
      "internal_champion",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use product language, purchase workflow, and documented buyer roles.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_022",
    "category": "audience_buying_group",
    "question": "What buying context best fits the observed offer?",
    "options": [
      "individual_purchase",
      "small_team_purchase",
      "multi_stakeholder_purchase",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match procurement complexity and onboarding evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_023",
    "category": "audience_buying_group",
    "question": "Which intent signal is most useful for the first audience?",
    "options": [
      "explicit_problem_search",
      "relevant_professional_role",
      "prior_owned_engagement",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prefer available, permitted signals linked to the customer problem.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_024",
    "category": "audience_buying_group",
    "question": "Which audience exclusion is most defensible?",
    "options": [
      "existing_customers",
      "unserviceable_locations",
      "clearly_ineligible_use_cases",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use known eligibility and consented customer data, never sensitive personal inference.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_025",
    "category": "audience_buying_group",
    "question": "Which customer question needs qualitative research first?",
    "options": [
      "reason_to_buy",
      "reason_to_delay",
      "reason_to_switch",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prioritize the question not answered by existing evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_026",
    "category": "audience_buying_group",
    "question": "What buyer education level should the first message assume?",
    "options": [
      "problem_aware",
      "solution_aware",
      "vendor_comparing",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use observed search, sales, and audience evidence rather than intuition alone.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_027",
    "category": "audience_buying_group",
    "question": "What first-party audience is ready for an advisory test?",
    "options": [
      "consented_customer_list",
      "consented_site_engagement",
      "no_ready_audience",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require documented permission and usable audience coverage; do not infer consent.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_028",
    "category": "audience_buying_group",
    "question": "What should a B2B buyer-group message emphasize?",
    "options": [
      "user_workflow",
      "business_case",
      "implementation_confidence",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the selected buying role and verifiable product value.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_029",
    "category": "audience_buying_group",
    "question": "Which audience validation should happen before creative production?",
    "options": [
      "customer_language_interviews",
      "sales_objection_review",
      "segment_performance_review",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the check with usable evidence and greatest messaging impact.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_030",
    "category": "audience_buying_group",
    "question": "How narrow should the initial audience hypothesis be?",
    "options": [
      "single_use_case",
      "single_vertical",
      "broader_problem_segment",
      "insufficient_evidence"
    ],
    "criteria": [
      "Balance clear relevance with available reach and testable delivery.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/market-customer-research/plan-conduct",
      "https://www.linkedin.com/help/lms/answer/a422051"
    ]
  },
  {
    "id": "mq_031",
    "category": "positioning_message",
    "question": "Which positioning angle is most defensible?",
    "options": [
      "specialist_expertise",
      "ease_of_use",
      "economic_value",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose a differentiated benefit supported by inspected company evidence.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_032",
    "category": "positioning_message",
    "question": "What comparison should the headline help a buyer make?",
    "options": [
      "old_workflow_vs_new",
      "generalist_vs_specialist",
      "manual_vs_automated",
      "insufficient_evidence"
    ],
    "criteria": [
      "Compare substantiated differences without making unsupported superiority claims.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_033",
    "category": "positioning_message",
    "question": "Which message needs strongest substantiation before use?",
    "options": [
      "performance_claim",
      "financial_savings_claim",
      "market_leadership_claim",
      "insufficient_evidence"
    ],
    "criteria": [
      "Identify the claim with material evidence gaps; do not treat testimonials as proof.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_034",
    "category": "positioning_message",
    "question": "What tone best fits the company and purchase risk?",
    "options": [
      "clear_and_practical",
      "expert_and_reassuring",
      "energetic_and_aspirational",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match observed brand language and customer context without invented personas.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_035",
    "category": "positioning_message",
    "question": "Which proof belongs closest to the primary CTA?",
    "options": [
      "product_evidence",
      "verified_customer_story",
      "clear_terms",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose proof that directly addresses the next purchase objection.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_036",
    "category": "positioning_message",
    "question": "How should unverified differentiators be handled?",
    "options": [
      "ask_owner_for_evidence",
      "test_neutral_alternative",
      "omit_from_campaign",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prefer a supportable message; never convert a hypothesis into a fact.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_037",
    "category": "positioning_message",
    "question": "Which objection should the landing page answer first?",
    "options": [
      "fit_for_my_need",
      "trust_in_delivery",
      "cost_or_commitment",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use friction observed in the offering and documented customer questions.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_038",
    "category": "positioning_message",
    "question": "Which promise should remain consistent across channels?",
    "options": [
      "core_customer_outcome",
      "specific_supported_use_case",
      "service_experience",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose a promise supported across the ad and destination.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_039",
    "category": "positioning_message",
    "question": "What should an initial value-proposition test vary?",
    "options": [
      "benefit_emphasis",
      "proof_emphasis",
      "problem_framing",
      "insufficient_evidence"
    ],
    "criteria": [
      "Change a meaningful message variable while preserving factual claims.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_040",
    "category": "positioning_message",
    "question": "What is the best next step for unclear positioning?",
    "options": [
      "owner_interview",
      "customer_language_review",
      "competitor_message_comparison",
      "insufficient_evidence"
    ],
    "criteria": [
      "Resolve the most important evidence gap before producing confident copy.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.business.qld.gov.au/running-business/marketing-sales/marketing/strategy-planning/writing-strategy-plan",
      "https://www.ftc.gov/business-guidance/resources/advertising-faqs-guide-small-business"
    ]
  },
  {
    "id": "mq_041",
    "category": "funnel_conversion",
    "question": "Which funnel stage needs the first intervention?",
    "options": [
      "discovery",
      "evaluation",
      "conversion",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use actual journey friction and baseline evidence rather than a universal funnel.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_042",
    "category": "funnel_conversion",
    "question": "Which conversion should be the campaign planning target?",
    "options": [
      "purchase",
      "qualified_lead",
      "activated_trial",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the meaningful, measurable business event supported by the offering.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_043",
    "category": "funnel_conversion",
    "question": "Which destination best fits high-intent traffic?",
    "options": [
      "specific_product_page",
      "use_case_page",
      "consultation_page",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the ad promise to a working destination and appropriate next step.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_044",
    "category": "funnel_conversion",
    "question": "What should a hesitant prospect receive next?",
    "options": [
      "product_explanation",
      "proof_and_comparison",
      "lower_commitment_offer",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the content that addresses documented purchase uncertainty.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_045",
    "category": "funnel_conversion",
    "question": "Which conversion friction should be investigated first?",
    "options": [
      "unclear_cta",
      "too_many_steps",
      "missing_trust_information",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use observed page or app evidence; do not claim conversion rates from inspection.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_046",
    "category": "funnel_conversion",
    "question": "What post-lead process needs confirmation before paid acquisition?",
    "options": [
      "response_time",
      "qualification_rules",
      "sales_follow_up_owner",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the operational gap most likely to waste acquired demand.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_047",
    "category": "funnel_conversion",
    "question": "Which lifecycle opportunity should be evaluated?",
    "options": [
      "onboarding_activation",
      "repeat_purchase",
      "renewal_or_reengagement",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use the actual commercial model and permissioned customer data.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_048",
    "category": "funnel_conversion",
    "question": "What should be tested on mobile first?",
    "options": [
      "primary_cta_path",
      "form_or_checkout",
      "product_comprehension",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the critical path observed in the mobile experience.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_049",
    "category": "funnel_conversion",
    "question": "Which intermediate event is useful for diagnosis?",
    "options": [
      "product_view",
      "pricing_view",
      "form_start",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use it as a diagnostic signal, not a replacement for business outcomes.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_050",
    "category": "funnel_conversion",
    "question": "Which handoff should be documented before launch?",
    "options": [
      "marketing_to_sales",
      "ad_to_destination",
      "signup_to_activation",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prioritize ownership and continuity at the weakest observed transition.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.sba.gov/counseling/manage-your-business/",
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan"
    ]
  },
  {
    "id": "mq_051",
    "category": "channels_distribution",
    "question": "What paid channel role is best supported for the first test?",
    "options": [
      "capture_existing_intent",
      "create_category_interest",
      "reach_named_buyers",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use demand evidence, buyer context, and available creative assets.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_052",
    "category": "channels_distribution",
    "question": "How should search advertising be scoped initially?",
    "options": [
      "specific_problem_queries",
      "brand_navigation",
      "comparison_queries",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require keyword and landing-page relevance; do not invent search volume.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_053",
    "category": "channels_distribution",
    "question": "When should professional-network advertising be evaluated?",
    "options": [
      "defined_business_buyer",
      "named_account_strategy",
      "specialist_professional_use_case",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use verified business audience fit and feasible campaign access.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_054",
    "category": "channels_distribution",
    "question": "What should social advertising primarily test?",
    "options": [
      "visual_product_demonstration",
      "problem_solution_message",
      "verified_social_proof",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the product and available evidence to a native creative concept.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_055",
    "category": "channels_distribution",
    "question": "Which owned channel should support paid activity first?",
    "options": [
      "website_content",
      "permissioned_email",
      "product_onboarding",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose an existing, maintainable channel with a clear audience role.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_056",
    "category": "channels_distribution",
    "question": "How should emerging AI advertising inventory enter the plan?",
    "options": [
      "research_access_first",
      "small_reviewed_pilot",
      "defer_for_now",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require current availability, account access, and measurable objectives.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_057",
    "category": "channels_distribution",
    "question": "Which channel should remain outside the initial plan?",
    "options": [
      "weak_audience_fit",
      "missing_tracking",
      "missing_creative_or_access",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the limitation with evidence; catalog presence does not prove readiness.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_058",
    "category": "channels_distribution",
    "question": "What role should native advertising play if evaluated?",
    "options": [
      "educational_discovery",
      "consideration_content",
      "qualified_site_visits",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the destination and business goal; do not assume cheap traffic is valuable.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_059",
    "category": "channels_distribution",
    "question": "What app acquisition approach deserves research first?",
    "options": [
      "store_listing_intent",
      "in_app_activation",
      "web_to_app_journey",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use verified app availability and measurement readiness.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_060",
    "category": "channels_distribution",
    "question": "How should channel expansion be sequenced?",
    "options": [
      "validate_one_channel",
      "add_complementary_role",
      "repair_existing_channel",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose based on evidence quality and operational capacity, not platform popularity.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://developers.google.com/google-ads/api/docs/campaigns/overview",
      "https://business.linkedin.com/advertise/ads/how-to-advertise-on-linkedin"
    ]
  },
  {
    "id": "mq_061",
    "category": "creative_content",
    "question": "What creative concept best explains the offer quickly?",
    "options": [
      "product_in_use",
      "problem_to_outcome",
      "customer_scenario",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use observable product value and an understandable opening.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_062",
    "category": "creative_content",
    "question": "Which asset format should be produced first?",
    "options": [
      "static_image",
      "short_video",
      "guided_demo",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match supported placements, production capacity, and the buyer explanation needed.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_063",
    "category": "creative_content",
    "question": "What should the opening frame prioritize?",
    "options": [
      "customer_problem",
      "product_identity",
      "visible_outcome",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose an accurate hook that connects immediately to the intended audience.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_064",
    "category": "creative_content",
    "question": "Which creative variation should the first test isolate?",
    "options": [
      "message_angle",
      "visual_execution",
      "cta_wording",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prefer a meaningful difference that can be evaluated without changing every variable.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_065",
    "category": "creative_content",
    "question": "What brand cue should be consistent across assets?",
    "options": [
      "logo_and_product",
      "distinctive_visual_style",
      "recognizable_voice",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use actual company assets and avoid invented brand standards.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_066",
    "category": "creative_content",
    "question": "How should a testimonial be used in creative?",
    "options": [
      "use_with_verified_context",
      "request_permission_and_disclosure",
      "avoid_until_verified",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require authentic experience, usage rights, and relevant disclosures.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_067",
    "category": "creative_content",
    "question": "What adaptation is needed before reusing an asset?",
    "options": [
      "placement_dimensions",
      "opening_and_pacing",
      "message_and_destination",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match the channel and audience rather than merely copying an asset.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_068",
    "category": "creative_content",
    "question": "What should the creative review focus on first?",
    "options": [
      "factual_accuracy",
      "product_clarity",
      "placement_readability",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the issue with the largest observed risk to understanding or truthfulness.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_069",
    "category": "creative_content",
    "question": "What is the best response to possible creative fatigue?",
    "options": [
      "test_new_concept",
      "refresh_execution",
      "inspect_delivery_first",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require delivery and creative evidence; low CTR alone does not establish fatigue.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_070",
    "category": "creative_content",
    "question": "Which creative asset should an owner supply next?",
    "options": [
      "product_visuals",
      "verified_customer_evidence",
      "brand_guidelines",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prioritize the missing asset most likely to improve accurate creative production.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/google-ads/answer/14783551",
      "https://metaspark.facebookblueprint.com/student/activity/707402",
      "https://www.ftc.gov/business-guidance/advertising-marketing/endorsements-influencers-reviews"
    ]
  },
  {
    "id": "mq_071",
    "category": "budget_experiments",
    "question": "What should determine the first test budget?",
    "options": [
      "affordable_learning_limit",
      "verified_unit_economics",
      "reliable_historical_baseline",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use owner-approved constraints; never infer willingness to spend.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_072",
    "category": "budget_experiments",
    "question": "How should a small initial budget be structured?",
    "options": [
      "concentrated_hypothesis",
      "limited_channel_comparison",
      "measurement_setup_first",
      "insufficient_evidence"
    ],
    "criteria": [
      "Balance useful learning with the actual budget and evidence readiness.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_073",
    "category": "budget_experiments",
    "question": "What budget input is essential before forecasting?",
    "options": [
      "margin_and_value",
      "sales_conversion_rate",
      "acceptable_payback",
      "insufficient_evidence"
    ],
    "criteria": [
      "Identify the missing assumption most material to economics.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_074",
    "category": "budget_experiments",
    "question": "Which experimental variable should be tested first?",
    "options": [
      "audience",
      "message",
      "destination",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the largest actionable uncertainty with a workable measurement plan.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_075",
    "category": "budget_experiments",
    "question": "What should be fixed before comparing test variants?",
    "options": [
      "success_metric",
      "audience_assignment",
      "evaluation_window",
      "insufficient_evidence"
    ],
    "criteria": [
      "Identify the missing condition most likely to invalidate a comparison.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_076",
    "category": "budget_experiments",
    "question": "What should an early stop rule protect against?",
    "options": [
      "spend_limit_breach",
      "broken_conversion_path",
      "clearly_unqualified_demand",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use agreed operational limits rather than noisy early performance alone.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_077",
    "category": "budget_experiments",
    "question": "When should a successful test be considered for expansion?",
    "options": [
      "after_quality_validation",
      "after_economics_validation",
      "after_delivery_validation",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require evidence matching the chosen success criterion and owner review.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_078",
    "category": "budget_experiments",
    "question": "How should budget estimates be presented when evidence is weak?",
    "options": [
      "scenario_range",
      "learning_budget_only",
      "defer_forecast",
      "insufficient_evidence"
    ],
    "criteria": [
      "Keep assumptions explicit and avoid precise unsupported ROI predictions.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_079",
    "category": "budget_experiments",
    "question": "What should be done with conflicting test results?",
    "options": [
      "inspect_data_quality",
      "repeat_targeted_test",
      "seek_longer_horizon",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose the action that best addresses the identified source of disagreement.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_080",
    "category": "budget_experiments",
    "question": "Which resource constraint should be included in campaign planning?",
    "options": [
      "creative_production",
      "sales_follow_up",
      "analysis_capacity",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match campaign ambition to owner-confirmed people and process capacity.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://business.gov.au/planning/business-plans/develop-your-marketing-plan",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_081",
    "category": "measurement_learning",
    "question": "What primary KPI best represents business progress?",
    "options": [
      "qualified_cpl",
      "customer_acquisition_cost",
      "contribution_or_revenue",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose a measurable outcome aligned with the business model, not engagement alone.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_082",
    "category": "measurement_learning",
    "question": "Which tracking gap should be repaired before optimization?",
    "options": [
      "missing_business_event",
      "duplicate_events",
      "missing_campaign_identity",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use actual instrumentation evidence and owner-confirmed business definitions.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_083",
    "category": "measurement_learning",
    "question": "How should platform metrics be compared?",
    "options": [
      "within_platform_baseline",
      "aligned_definition_comparison",
      "separate_incomparable_metrics",
      "insufficient_evidence"
    ],
    "criteria": [
      "Check attribution windows, currencies, event definitions, and dates first.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_084",
    "category": "measurement_learning",
    "question": "What should a weekly review investigate before changing spend?",
    "options": [
      "lead_or_sale_quality",
      "data_completeness",
      "conversion_lag",
      "insufficient_evidence"
    ],
    "criteria": [
      "Prioritize the issue that could reverse the interpretation of reported performance.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_085",
    "category": "measurement_learning",
    "question": "Which causal measurement approach deserves evaluation?",
    "options": [
      "randomized_holdout",
      "geographic_test",
      "not_ready_for_causal_test",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require sufficient data and a feasible design; attribution alone is not causality.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_086",
    "category": "measurement_learning",
    "question": "Which reporting dimension is most useful for the next diagnosis?",
    "options": [
      "campaign",
      "creative",
      "audience_or_geography",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose a dimension with usable coverage and a specific learning question.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_087",
    "category": "measurement_learning",
    "question": "How should unavailable outcome metrics be shown?",
    "options": [
      "explicitly_unknown",
      "request_business_data",
      "use_labeled_proxy",
      "insufficient_evidence"
    ],
    "criteria": [
      "Never replace missing leads, revenue, or conversions with assumed zeros.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_088",
    "category": "measurement_learning",
    "question": "What source should validate downstream value?",
    "options": [
      "crm_quality",
      "transaction_records",
      "activation_or_retention_records",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use permissioned business records and preserve metric definitions.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_089",
    "category": "measurement_learning",
    "question": "How should a significant CTR improvement be interpreted first?",
    "options": [
      "check_outcome_quality",
      "check_delivery_mix",
      "check_measurement_consistency",
      "insufficient_evidence"
    ],
    "criteria": [
      "Do not equate a higher click rate with profitable or incremental growth.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_090",
    "category": "measurement_learning",
    "question": "What should the next learning agenda prioritize?",
    "options": [
      "largest_evidence_gap",
      "highest_economic_uncertainty",
      "repeated_campaign_failure",
      "insufficient_evidence"
    ],
    "criteria": [
      "Choose a question whose answer can change a concrete decision.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://www.thinkwithgoogle.com/next/article/measurement/roi-and-ai-powered-measurement/",
      "https://business.google.com/us/ad-tools/google-ad-experiments/"
    ]
  },
  {
    "id": "mq_091",
    "category": "trends_news_adaptation",
    "question": "Which current external signal is most relevant to this company?",
    "options": [
      "category_demand_shift",
      "buyer_behavior_change",
      "platform_capability_change",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require retrieved, dated evidence applicable to the company industry and geography.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_092",
    "category": "trends_news_adaptation",
    "question": "How should a recent industry headline affect the plan?",
    "options": [
      "adjust_test_hypothesis",
      "monitor_without_change",
      "reject_as_irrelevant",
      "insufficient_evidence"
    ],
    "criteria": [
      "Check event date, publication date, source reliability, and direct business relevance.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_093",
    "category": "trends_news_adaptation",
    "question": "What validates a claimed surge in category interest?",
    "options": [
      "comparable_search_trend",
      "first_party_demand_change",
      "independent_market_evidence",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use the same time and geography; normalized interest is not absolute market size.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_094",
    "category": "trends_news_adaptation",
    "question": "What response fits a newly announced advertising feature?",
    "options": [
      "verify_access_and_docs",
      "review_small_pilot",
      "defer_until_stable",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use current official availability and measurement evidence, not an announcement alone.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_095",
    "category": "trends_news_adaptation",
    "question": "How should seasonal opportunity be evaluated now?",
    "options": [
      "compare_prior_periods",
      "check_local_calendar",
      "validate_recent_demand",
      "insufficient_evidence"
    ],
    "criteria": [
      "Require current geography-specific evidence and comparable dates.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_096",
    "category": "trends_news_adaptation",
    "question": "What is the best response to conflicting industry reports?",
    "options": [
      "compare_methodology",
      "seek_primary_data",
      "keep_strategy_provisional",
      "insufficient_evidence"
    ],
    "criteria": [
      "Inspect dates, sample scope, definitions, and incentives before choosing a narrative.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_097",
    "category": "trends_news_adaptation",
    "question": "Which competitor development warrants a strategy review?",
    "options": [
      "verified_new_offer",
      "verified_price_change",
      "verified_distribution_change",
      "insufficient_evidence"
    ],
    "criteria": [
      "Use attributable current evidence; a headline does not establish market impact.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_098",
    "category": "trends_news_adaptation",
    "question": "What should be done with an undated trend claim?",
    "options": [
      "find_original_source",
      "exclude_from_current_plan",
      "label_as_unverified",
      "insufficient_evidence"
    ],
    "criteria": [
      "Do not present undated or stale material as current news.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_099",
    "category": "trends_news_adaptation",
    "question": "Which economic signal deserves deeper research?",
    "options": [
      "customer_spending_pressure",
      "industry_capacity_change",
      "input_cost_change",
      "insufficient_evidence"
    ],
    "criteria": [
      "Select an applicable geography and industry source; do not generalize unrelated indicators.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  },
  {
    "id": "mq_100",
    "category": "trends_news_adaptation",
    "question": "How often should external research be refreshed for this plan?",
    "options": [
      "before_next_launch",
      "weekly_during_test",
      "monthly_strategy_review",
      "insufficient_evidence"
    ],
    "criteria": [
      "Match market volatility and decision horizon; recommend a cadence without scheduling actions.",
      "Select insufficient_evidence when the supplied observations and dated research cannot support any other option. Distinguish facts, inferences, and unknowns."
    ],
    "sourceUrls": [
      "https://support.google.com/trends/answer/4365533",
      "https://developers.google.com/search/docs/monitor-debug/trends-start",
      "https://www.bls.gov/newsroom/",
      "https://business.google.com/us/think/"
    ]
  }
];
export const marketingQuestionVersion = '2026-11-07.1';
