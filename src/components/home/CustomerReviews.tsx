import { Star, CheckCircle } from "lucide-react";
import { Container } from "../layout/Container";
import { reviews } from "../../mocks/reviews";

export function CustomerReviews() {
  return (
    <section className="py-10 md:py-12 bg-secondary/30">
      <Container>
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">What Our Customers Say</h2>
          <p className="text-muted max-w-2xl mx-auto">
            Read authentic reviews from technology enthusiasts and professionals who trust Tech Planet.
          </p>
        </div>
        
        <div className="flex overflow-x-auto pb-8 -mx-4 px-4 snap-x snap-mandatory hide-scrollbar">
          <div className="flex gap-6 w-max mx-auto">
            {reviews.map((review) => (
              <div 
                key={review.id}
                className="snap-center w-[300px] md:w-[350px] bg-background p-6 rounded-2xl shadow-sm border border-border flex flex-col"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-4 h-4 ${i < review.rating ? "fill-warning text-warning" : "text-muted/30"}`} 
                    />
                  ))}
                </div>
                <p className="text-foreground italic mb-6 flex-1">"{review.text}"</p>
                <div className="flex flex-col border-t border-border pt-4">
                  <span className="font-bold">{review.author}</span>
                  {review.verified && (
                    <span className="text-xs text-success flex items-center gap-1 mt-1 font-medium">
                      <CheckCircle className="w-3 h-3" /> Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
