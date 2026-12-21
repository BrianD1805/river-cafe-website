import type { Metadata } from "next";
import EventEnquiryPage from "../events/enquiry-page";
import { enquiryConfig } from "../events/enquiry-config";

export const metadata: Metadata = {
  title: "The River Café | Cocktail Private Function",
  description: "Enquire about a private standing cocktail party for up to 450 guests at The River Café in Nairobi.",
};

export default function Page() {
  return <EventEnquiryPage config={enquiryConfig.cocktail} />;
}
