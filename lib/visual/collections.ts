export const visualCollections=[
 {id:"liquid-metal",title:"Liquid Metal",subtitle:"Chrome · Silver · Reflective",description:"Reflective finishes, polished metal and sculptural forms.",terms:["chrome table lamp","chrome chair","silver metallic handbag","stainless steel sculptural vase"],match:/\b(chrome|chromed|silver|metallic|stainless steel|polished steel)\b/i,tone:"#78848b"},
 {id:"soft-living",title:"Soft Living",subtitle:"Bouclé · Cream · Curves",description:"Tactile fabrics, gentle curves and quiet neutral tones.",terms:["cream boucle chair","curved boucle sofa","ivory textured cushion","cream knit cardigan"],match:/boucl[eé]|\b(cream|ivory|curved|sherpa|teddy|knit)\b/i,tone:"#aa9580"},
 {id:"transparent-world",title:"Transparent World",subtitle:"Glass · Acrylic · Light",description:"Translucent materials and objects that let light through.",terms:["clear acrylic chair","transparent glass lamp","clear glass vase","transparent acrylic handbag"],match:/\b(transparent|clear|glass|acrylic|lucite|translucent)\b/i,tone:"#758e98"},
 {id:"black-edition",title:"Black Edition",subtitle:"Black · Matte · Industrial",description:"Deep black finishes, bold silhouettes and understated technology.",terms:["matte black electric bike","black wireless headphones","matte black floor lamp","black leather handbag"],match:/\b(black|obsidian|noir)\b/i,tone:"#303237"},
 {id:"future-objects",title:"Future Objects",subtitle:"Space age · Sculptural · Unexpected",description:"Unconventional forms and playful, forward-looking design.",terms:["space age table lamp","futuristic sculptural chair","levitating lamp","futuristic digital clock"],match:/space.?age|futurist|levitat|sculptur|\b(ufo|orbital)\b/i,tone:"#8a6b8e"},
 {id:"earth-elements",title:"Earth Elements",subtitle:"Stone · Wood · Nature",description:"Natural materials, earthy textures and organic shapes.",terms:["travertine coffee table","walnut table lamp","rattan chair","linen handbag"],match:/travertine|walnut|rattan|linen|\b(stone|wood|wooden|oak)\b/i,tone:"#887660"}
] as const;
export type VisualCollection=typeof visualCollections[number];

/** Representative photographs from verified YNOT catalogue search responses. */
export const collectionCovers:Record<string,string>={
 "liquid-metal":"https://cdn.shopify.com/s/files/1/0355/1320/4874/files/Domo_Chrome_Mushroom_Table_Lamp363.png",
 "soft-living":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24WES56687-220836_df0723070d3c83262b14eb885ae5f2fb_dtl_1.jpg",
 "transparent-world":"https://cdn.shopify.com/s/files/1/0700/9052/2658/files/clear-acrylic-folding-chair-modern-transparent-dining-chair-space-saving-design-6892292.png",
 "black-edition":"https://cdn.shopify.com/s/files/1/2699/8854/files/Ace_Two-Matte_Black.png",
 "future-objects":"https://cdn.shopify.com/s/files/1/0710/5386/9302/files/Space_Age_Ambient_UFO_Acrylic_Table_Lamp_orange.jpg",
 "earth-elements":"https://cdn.shopify.com/s/files/1/0613/3107/9307/files/DEQ24FER45467-214085_75409afc066d72f3ce88d050bce82764_dtl_1.jpg"
};
