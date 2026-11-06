export interface ResearchSource { url:string; title:string; excerpt?:string; publishedAt?:string }
export interface AnalysisAnswer { id:string;category:string;question:string;choice:string;confidence:number;probabilities:Record<string,number>;model:string;requestId?:string }
export interface AnalysisEvidence {
 pages:{url:string;title:string;text:string;fetchedAt:string;sha256:string}[];
 rea:{evidenceId?:string;operation:string;summary:unknown}[];
 limitations:string[];
}
export interface CompanyReport {
 name:string;description:string;audience:string;positioning:string;industry:string;offerings:string[];journey:string[];opportunities:string[];
 experiments:{name:string;hypothesis:string;channel:string;kpi:string;successCriteria:string}[];
 risks:string[];unknowns:string[];nextSteps:string[];
}
export interface AnalysisJob {
 id:string;questionVersion?:string;status:'queued'|'inspecting'|'researching'|'deciding'|'writing'|'complete'|'failed';stage:string;progress:number;
 createdAt:string;updatedAt:string;input:{name?:string;url?:string;description?:string;artifactId?:string};
 warnings:string[];error?:string;outputDiagnostics?:{code:string;model:string;requestId?:string;finishReason?:string;issues?:{path:string;code:string}[]};evidence?:AnalysisEvidence;
 researchRounds?:{summary:string;sources:ResearchSource[];retrievedAt:string}[];
 research?:{summary:string;sources:ResearchSource[];retrievedAt:string};
 answers:AnalysisAnswer[];report?:CompanyReport;businessId?:string;generationModel?:string;
}
