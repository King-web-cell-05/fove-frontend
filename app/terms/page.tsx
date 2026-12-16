import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { ContactLink, type Section } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms and Conditions | FOVE Road Sense",
  description: "The rules for using FOVE Road Sense.",
};

const SECTIONS: Section[] = [
  {
    id: "service",
    title: "What FOVE Road Sense does",
    body: (
      <>
        <p>
          FOVE Road Sense lets people in Nigeria report road hazards, see hazards others
          reported, check the weather and plan trips. We review reports, but we don&apos;t
          repair roads and we are not a government agency.
        </p>
        <p>
          <strong>We are not an emergency service.</strong> If anyone is hurt or in danger,
          call 112.
        </p>
      </>
    ),
  },
  {
    id: "safety",
    title: "Your safety comes first",
    body: (
      <ul>
        <li>Don&apos;t use the app while you are driving. Stop somewhere safe first, or ask a passenger.</li>
        <li>
          If you want directions and warnings while you drive, start them before you set off and
          leave your phone in a holder. They can be late, wrong or missing, so always watch the
          road.
        </li>
        <li>Don&apos;t put yourself or others at risk to report a hazard or take a photo.</li>
        <li>Always follow the road, traffic signs and the law, even when the app says something else.</li>
      </ul>
    ),
  },
  {
    id: "accuracy",
    title: "What the information means",
    body: (
      <>
        <ul>
          <li>
            <strong>Reported</strong> means someone told us about it and we have not confirmed it.
          </li>
          <li>
            <strong>Verified</strong> means our team reviewed the report and accepted it. The
            hazard may have changed since then.
          </li>
          <li>
            <strong>Resolved</strong> means we were told or could see that it was fixed.
          </li>
        </ul>
        <p>
          A road without hazards on the map is not necessarily safe. It may only mean that
          nobody has reported anything.
        </p>
        <p>
          Routes, travel times, weather, place names and place photos come from other
          services. They can be wrong, late or unavailable. Use them as help, not as your
          only source.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>You must be at least 18, or have permission from a parent or guardian.</li>
        <li>Give your real name and an email address that belongs to you.</li>
        <li>Keep your password secret. Tell us quickly if someone else may be using your account.</li>
        <li>You can stop using the app at any time and ask us to delete your account.</li>
      </ul>
    ),
  },
  {
    id: "reports",
    title: "Reports and photos",
    body: (
      <>
        <p>When you send a report, you agree to:</p>
        <ul>
          <li>
            report only what you saw yourself, as accurately as you can, also when you say that a
            hazard is still there or fixed;
          </li>
          <li>send only photos you took or may share;</li>
          <li>avoid showing faces, number plates or private property where you can;</li>
          <li>send nothing false, illegal, insulting or meant as advertising.</li>
        </ul>
        <p>
          Your reports and photos stay yours. You allow us to store them, show them in the
          app, correct details such as the category, and use them to run and improve FOVE Road
          Sense. This includes sharing the hazard, without your name, with people who can fix
          the road.
        </p>
        <p>We may reject or remove a report that breaks these rules.</p>
      </>
    ),
  },
  {
    id: "misuse",
    title: "What is not allowed",
    body: (
      <>
        <ul>
          <li>Trying to get into other accounts or parts of the service that are not meant for you.</li>
          <li>Overloading the service, or copying its data in bulk without our permission.</li>
          <li>Using the app to follow, harass or harm anyone.</li>
        </ul>
        <p>
          We may suspend an account that breaks these terms. If you think we made a mistake,
          write to us and we will look at it again.
        </p>
      </>
    ),
  },
  {
    id: "others",
    title: "Data from other services",
    body: (
      <p>
        Maps and place names use data © OpenStreetMap contributors. Weather comes from
        Open-Meteo, routes from Valhalla, and place photos from Wikipedia and Wikimedia
        Commons, with the photographer and licence shown next to each photo. Their own terms
        apply to that content.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We work to keep the service correct and available, but we can&apos;t promise that it
          always is. As far as the law allows, we are not responsible for loss or damage caused
          by relying on information in the app, or by the app being unavailable.
        </p>
        <p>
          Nothing in these terms takes away rights that the law gives you, or limits
          responsibility that the law does not let us limit.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes and the law that applies",
    body: (
      <>
        <p>
          We may change these terms. The date at the top shows the latest version. If a change
          matters to you, we will tell you in the app or by email before it applies.
        </p>
        <p>These terms follow the laws of the Federal Republic of Nigeria.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        Questions about these terms? Write to <ContactLink />.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms and Conditions"
      intro={
        <p>
          These are the rules for using FOVE Road Sense. By creating an account, you agree to
          them. How we handle your information is explained in our{" "}
          <Link
            href="/privacy"
            className="font-semibold text-brand underline underline-offset-4"
          >
            Privacy Policy
          </Link>
          .
        </p>
      }
      sections={SECTIONS}
    />
  );
}
