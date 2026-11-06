import React from 'react';
import {CampaignReportShell,CampaignCards} from './CampaignPerformance.shared';
export default function CampaignPerformance(props:{platform:string;source:string;onSourceChange:(s:string)=>void}){return <CampaignReportShell {...props} render={rows=><CampaignCards rows={rows}/>}/>}
