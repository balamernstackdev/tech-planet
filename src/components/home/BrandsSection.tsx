import { Container } from "../layout/Container";
import { brands } from "../../mocks/brands";

export function BrandsSection() {
  return (
    <section className="py-12 bg-background border-t border-border">
      <Container>
        <h2 className="text-xl font-bold text-center mb-8 text-muted uppercase tracking-wider">Top Brands</h2>
        
        <div className="flex overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
          <div className="flex gap-6 md:gap-12 md:justify-center min-w-max mx-auto px-4">
            {brands.map((brand) => (
              <div 
                key={brand.id}
                className="snap-center flex items-center justify-center h-16 w-32 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
              >
                <span className="font-bold text-lg text-muted-foreground">{brand.name}</span>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
