// Canonical product taxonomy for every catalogue surface. Query lanes are
// discovery hints, not category evidence. Recognize actual objects first.
export type EvidenceProduct={title?:string;category?:string;brand?:string;description?:string;tags?:unknown;variants?:unknown[];image?:string;productSection?:string;productKind?:string;classificationVersion?:number};
export type ProductSection={key:string;label:string;queries:string[]};
export type ProductProfile={category:string;section:string;kind:string;label:string};
export const CLASSIFICATION_VERSION=2;
export const categoryLabels:Record<string,string>={home:"Home",fashion:"Fashion",beauty:"Beauty",tech:"Tech",fitness:"Fitness",jewelry:"Jewelry",kitchen:"Kitchen",outdoor:"Outdoor",pets:"Pets",travel:"Travel",kids:"Kids",auto:"Auto",electric:"Electric",sports:"Sports",all:"Other objects"};
const make=(key:string,label:string,queries:string)=>({key,label,queries:queries.split("|").filter(Boolean)});
const other=make("other","Other objects","");
const sections:Record<string,ProductSection[]>={
 home:[make("lighting","Lighting","pendant lights|table lamps|floor lamps|wall sconces|chandeliers|ceiling lights|lampshades"),make("sofas","Sofas","sofas|couches|loveseats|sectional sofa|sofa bed"),make("chairs","Chairs & seating","chairs|armchairs|stools|benches|recliners|ottomans"),make("tables","Tables & desks","coffee tables|desk|dining table|side table|console table"),make("bedroom","Bedroom","bed frames|mattresses|headboards"),make("storage","Storage","cabinets|wardrobe|bookcase|dresser|shelves|desk organizers"),make("textiles","Textiles","rugs|curtains|cushions|bedding|throws"),make("d-cor","Décor","mirrors|vases|wall art|clocks|sculptures|candles"),make("accessories","Furniture accessories","chair covers|sofa covers|furniture legs|furniture accessories")],
 fashion:[make("dresses","Dresses","dress|gown|jumpsuit"),make("tops","Tops","shirts|t shirts|blouses|sweaters|hoodies"),make("trousers","Trousers & skirts","trousers|jeans|skirts|shorts"),make("outerwear","Outerwear","jackets|coats|blazers"),make("shoes","Shoes","shoes|sneakers|boots|sandals"),make("bags","Bags","handbags|tote bags|crossbody bags|clutch bags"),make("accessories","Accessories","belts|sunglasses|wallets|hats|scarves|socks|underwear")],
 beauty:[make("skincare","Skincare","face serum|skincare|moisturizer|sunscreen|body lotion"),make("makeup","Makeup","lipstick|mascara|makeup|foundation"),make("hair","Hair","shampoo|hair conditioner|hair styling|hair serum|hair dryer"),make("fragrance","Fragrance","perfume|fragrance|cologne"),make("grooming","Grooming","shaver|beard trimmer|nail care|beauty device")],
 tech:[make("audio","Audio","headphones|earbuds|speakers|microphones|turntable|amplifier"),make("phones","Phones","smartphones|mobile phones|iPhone"),make("wearables","Wearables","smartwatch|fitness tracker"),make("cameras","Cameras","digital camera|camera lens|action camera|camera tripod"),make("computing","Computing","laptops|computers|tablet|keyboard|monitor|printer"),make("gaming","Gaming","gaming console|game controller|gaming handheld"),make("accessories","Tech accessories","phone accessories|phone case|phone stand|charging cable|power bank|ring light|adapters"),make("gadgets","Gadgets & smart home","projector|smart home|robot|electronic gadgets|security camera")],
 fitness:[make("training","Strength training","dumbbells|kettlebells|resistance bands|barbell|weight bench"),make("yoga","Yoga & Pilates","yoga mat|pilates equipment"),make("running","Running","running shoes|running belt"),make("gym-gear","Gym gear","fitness equipment|lifting straps|gym gloves|massage gun|exercise bike|treadmill")],
 jewelry:[make("necklaces","Necklaces","necklaces|pendant necklace"),make("earrings","Earrings","earrings"),make("rings","Rings","rings|signet ring"),make("bracelets","Bracelets","bracelets|bangles"),make("watches","Watches","wristwatch|mechanical watch|chronograph"),make("sets","Jewelry sets","jewelry sets|necklace and earrings set|bracelet and ring set"),make("other-jewelry","Other jewelry","jewelry|brooch|anklet|cufflinks"),make("accessories","Jewelry accessories","jewelry box|ring holder|watch strap")],
 kitchen:[make("coffee","Coffee & tea","coffee machine|coffee grinder|espresso maker|tea kettle"),make("appliances","Appliances","air fryer|blender|mixer|toaster|microwave|kitchen appliances"),make("dinnerware","Dinnerware","dinnerware|plates|bowls|mugs|cutlery|glassware"),make("cookware","Cookware & utensils","cookware|frying pan|cooking pots|kitchen utensils|cutting board"),make("storage","Kitchen storage","food containers|spice rack|kitchen organizers")],
 outdoor:[make("outdoor-furniture","Outdoor furniture","outdoor chairs|patio furniture|garden table|sun loungers|pergola"),make("lighting","Outdoor lighting","garden lighting|outdoor lamps|solar lights"),make("camping","Camping","camping tents|sleeping bag|camping equipment|binoculars"),make("garden","Garden","garden tools|planters|lawn mower|barbecue|garden equipment")],
 pets:[make("dogs","Dogs","dog beds|dog leash|dog toys|dog harness"),make("cats","Cats","cat trees|cat toys|cat litter"),make("other-pets","Other pets","pet accessories|aquarium|bird cage")],
 travel:[make("luggage","Luggage","suitcases|carry on luggage|luggage"),make("bags","Travel bags","backpacks|rucksacks|weekender bag|duffel bag"),make("accessories","Travel accessories","packing cubes|travel pillow|passport holder|travel accessories")],
 kids:[make("baby","Baby","stroller|baby crib|baby carrier|high chair|baby products"),make("toys","Toys & games","toys|playsets|building blocks|board games|puzzles"),make("clothing","Kids clothing","kids clothing|toddler clothes|baby clothes")],
 auto:[make("accessories","Car accessories","car phone mount|car accessories|car parts|car charger|dash cam"),make("care","Car care","car detailing|car wash|tire inflator"),make("interior","Car interior","car organizer|seat covers|dashboard accessories")],
 electric:[make("e-bikes","E-bikes","electric bikes|electric bicycles|ebikes"),make("scooters","Scooters","electric scooters"),make("electric-ride","Electric ride","electric dirt bike|electric motorcycle|electric skateboard|electric surfboard|efoil")],
 sports:[make("football","Football","football|soccer ball|football boots"),make("basketball","Basketball","basketball|basketball hoop"),make("tennis","Racket sports","tennis racket|padel racket|table tennis|badminton"),make("equipment","Sports equipment","golf|cycling|bicycle|swimming|volleyball|sports equipment|skateboard|fishing equipment")]
};
export function catalogueSections(category:string):ProductSection[]{return sections[category]?[...sections[category],other]:[]}
const aliases:Record<string,string>={furniture:"home",homeware:"home",interiors:"home",lighting:"home",chairs:"home",office:"home",decor:"home",clothing:"fashion",apparel:"fashion",electronics:"tech",technology:"tech",jewellery:"jewelry",outdoors:"outdoor",garden:"outdoor",automotive:"auto",baby:"kids",skin:"beauty",hair:"beauty",sport:"sports"};
const normalize=(s:unknown)=>String(s||"").replace(/<[^>]*>/g," ").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");
type Rule={category:string;section:string;kind:string;label:string;re:RegExp};
const rule=(category:string,section:string,kind:string,label:string,re:RegExp):Rule=>({category,section,kind,label,re});
// Compound object nouns before ambiguous components: e.g. ring light is
// technology, coffee table is furniture, and a sofa cover is not a sofa.
const rules:Rule[]=[
 rule("tech","accessories","charging-accessories","Charging & electronics accessories",/\b(?:usb (?:c )?(?:chargers?|charging ports?|charging stations?|power outlets?)|wireless chargers?|(?:usb|magsafe) charging docks?|cable covers?|cable management|cable organizers?)\b/),
 rule("fashion","trousers","trousers","Trousers & skirts",/\b(?:track pants?|cargo pants?|jogger pants?|sweatpants?|gym pants?|training pants?|denim jeans|dress pants?|trousers?)\b/),
 rule("home","storage","storage","Storage & cabinets",/\b(?:storage (?:bins?|baskets?|box(?:es)?|bags?|containers?)|moving storage|closet organizers?|shoe racks?|wall shelves|floating shelves|floating shelf|wall shelf)\b/),
 rule("fashion","accessories","fashion-accessories","Fashion accessories",/\b(?:bag scarves?|bag scarf|handbag charms?|wallet chains?|baseball caps?|trucker caps?|snapback caps?)\b/),
 rule("kitchen","cookware","cookware","Cookware & utensils",/\b(?:bottle openers?|corkscrews?|can openers?|jar openers?)\b/),
 rule("beauty","skincare","skincare","Skincare",/\b(?:red light therapy (?:mask|device)|led face mask|light therapy face mask)\b/),
 rule("jewelry","sets","jewelry-sets","Jewelry sets",/\b(?:jewel(?:ry|lery) sets?|jewel(?:ry|lery) (?:gift|combo) sets?|necklace (?:and )?earrings? sets?|necklace (?:and )?bracelets? sets?|earrings? (?:and )?necklace sets?)\b/),
 rule("tech","accessories","phone-accessories","Phone accessories",/\b(?:(?:phone|smartphone|iphone|ipad|tablet|magsafe|mobile|cell phone|laptop|computer) (?:ring|stand|holder|mount|grip|case|cover|charger|dock|cooler|fan|screen protector|bag|sleeve)|(?:charging|usb c|usb|lightning) (?:cable|adapter|hub)|(?:holder|mount|stand|case|cover|grip) for (?:phone|smartphone|iphone|tablet)|power banks?|screen protectors?|phone cases?|phone holders?|phone stands?|phone grips?|pop sockets?|popsockets?)\b/),
 rule("auto","accessories","car-accessories","Car accessories",/\b(?:car phone (?:mount|holder|charger)|car mounts?|car chargers?|dash ?cams?|car parts|exhaust|downpipes?|brake pads?|radiator|carplay|vehicle accessories|car accessories|car model parts)\b/),
 rule("tech","accessories","camera-lighting","Photo & video accessories",/\b(?:ring lights?|selfie (?:light|stick)|video lights?|studio (?:photo|photography) lights?|camera (?:case|bag|strap|mount|accessories)|tripods?|gimbals?)\b/),
 rule("jewelry","accessories","jewelry-accessories","Jewelry accessories",/\b(?:jewel(?:ry|lery) (?:box(?:es)?|storage|organizers?|trays?|stands?|holders?|cases?)|ring (?:holders?|box(?:es)?|sizers?)|watch (?:straps?|bands?|box(?:es)?|winders?|cases?))\b/),
 rule("home","accessories","furniture-accessories","Furniture accessories",/\b(?:(?:sofa|couch|chair|armchair|table|desk|furniture|bed) (?:armrest|covers?|slipcovers?|replacement|protectors?|legs|pads?)|slipcovers?|furniture fittings|chair cushions?)\b/),
 rule("home","textiles","cushions","Cushions & throws",/\b(?:sofa cushions?|neck rolls?|throw pillows?|cushions?|pillow covers?|blankets?|throws?)\b/),
 rule("home","textiles","curtains","Curtains",/\b(?:curtain (?:rings?|rods?|hooks?)|curtains?|drapes?|blinds?|rideaux|cortinas)\b/),
 rule("fashion","accessories","belts","Belts & accessories",/\b(?:chain belts?|waist belts?|belts?|ceinture|cinturon)\b/),
 rule("fitness","gym-gear","lifting-gear","Gym accessories",/\b(?:lifting straps?|lifting belts?|lifting gloves?|gym gloves?|gym belts?|wrist wraps?|wrist straps?|ankle straps?|gym bags?|fitness accessories|boxing gloves?|punching bags?|massage guns?|foam rollers?)\b/),
 rule("sports","tennis","racket-sports","Racket sports",/\b(?:table tennis|ping pong|tennis|padel|badminton|racquets?|rackets?)\b/),
 rule("sports","football","football","Football",/\b(?:football|soccer|football boots?|soccer cleats?)\b/),
 rule("sports","basketball","basketball","Basketball",/\bbasketball\b/),
 rule("pets","dogs","dog-supplies","Dog supplies",/\b(?:dogs?|pupp(?:y|ies)|canine|chien|perro)\b/),
 rule("pets","cats","cat-supplies","Cat supplies",/\b(?:cats?|kitten|feline|chat|gato)\b/),
 rule("pets","other-pets","pet-supplies","Pet supplies",/\b(?:pet (?:beds?|toys?|feeders?|accessories|furniture|supplies)|aquariums?|bird cages?|hamster|reptile|fish tanks?)\b/),
 rule("outdoor","lighting","outdoor-lighting","Outdoor lighting",/\b(?:(?:outdoor|garden|patio|solar) (?:[a-z]+ ){0,3}(?:lights?|lamps?|lighting|lanterns?)|solar powered lights?)\b/),
 rule("outdoor","outdoor-furniture","outdoor-furniture","Outdoor furniture",/\b(?:(?:outdoor|patio|garden|balcony) (?:[a-z]+ ){0,3}(?:sofas?|couches?|chairs?|tables?|loungers?|furniture|benches?|dining sets?|lounge sets?|sets?)|sun loungers?|pergolas?|gazebos?|hammocks?)\b/),
 rule("electric","e-bikes","e-bikes","E-bikes",/\b(?:e bikes?|ebikes?|electric (?:bicycles?|bikes?)|velo electrique|bicicleta electrica)\b/),
 rule("electric","scooters","electric-scooters","Electric scooters",/\b(?:electric scooters?|e scooters?|escooters?|trottinette electrique)\b/),
 rule("electric","electric-ride","electric-rides","Electric ride",/\b(?:electric (?:dirt bikes?|motorcycles?|skateboards?|longboards?|surfboards?|ride)|efoils?|e foil|hoverboards?)\b/),
 rule("tech","wearables","smartwatches","Smartwatches & trackers",/\b(?:smart ?watches?|apple watch|galaxy watch|fitness trackers?|smart rings?)\b/),
 rule("kids","baby","baby-gear","Baby gear",/\b(?:strollers?|pushchairs?|prams?|baby carriers?|baby monitors?|baby cribs?|cots?|high chairs?|nursery furniture|baby bottles?|pacifiers?|diapers?|poussettes?)\b/),
 rule("kids","clothing","kids-clothing","Kids clothing",/\b(?:(?:baby|toddler|kids|children|infant|girls|boys) (?:clothing|clothes|shirts?|tops?|dresses?|shoes?|pants|rompers?|bodysuits?|jackets?|outfits?)|onesies?|babywear)\b/),
 rule("kids","toys","toys","Toys & games",/\b(?:toys?|playsets?|dollhouses?|dolls?|lego|building blocks?|board games?|plushies?|stuffed animals?|educational games?|model building kits?|jigsaw puzzles?)\b/),
 rule("home","lighting","pendant-lights","Pendant lights & chandeliers",/\b(?:pendant (?:lights?|lamps?|lighting)|chandeliers?|ceiling (?:lights?|lamps?|fixtures?|pendants?)|suspension (?:luminaire|lampe)|lustres?)\b/),
 rule("jewelry","necklaces","necklaces","Necklaces",/\b(?:necklaces?|pendant jewelry|pendant jewellery|pendant necklaces?|colliers?|collares?)\b/),
 rule("home","lighting","lamps","Lamps & lighting",/\b(?:lamps?|lampshades?|light fixtures?|wall lights?|led (?:strip|tube|panel) lights?|led strips?|strip lights?|night lights?|book lights?|motion lights?|disco lights?|track lights?|sconces?|lighting|light bulbs?|luminaires?|lampes?|lamparas?|apliques?)\b/),
 rule("home","sofas","sofas","Sofas",/\b(?:sofas?|couches?|settees?|sectionals?|loveseats?|canapes?|divans?|chaise longues?)\b/),
 rule("home","chairs","chairs","Chairs & armchairs",/\b(?:chairs?|armchairs?|recliners?|fauteuils?|chaises?|sillas?|sillones?)\b/),
 rule("home","chairs","stools-benches","Stools & benches",/\b(?:stools?|ottomans?|benches?|poufs?|tabourets?)\b/),
 rule("home","tables","tables","Tables & desks",/\b(?:coffee tables?|side tables?|dining tables?|console tables?|bedside tables?|desks?|workstations?|tables?|bureaux?|mesas?)\b/),
 rule("home","bedroom","beds","Beds & mattresses",/\b(?:beds?|mattresses?|headboards?|bedframes?|lits?|matelas|colchones?)\b/),
 rule("home","storage","storage","Storage & cabinets",/\b(?:shoe racks?|shoe storage|shoe cabinets?|coat racks?|cabinet[s]?|wardrobes?|dressers?|bookcases?|shelf|shelves|shelving|sideboards?|nightstands?|drawers?|desk organi[sz]ers?|storage furniture|commodes?|armoires?|etageres?)\b/),
 rule("home","textiles","rugs","Rugs & bedding",/\b(?:rugs?|carpets?|bedding|duvets?|bed sheets?|tapis|alfombras?)\b/),
 rule("home","d-cor","mirrors","Mirrors",/\b(?:mirrors?|miroirs?|espejos?)\b/),
 rule("home","d-cor","decor","Décor & home objects",/\b(?:vases?|wall clocks?|clocks?|sculptures?|wall art|art prints?|candles?|home decor|wall decor|decor|decoration|wooden plaques?|desk sculptures?|picture frames?)\b/),
 rule("beauty","hair","hair-care","Hair care",/\b(?:shampoo|hair (?:serum|conditioner|oil|dryer|spray|straightener|mask|styling|care|brush|curler|extensions?)|conditioners?|curling irons?|cheveux)\b/),
 rule("beauty","fragrance","fragrance","Fragrance",/\b(?:perfumes?|fragrance|cologne|eau de (?:parfum|toilette)|parfums?)\b/),
 rule("beauty","makeup","makeup","Makeup",/\b(?:lipsticks?|mascara|foundation|concealer|make ?up|blush|eyeshadow|lip gloss|eyeliner)\b/),
 rule("beauty","skincare","skincare","Skincare",/\b(?:skin ?care|face (?:serum|cream|wash|mask|cleanser)|serums?|moisturi[sz]ers?|sunscreen|body lotion|face oils?|facial cleansers?|creme visage)\b/),
 rule("beauty","grooming","grooming","Grooming & nail care",/\b(?:shavers?|beard trimmers?|razors?|grooming|nail polish|nail kits?|manicure|beauty devices?)\b/),
 rule("fashion","tops","tops","Tops",/\b(?:dress shirts?|t shirts?|tees?|shirts?|blouses?|sweaters?|hoodies?|cardigans?|polo shirts?|tank tops?|chemises?|camisetas?)\b/),
 rule("fashion","dresses","dresses","Dresses & jumpsuits",/\b(?:dress(?:es)?|gowns?|jumpsuits?|robes?|vestidos?)\b/),
 rule("fashion","trousers","trousers","Trousers & skirts",/\b(?:trousers?|pants?|jeans|skirts?|shorts|leggings|pantalons?)\b/),
 rule("fashion","outerwear","outerwear","Outerwear",/\b(?:jackets?|coats?|blazers?|parkas?|manteaux?|vestes?)\b/),
 rule("fitness","running","running","Running gear",/\b(?:running shoes?|running belts?|running vests?|jogging shoes?)\b/),
 rule("fashion","shoes","shoes","Shoes",/\b(?:sneakers?|trainers?|shoes?|boots?|sandals?|loafers?|heels?|chaussures?|zapatos?)\b/),
 rule("travel","luggage","luggage","Suitcases & luggage",/\b(?:suitcases?|luggage|carry ons?|valises?|maletas?)\b/),
 rule("travel","bags","travel-bags","Travel bags",/\b(?:backpacks?|rucksacks?|weekender bags?|duff(?:el|le) bags?|travel bags?|dry bags?|backpacking bags?)\b/),
 rule("travel","accessories","travel-accessories","Travel accessories",/\b(?:packing cubes?|travel pillows?|passport holders?|luggage tags?|travel accessories|travel organi[sz]ers?)\b/),
 rule("fashion","bags","handbags","Handbags",/\b(?:handbags?|totes?|tote bags?|crossbody totes?|crossbody bags?|purses?|clutch bags?|shoulder bags?|sling bags?|sac a main)\b/),
 rule("fashion","accessories","fashion-accessories","Fashion accessories",/\b(?:sunglasses?|wallets?|card holders?|hats?|caps?|scarves?|socks?|underwear|lingerie|ties|gloves?)\b/),
 rule("jewelry","earrings","earrings","Earrings",/\b(?:earrings?|ear rings?|boucles d oreilles|pendientes)\b/),
 rule("jewelry","bracelets","bracelets","Bracelets",/\b(?:bracelets?|bangles?|pulseras?)\b/),
 rule("jewelry","rings","rings","Rings",/\b(?:rings?|bagues?|anillos?)\b/),
 rule("jewelry","watches","watches","Watches",/\b(?:watches|watch|wristwatches?|chronographs?|montres?|relojes?)\b/),
 rule("jewelry","other-jewelry","jewelry","Other jewelry",/\b(?:jewel(?:ry|lery)|gemstones?|brooches?|anklets?|cufflinks?|bijoux|joias)\b/),
 rule("kitchen","coffee","coffee-tea","Coffee & tea",/\b(?:espresso|coffee (?:machines?|makers?|grinders?|brewers?|cups?|filters?|equipment)|cafetieres?|tea (?:kettles?|pots?|infusers?)|coffee brewing)\b/),
 rule("kitchen","appliances","appliances","Kitchen appliances",/\b(?:air fryers?|kettles?|blenders?|mixers?|toasters?|microwaves?|rice cookers?|food processors?|kitchen appliances|ovens?|refrigerators?)\b/),
 rule("kitchen","cookware","cookware","Cookware & utensils",/\b(?:frying pans?|saucepans?|cookware|cooking pots?|stock pots?|skillets?|woks?|kitchen utensils?|cutting boards?|kitchen knives?|bakeware)\b/),
 rule("kitchen","dinnerware","dinnerware","Dinnerware & glassware",/\b(?:dinnerware|tableware|cutlery|plates?|bowls?|mugs?|cups?|glassware|wine glasses?|serving trays?|vaisselle)\b/),
 rule("kitchen","storage","kitchen-storage","Kitchen storage",/\b(?:food containers?|spice racks?|kitchen organi[sz]ers?|lunch box(?:es)?|food storage)\b/),
 rule("tech","audio","audio","Audio equipment",/\b(?:headphones?|headsets?|earbuds?|earphones?|speakers?|amplifiers?|turntables?|microphones?|audio equipment|soundbars?|synthesi[sz]ers?|casques audio)\b/),
 rule("tech","phones","phones","Phones",/\b(?:smartphones?|mobile phones?|cell phones?|iphones?|galaxy s\d+|telephones?)\b/),
 rule("tech","cameras","cameras","Cameras & lenses",/\b(?:cameras?|camera lenses?|dslr|camcorders?|webcams?|photography lenses?)\b/),
 rule("tech","gaming","gaming","Gaming",/\b(?:gaming consoles?|playstation|xbox|nintendo switch|handheld consoles?|game controllers?|arcade machines?|gaming handheld)\b/),
 rule("tech","computing","computers","Computers & tablets",/\b(?:laptops?|notebooks?|macbooks?|computers?|tablets?|ipads?|chromebooks?|desktop pcs?|workstations?)\b/),
 rule("tech","computing","computer-peripherals","Computer peripherals",/\b(?:keyboards?|keypads?|computer mice|gaming mouse|mouse pads?|monitors?|printers?|scanners?|graphics cards?|ssds?|hard drives?|usb hubs?)\b/),
 rule("tech","accessories","charging-accessories","Charging & electronics accessories",/\b(?:chargers?|charging stations?|power adapters?|usb cables?|adapters?|docking stations?|portable fans?|electronic accessories)\b/),
 rule("tech","gadgets","gadgets","Gadgets & smart home",/\b(?:projectors?|robots?|robotics|smart home|led matrix|security systems?|electronics|electronic gadgets|smart plugs?|smart switches?|sensors?|drones?)\b/),
 rule("fitness","training","strength","Strength training",/\b(?:dumbbells?|kettlebells?|barbells?|resistance bands?|bandes de resistance|weight benches?|weight plates?|strength training|pull up bars?|halteres?)\b/),
 rule("fitness","yoga","yoga","Yoga & Pilates",/\b(?:yoga|pilates|exercise mats?)\b/),
 rule("fitness","gym-gear","fitness","Gym & fitness equipment",/\b(?:fitness equipment|gym equipment|exercise bikes?|treadmills?|rowing machines?|fitness gear|gym gear|training equipment|exercise equipment)\b/),
 rule("sports","equipment","sports","Sports equipment",/\b(?:golf|cycling|bicycles?|mountain bikes?|swimming|volleyball|skateboards?|fishing equipment|sports equipment|skiing|snowboard|surfboards?)\b/),
 rule("outdoor","camping","camping","Camping & adventure",/\b(?:camping|tents?|sleeping bags?|lanterns?|binoculars?|telescopes?|hiking|trekking)\b/),
 rule("outdoor","garden","garden","Garden & BBQ",/\b(?:garden tools?|planters?|lawn mowers?|barbecue|bbq|grills?|garden equipment|gardening|plant pots?)\b/),
 rule("auto","care","car-care","Car care",/\b(?:car detailing|car wash|tire inflators?|tyre inflators?|car cleaners?|car polish)\b/),
 rule("auto","interior","car-interior","Car interior",/\b(?:car organi[sz]ers?|car seat covers?|seat covers?|dashboard accessories|car mats?|car interior)\b/),
];
const kinds=new Map(rules.map(({category,section,kind,label})=>[category+":"+kind,{category,section,kind,label}]));
const categoryHint=(raw:unknown)=>{const s=normalize(raw);if(sections[s])return s;if(aliases[s])return aliases[s];
 for(const part of String(raw||"").split(/[>/|]/).reverse()){const key=normalize(part);if(sections[key])return key;if(aliases[key])return aliases[key]}
 return ""};
const profile=(r:Rule):ProductProfile=>({category:r.category,section:r.section,kind:r.kind,label:r.label});
const fallback=(category="all"):ProductProfile=>({category,section:"other",kind:"other",label:category==="all"?"Other objects":"Other "+(categoryLabels[category]||category).toLowerCase()});
// Limit context to the actual subject; compatibility and marketing copy do
// not turn a stand into a phone or a cushion into a piece of furniture.
const titleRule=(title:unknown)=>{
 const t=normalize(title);if(!t)return undefined;
 if(/\bcar phone (?:mount|holder|charger)\b/.test(t))return rules.find(r=>r.kind==="car-accessories");
 if(/\b(?:shirt dress|t shirt dress)\b/.test(t))return rules.find(r=>r.kind==="dresses");
 if(/\b(?:set|sets|combo|piece|pieces|pcs)\b/.test(t)&&[/(?:necklace|collier)/,/(?:bracelet|bangle)/,/(?:earring|ear ring)/,/(?:\bring\b|\brings\b)/].filter(re=>re.test(t)).length>=2)return rules.find(r=>r.kind==="jewelry-sets");
 const core=t.split(/\b(?:for|with|compatible with|fits|designed for|pour|para|avec|con)\b/)[0].trim();
 const hit=rules.find(r=>r.re.test(core));
 return hit||rules.find(r=>r.re.test(t));
};
const profileCache=new WeakMap<object,ProductProfile>();
export function classifyProduct(p:EvidenceProduct):ProductProfile{
 const cached=profileCache.get(p);if(cached)return cached;
 let out:ProductProfile|undefined;
 // Versioned server classification is authoritative for the reduced mobile payload.
 if(p.classificationVersion===CLASSIFICATION_VERSION&&p.productKind){out=kinds.get(p.category+":"+p.productKind);if(!out&&p.productKind==="other")out=fallback(categoryHint(p.category)||"all")}
 if(!out){const title=titleRule(p.title);if(title)out=profile(title)}
 const hinted=categoryHint(p.category);
 if(!out){
  const tags=Array.isArray(p.tags)?p.tags.filter((t):t is string=>typeof t==="string"):[];
  const tagRules=tags.map(titleRule).filter((r):r is Rule=>!!r);
  const variants=Array.isArray(p.variants)?p.variants.flatMap((v:any)=>v&&v.available!==false?[v.label||v.title||""]:[]):[];
  const variantRules=variants.map(titleRule).filter((r):r is Rule=>!!r);
  const desc=String(p.description||"").replace(/<[^>]*>/g," ").trim().split(/[.!?\n]/)[0].slice(0,200);
  const descRule=titleRule(desc)||String(p.description||"").replace(/<[^>]*>/g," ").slice(0,1200).split(/[.!?\n]/).slice(1,5).filter(line=>/^\s*(?:this|our|a|an|the|introducing|meet|discover)\b/i.test(line)).map(titleRule).find(Boolean);
  const evidence=[...tagRules,...variantRules,...(descRule?[descRule]:[])];
  const compatible=hinted?evidence.filter(r=>r.category===hinted):evidence;
  const strong=compatible.find(r=>compatible.every(o=>o.category===r.category));
  if(strong)out=profile(strong);
  else if(hinted)out=fallback(hinted);
  else if(evidence.length&&evidence.every(r=>r.category===evidence[0].category))out=fallback(evidence[0].category);
  else out=fallback();
 }
 profileCache.set(p,out);return out;
}
export function canonicalProduct<T extends EvidenceProduct>(p:T){
 const v=classifyProduct(p);return {...p,category:v.category,productSection:v.section,productKind:v.kind,classificationVersion:CLASSIFICATION_VERSION};
}
export function productSectionLabel(p:EvidenceProduct){const v=classifyProduct(p);return v.category==="all"?v.label:categoryLabels[v.category]+" · "+v.label}
export function groupCatalogueProducts<T extends EvidenceProduct>(items:readonly T[]){
 type Group={key:string;category:string;label:string;entries:{product:T;index:number}[]};
 const groups=new Map<string,Group>();
 items.forEach((product,index)=>{const p=classifyProduct(product),key=p.category+":"+p.kind;let g=groups.get(key);if(!g){g={key,category:p.category,label:productSectionLabel(product),entries:[]};groups.set(key,g)}g.entries.push({product,index})});
 const byCategory=new Map<string,Group[]>();
 for(const g of groups.values()){const a=byCategory.get(g.category)||[];a.push(g);byCategory.set(g.category,a)}
 return [...byCategory.values()].flat();
}
// Exact broad-label queries may match products whose title uses a more
// specific noun ("furniture" -> sofa, "computing" -> MacBook).
export function broadCatalogueQuery(query:string):{category?:string;sections?:{category:string;section:string}[];queries:string[]}|null{
 const q=normalize(query);if(!q)return null;
 const matches=Object.entries(sections).flatMap(([category,ss])=>ss.filter(s=>normalize(s.label)===q||normalize(s.key)===q).map(s=>({category,section:s.key,queries:s.queries})));
 // Broad section labels are not interchangeable with object nouns: e.g.
 // "sofas" must not include chairs, and "bags" can span departments.
 if(matches.length)return {sections:matches.map(({category,section})=>({category,section})),queries:matches.flatMap(m=>m.queries)};
 const category=categoryHint(q);if(!category)return null;
 const ss=sections[category];return {category,queries:ss.flatMap(s=>s.queries)};
}
export function broadCatalogueMatches(query:string,p:EvidenceProduct):boolean{
 const broad=broadCatalogueQuery(query);if(!broad)return false;const v=classifyProduct(p);
 return broad.category===v.category||!!broad.sections?.some(s=>s.category===v.category&&s.section===v.section);
}
