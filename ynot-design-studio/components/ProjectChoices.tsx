"use client";
type Service={title:string;description:string;tag:string};
export function ProjectChoices({projectTypes,services,type,selectedServices,onType,onService,requiredType=false}:{projectTypes:string[];services:Service[];type:string;selectedServices:string[];onType:(value:string)=>void;onService:(value:string)=>void;requiredType?:boolean}){
 return <div className="project-choice-section">
  <fieldset className="project-choice-set"><legend>Choose your project type {requiredType&&<small>Required</small>}</legend><div className="project-choice-grid">
   {projectTypes.map(value=><label key={value} className={"project-choice-card"+(type===value?" is-selected":"")}><input type="radio" name="project-type-choice" value={value} checked={type===value} required={requiredType} onChange={()=>onType(value)}/><span>{value}</span><span className="project-choice-mark" aria-hidden="true">{type===value?"✓":"+"}</span></label>)}
  </div></fieldset>
  <fieldset className="project-choice-set"><legend>What would you like to create? <small>Choose any</small></legend><div className="project-choice-grid">
   {services.map(service=><label key={service.title} className={"project-choice-card"+(selectedServices.includes(service.title)?" is-selected":"")} title={service.description}><input type="checkbox" checked={selectedServices.includes(service.title)} onChange={()=>onService(service.title)}/><span>{service.title}</span><span className="project-choice-mark" aria-hidden="true">{selectedServices.includes(service.title)?"✓":"+"}</span></label>)}
  </div></fieldset>
 </div>;
}
