const assert=require("node:assert/strict");
const fs=require("node:fs");
const ts=require("typescript");
const vm=require("node:vm");
const src=fs.readFileSync(require("node:path").join(__dirname,"../lib/visual/studio-product-description.ts"),"utf8");
const out=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(out.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
const exportsObject={};vm.runInNewContext(out.outputText,{exports:exportsObject});
const f=exportsObject.formatProductDescription;
const fixtures=[
  [
    "chair",
    "The NAMI chair consists of a powder coated steel frame with a beautifully molded plastic shell. The shell contains 97% Danish household plastic trash added 3% color pigment. Houe offers a two-year warranty on all products. Restrictions apply. Overall Dimensions : 20.5\" w x 22.5\"d x 17.5\"/29.5\"h Our promise to you - a true White Glove delivery service. If you have any questions contact us at hello@example.com.",
    "NAMI chair",
    "outdoor",
    [
      "materials",
      "dimensions",
      "warranty"
    ]
  ],
  [
    "lighting",
    "<p>Ribbed glass shade.</p><li>Bulb type: E27</li><li>Wattage: 12 W</li><li>Dimmable: No</li><li>Diameter: 30 cm</li><li>Installation: hardwired</li><p>Free shipping.</p>",
    "Pendant lamp",
    "home",
    [
      "materials",
      "dimensions",
      "energy",
      "installation"
    ]
  ],
  [
    "missing",
    "",
    "Unknown",
    "home",
    []
  ],
  [
    "general",
    "<p>USB-C charging. Weight: 120 g.</p><p>Contact us for assistance.</p>",
    "Wireless speaker",
    "tech",
    [
      "dimensions"
    ]
  ],
  ["skincare","SIZE: 1.01 FL.OZ | 30ML - 100ML SKIN TYPE: ALL SKIN TYPES IDEAL FOR: DAMAGED SKIN | REDNESS | SENSITIVE SKIN FORMULATION: LIGHTWEIGHT LIQUID SUMMARY Madagascar Centella Ampoule contains Centella Asiatica Extract. KEY FEATURE Soothing Care: Calms redness and irritated skin.","Madagascar Centella Ampoule","beauty",["size","skin","ingredients","benefits"]],
  ["fashion","SIZE: S–XL FIT: relaxed MATERIAL: 95% cotton, 5% elastane CARE INSTRUCTIONS: Machine wash at 30°C. COLOR: Blue.","Cotton dress","fashion",["size","materials","care"]],
  ["electronics","Processor: 8-core RAM: 8 GB Storage: 128 GB Battery life: 10 hours Charging: USB-C Compatible with: Android. Package contents: tablet, cable. Warning: Keep away from water.","Tablet","tech",["technical","power","compatibility","contents","safety"]],
  ["fitness","Resistance levels: 8 Maximum load: 120 kg Assembly: required. Materials: steel. Warranty: 2 years.","Exercise bike","fitness",["technical","dimensions","installation","materials","warranty"]],
  ["kitchen","Capacity: 1.5 L Material: stainless steel. Voltage: 220 V Cleaning instructions: Wipe clean.","Electric kettle","kitchen",["size","materials","power","care"]],
  ["pet","Suitable for: small dogs. Dimensions: 60 x 40 cm. Materials: cotton. Care instructions: machine wash.","Pet bed","pets",["skin","dimensions","materials","care"]],
  ["kids","Age range: 3–6 years. Box contents: 20 wooden blocks. Warning: choking hazard, small parts.","Wooden building blocks","kids",["safety","contents"]],
  ["nutrition","Nutrition facts: 120 calories per serving. Protein: 20 g. Ingredients: pea protein. Directions: mix with water.","Protein powder","fitness",["nutrition","ingredients","usage"]]
];
for(const [name,raw,title,category,keys] of fixtures){const r=f(raw,title,category);for(const k of keys)assert.ok(r.sections.some(s=>s.key===k),name+":"+k);assert.doesNotMatch(JSON.stringify(r),/White Glove|hello@example|Free shipping|Contact us/);if(!raw)assert.equal(r.overview.length+r.sections.length,0);if(name==="chair")assert.match(r.sections.find(s=>s.key==="warranty").items[0],/Restrictions apply/);if(name==="skincare"){assert.ok(!r.sections.some(s=>s.key==="care"));assert.ok(r.sections.find(s=>s.key==="benefits").items.some(s=>s.includes("Soothing Care: Calms")));}console.log("PASS "+name);}
