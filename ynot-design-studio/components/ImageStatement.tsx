export function ImageStatement({text}:{text?:string}){
 if(!text)return null;
 return <span className="image-statement" aria-hidden="true"><span>{text}</span></span>
}
