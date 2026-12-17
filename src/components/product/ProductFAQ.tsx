import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FAQ {
  question: string;
  answer: string;
}

interface ProductFAQProps {
  faq?: FAQ[];
}

// Fallback mock FAQs if none provided
const mockFaqs: FAQ[] = [
  {
    question: "Is this product brand new and sealed?",
    answer: "Yes, all our products are 100% brand new, authentic, and come in their original sealed packaging directly from the manufacturer."
  },
  {
    question: "What is the return policy?",
    answer: "We offer a 7-day hassle-free return policy. If you receive a defective or damaged product, you can request a replacement or refund within 7 days of delivery."
  },
  {
    question: "Does it come with a warranty?",
    answer: "Yes, this product includes a standard 1-year manufacturer warranty. You can claim warranty services at any authorized service center by providing your invoice."
  },
  {
    question: "How long does shipping take?",
    answer: "Standard delivery typically takes 3-5 business days. Express delivery (1-2 days) is available in select locations at an additional cost."
  }
];

export function ProductFAQ({ faq }: ProductFAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqsToDisplay = faq && faq.length > 0 ? faq : mockFaqs;

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-3xl space-y-4">
      <h3 className="font-bold text-xl text-foreground mb-6">Frequently Asked Questions</h3>
      <div className="space-y-3">
        {faqsToDisplay.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div 
              key={index} 
              className="border border-border rounded-lg overflow-hidden transition-all duration-200"
            >
              <button
                className="w-full px-5 py-4 flex items-center justify-between bg-background hover:bg-secondary/20 transition-colors text-left"
                onClick={() => toggleAccordion(index)}
                aria-expanded={isOpen}
              >
                <span className="font-medium text-foreground">{item.question}</span>
                {isOpen ? (
                  <ChevronUp className="h-5 w-5 text-muted shrink-0" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-muted shrink-0" />
                )}
              </button>
              
              <div 
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-5 py-4 text-sm text-muted-foreground bg-secondary/5 border-t border-border">
                  {item.answer}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
