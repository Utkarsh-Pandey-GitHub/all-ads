import {integrationSpecs} from '../../../packages/types/src/integration-specs';
export const registry=Object.fromEntries(Object.entries(integrationSpecs).map(([platform,spec])=>[platform,{platform,capabilities:{campaignCreate:spec.create,campaignUpdate:true,reporting:true,publish:false,reason:spec.limitations}}]));
