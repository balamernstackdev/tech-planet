import { useState } from "react";
import { Container } from "../layout/Container";
import { Button } from "../ui/Button";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <section className="py-0 bg-background">
      <Container>
        <div className="bg-primary rounded-3xl p-8 md:p-16 text-center shadow-2xl relative overflow-hidden text-white">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-accent rounded-full opacity-20 blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-accent rounded-full opacity-20 blur-3xl" />
          
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Stay Updated</h2>
            <p className="text-secondary/70 mb-8 text-lg">
              Get the latest deals, new arrivals and tech offers directly in your inbox.
            </p>
            
            {subscribed ? (
              <div className="bg-success/20 text-success-light border border-success/30 rounded-lg py-4 px-6 font-medium">
                Thank you for subscribing to our newsletter!
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <input 
                  type="email" 
                  required
                  placeholder="Enter your email..." 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-lg text-foreground bg-background border border-border focus:ring-2 focus:ring-accent outline-none"
                />
                <Button type="submit" size="lg" className="bg-accent hover:bg-accent/90 whitespace-nowrap">
                  Subscribe
                </Button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
