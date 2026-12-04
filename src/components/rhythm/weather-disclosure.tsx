import {currentConditions} from '../../lib/weather/model';
import type {Snapshot} from '../../lib/weather/contracts';

export function hasLiveWeather(snapshot:Snapshot|null,now:number,sample:boolean):boolean {
 return !sample && snapshot!==null && currentConditions(snapshot,now)!==null;
}

type DisclosureCopy={disclosureTitle:string;disclosureSource:string;disclosure:string};
export function WeatherDisclosure({visible,copy}:{visible:boolean;copy:DisclosureCopy}){
 if(!visible)return null;
 return <footer aria-label={copy.disclosureTitle} className="rhythm-footer mx-auto w-full max-w-content border-t border-line px-4 py-6 text-sm leading-6 text-muted sm:px-6 lg:px-8">
  <p><a className="inline-flex min-h-11 items-center rounded-sm text-accent-text underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" href="https://www.weatherapi.com/" target="_blank" rel="noreferrer">{copy.disclosureSource}</a></p>
  <p className="mt-2">{copy.disclosure}</p>
 </footer>;
}
