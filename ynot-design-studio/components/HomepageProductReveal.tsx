import "./HomepageProductReveal.css";

const productPhoto="https://cdn.shopify.com/s/files/1/0609/3094/9367/files/sculptural-green-round-sofa-with-asymmetrical-curve-back-for-open-living-main-pr-3112.webp";
const destination="https://ynotworld.app/business/dropshipping?product=example-olive#store-preview";

export function HomepageProductReveal({locale="en"}:{locale?:"en"|"fr"}){
 const fr=locale==="fr";
 return <section className="homepage-product-reveal" id="product-reveal-demo" aria-labelledby="product-reveal-title">
   <div className="homepage-product-image" data-header-tone="dark">
     <img src={productPhoto+"?width=1600"}
       srcSet={[760,1100,1600].map(w=>productPhoto+"?width="+w+" "+w+"w").join(",")}
       sizes="100vw" alt={fr?"Canapé sculptural vert olive dans un intérieur lumineux":"Sculptural olive sofa in a light-filled interior"} decoding="async" loading="eager"/>
   </div>
   <div className="homepage-product-story" data-header-tone="light">
     <div className="homepage-product-copy">
       <p className="homepage-product-kicker">{fr?"Concept de boutique YNOT / Expérience produit":"YNOT storefront concept / Product experience"}</p>
       <h2 id="product-reveal-title">{fr?<>Le produit.<br/>Avant les mots.</>:<>The product.<br/>Before the words.</>}</h2>
       <p>{fr?"Un visuel plein écran, puis les détails se dévoilent au fil du défilement. Une nouvelle façon de découvrir vos produits en ligne.":"A full-screen product image. Details emerge naturally as you scroll. A more immersive way to experience your catalogue online."}</p>
       <a className="homepage-product-cta" href={destination}>{fr?"Essayer la page produit":"Try the product page"}</a>
       <small>{fr?"Visuel produit illustratif, exemple de boutique.":"Illustrative sample product, storefront demonstration."}</small>
     </div>
   </div>
 </section>;
}
