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
  ]
];
for(const [name,raw,title,category,keys] of fixtures){const r=f(raw,title,category);for(const k of keys)assert.ok(r.sections.some(s=>s.key===k),name+":"+k);assert.doesNotMatch(JSON.stringify(r),/White Glove|hello@example|Free shipping|Contact us/);if(!raw)assert.equal(r.overview.length+r.sections.length,0);if(name==="chair")assert.match(r.sections.find(s=>s.key==="warranty").items[0],/Restrictions apply/);console.log("PASS "+name);}
