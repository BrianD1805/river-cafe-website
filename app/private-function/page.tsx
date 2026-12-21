import type { Metadata } from "next";
import EventEnquiryPage from "../events/enquiry-page";
import { enquiryConfig } from "../events/enquiry-config";

export const metadata: Metadata = {
  title: "The River Café | Catering Private Function",
  description: "Enquire about a private catered function for 25 to 150 seated guests at The River Café in Nairobi.",
};

export default function Page() {
  return <EventEnquiryPage config={enquiryConfig.catering} />;
}
