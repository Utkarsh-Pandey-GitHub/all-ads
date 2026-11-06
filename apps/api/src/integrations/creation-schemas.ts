import {z} from 'zod';
// Used both before reserving an operation and inside provider adapters.
export const creationSchemas={
amazon:z.object({dailyBudget:z.number().positive(),targetingType:z.enum(['MANUAL','AUTO']),startDate:z.string().date()}),
apple:z.object({appId:z.string().regex(/^\d+$/),dailyBudget:z.number().positive(),currency:z.string().regex(/^[A-Z]{3}$/),countries:z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(50),startTime:z.string().datetime()}),
outbrain:z.object({budgetId:z.string().min(1).max(100),cpc:z.number().positive(),locations:z.array(z.string().min(1).max(100)).max(100),platforms:z.array(z.enum(['DESKTOP','MOBILE','TABLET'])).min(1).max(3)}),
spotify:z.object({objective:z.enum(['REACH','EVEN_IMPRESSION_DELIVERY','CLICKS','VIDEO_VIEWS','PODCAST_STREAMS']),deliveryGoalGroup:z.enum(['AWARENESS','WEBSITE_TRAFFIC','APP_PROMOTION','ENGAGEMENT_ON_SPOTIFY','LEAD_GEN','VIDEO_VIEWS'])}),
reddit:z.object({objective:z.enum(['APP_INSTALLS','BRAND_AWARENESS','CLICKS','CONVERSIONS','IMPRESSIONS','LEAD_GENERATION','SALES','VIDEO_VIEWABLE_IMPRESSIONS']),fundingInstrumentId:z.string().min(1).optional(),specialAdCategories:z.array(z.string().min(1)).max(10)}),
tiktok:z.object({objective:z.enum(['TRAFFIC','REACH','VIDEO_VIEWS','LEAD_GENERATION','WEB_CONVERSIONS','APP_PROMOTION','PRODUCT_SALES']),budget:z.number().positive(),budgetMode:z.enum(['BUDGET_MODE_DAY','BUDGET_MODE_TOTAL'])}),
snapchat:z.object({startTime:z.string().datetime(),objective:z.enum(['AWARENESS_AND_ENGAGEMENT','SALES','TRAFFIC','APP_PROMOTION','LEADS'])}),
x:z.object({fundingInstrumentId:z.string().min(1).max(100),dailyBudgetMicros:z.number().int().positive().max(Number.MAX_SAFE_INTEGER)}),
pinterest:z.object({objectiveType:z.enum(['AWARENESS','CONSIDERATION','WEB_CONVERSION','CATALOG_SALES','VIDEO_COMPLETION','SALES']),dailySpendCapMicros:z.number().int().positive().max(Number.MAX_SAFE_INTEGER)}),
microsoft:z.object({dailyBudget:z.number().positive(),timeZone:z.string().min(1).max(100)})
,
linkedin:z.object({campaignGroupId:z.string().regex(/^\d+$/),dailyBudget:z.number().positive(),cpcBid:z.number().positive(),currency:z.string().regex(/^[A-Z]{3}$/),locationUrns:z.array(z.string().regex(/^urn:li:geo:\d+$/)).min(1).max(100),localeCountry:z.string().regex(/^[A-Z]{2}$/),localeLanguage:z.string().regex(/^[a-z]{2}$/),startTime:z.string().datetime()})
,
taboola:z.object({brandingText:z.string().min(1).max(100),cpc:z.number().positive(),spendingLimit:z.number().positive(),spendingLimitModel:z.enum(['MONTHLY','ENTIRE']),countries:z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(100)})
};
