import { Truck, ShieldCheck, RefreshCw, Headphones } from "lucide-react";
import { Container } from "../layout/Container";

const features = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Quick delivery across India",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description: "Safe and secure checkout",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "Simple return process",
  },
  {
    icon: Headphones,
    title: "Warranty Support",
    description: "Reliable product support",
  },
];

export function WhyChooseUs() {
  return (
    <section className="py-16 bg-background">
      <Container>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className="flex flex-col items-center text-center p-4 sm:p-6 rounded-2xl bg-secondary/30 hover:bg-secondary/50 transition-colors">
                <div className="h-12 w-12 sm:h-16 sm:w-16 bg-background rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm">
                  <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-accent" />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1 sm:mb-2">{feature.title}</h3>
                <p className="text-muted text-xs sm:text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
