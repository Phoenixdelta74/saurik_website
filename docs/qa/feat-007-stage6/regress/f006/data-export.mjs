// FEAT-007 stage 6 TC-04 copy, re-pointed to / on the default build (:4290); pre-change build :4291. Patched by QA.
// Imports the data exports AC-06, AC-12 and AC-14 compare against, and prints them as JSON.
import { SOFTWARE_CAPABILITIES } from '../../../../../src/data/softwareData.js';
import { DELIVERY_PROCESS, COMPANY_INFO, COMPANY_LOCATION, SOFTWARE_DELIVERY } from '../../../../../src/data/companyData.js';
import * as lower from '../../../../../src/data/homepageLowerContent.js';
console.log(JSON.stringify({ SOFTWARE_CAPABILITIES: SOFTWARE_CAPABILITIES.map(({ id, title, subtitle }) => ({ id, title, subtitle })), DELIVERY_PROCESS, companyName: COMPANY_INFO.name, COMPANY_LOCATION, SOFTWARE_DELIVERY, lowerExports: Object.keys(lower), register: lower.HOMEPAGE_LOWER_IMAGE_REGISTER, rawLower: lower }, null, 2));
