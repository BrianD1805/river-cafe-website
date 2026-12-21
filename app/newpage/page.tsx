import type { Metadata } from "next";
import EventEnquiryPage from "../events/enquiry-page";
import { enquiryConfig } from "../events/enquiry-config";

export const metadata: Metadata = {
  title: "The River Café | À la Carte Private Function",
  description: "Enquire about a private à la carte function for up to 80 seated guests at The River Café in Nairobi.",
};

export default function Page() {
  return <EventEnquiryPage config={enquiryConfig.aLaCarte} />;
}
