import type { Metadata } from "next";
import LegalPage, { ContactLink, type Section } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | FOVE Road Sense",
  description: "What FOVE Road Sense knows about you, why, and what you can do about it.",
};

// Every statement here describes what the app really does. When a feature starts
// to store or share something new, change this page in the same update.
const SECTIONS: Section[] = [
  {
    id: "collect",
    title: "What we keep",
    body: (
      <ul>
        <li>
          <strong>Your account:</strong> your name, email address, when you joined, and
          whether your email is verified. Your password is stored only as a scrambled value
          that we can&apos;t read.
        </li>
        <li>
          <strong>Your reports:</strong> the title, description, category, severity, road,
          exact location of the hazard, time and photos. We remove hidden details from photos,
          such as the camera and the place where they were taken.
        </li>
        <li>
          <strong>Your answers:</strong> whether you said that a hazard is still there or
          fixed, and when.
        </li>
        <li>
          <strong>Report history:</strong> each status change, when it happened and who made it.
        </li>
        <li>
          <strong>Security codes:</strong> a scrambled copy of the codes we email you, so we
          can check them.
        </li>
      </ul>
    ),
  },
  {
    id: "location",
    title: "Your live location",
    body: (
      <>
        <p>
          We use your location when you ask for it, for example to start a trip where you are.
          Your browser asks for your permission first. Once you have allowed it, your dashboard
          also uses it when you open it, to show the weather and hazards near you. You can take
          your permission back in your browser settings.
        </p>
        <p>
          If you start a trip, your browser checks your location all the time until you arrive,
          press Stop, leave the page or lock your phone. Your device works out the turns,
          warnings, speed and other trip numbers itself, and we don&apos;t receive them. Our
          server gets an area of several kilometres around you, to send the hazards in it. If you
          leave the route, it also gets your position at that moment to find a new route.
        </p>
        <p>
          We don&apos;t follow you in the background, and we don&apos;t save your live
          location, searches or trips to your account. Our server may remember an answer, such
          as a route, for a short time so it can be reused. That copy is not linked to you.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <ul>
        <li>
          <strong>To give you the service you signed up for:</strong> your account, your
          reports, the map and your trips.
        </li>
        <li>
          <strong>Because you agreed:</strong> your live location.
        </li>
        <li>
          <strong>Because it is in everyone&apos;s interest:</strong> checking reports, keeping
          accounts secure and stopping misuse.
        </li>
        <li>
          <strong>Because the law requires it:</strong> if a valid legal request obliges us.
        </li>
      </ul>
    ),
  },
  {
    id: "see",
    title: "Who can see it",
    body: (
      <>
        <ul>
          <li>
            <strong>Other signed-in users</strong> see a hazard&apos;s place, road, category,
            severity, status and date, how many people reported it, and how many say it is still
            there or fixed. They don&apos;t see your name, description or photos.
          </li>
          <li>
            <strong>Our administrators</strong> see your name, email address and full reports,
            so they can review them and help you.
          </li>
        </ul>
        <p>We don&apos;t sell your information and we don&apos;t show advertising.</p>
      </>
    ),
  },
  {
    id: "services",
    title: "Other services we use",
    body: (
      <>
        <p>Some features need help from other companies and projects:</p>
        <ul>
          <li>
            <strong>Brevo</strong> sends our emails, such as security codes and news about your
            reports. It receives your name, your email address and the message.
          </li>
          <li>
            <strong>OpenStreetMap</strong> provides the map pictures. Your browser loads them
            directly, so it sees your internet (IP) address and the area you are looking at.
          </li>
          <li>
            <strong>Wikipedia and Wikimedia Commons</strong> provide place photos. Your browser
            loads the pictures directly. Our server sends them a place name or a rough area.
          </li>
          <li>
            <strong>Photon</strong> finds places. Our server sends it what you search for, or
            the spot you want a name for. If our server can&apos;t reach it, your browser sends your
            search directly, so Photon then sees your internet (IP) address.
          </li>
          <li>
            <strong>Valhalla</strong> calculates routes. Our server sends it your start and
            destination.
          </li>
          <li>
            <strong>Open-Meteo</strong> provides the weather. Our server sends it a location
            rounded to about 11 km.
          </li>
        </ul>
        <p>
          When our server asks, these services don&apos;t learn who you are, except Brevo. Links
          to Google Street View open Google only when you choose them. Some of these services
          work outside Nigeria, so information sent to them leaves the country.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use one cookie, which keeps you signed in. It ends after 7 days without activity, or
        when you close your browser if you didn&apos;t choose “Remember me”. While you verify
        your email, your browser tab also remembers your address. Your browser keeps your first
        name until you sign out, so your dashboard can greet you quickly. We use no advertising or
        tracking cookies.
      </p>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <ul>
        <li>Your account stays until you ask us to delete it.</li>
        <li>
          Hazards and reports stay as a record of road conditions. If you delete your account,
          we remove your name from them.
        </li>
      </ul>
    ),
  },
  {
    id: "protect",
    title: "How we protect it",
    body: (
      <p>
        Only administrators can open the review area, and the server checks this every time.
        Repeated wrong passwords lock sign-in for a while. No system is perfectly safe. If a
        breach puts you at serious risk, we will tell you and the Nigeria Data Protection
        Commission, as the law requires.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the Nigeria Data Protection Act 2023, you can ask us to:</p>
        <ul>
          <li>show you the information we have about you, or give you a copy;</li>
          <li>correct something that is wrong;</li>
          <li>delete your account and personal information;</li>
          <li>stop or limit a certain use of it.</li>
        </ul>
        <p>
          Write to <ContactLink /> from the email address of your account. We will answer
          within 30 days. If you are not satisfied, you can complain to the Nigeria Data
          Protection Commission.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        People under 18 may use FOVE Road Sense only with permission from a parent or guardian.
        If a child signed up without it, write to us and we will delete the account.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Changes and contact",
    body: (
      <p>
        The date at the top shows the latest version. If we make an important change, we will
        tell you in the app or by email first. For any question about your information, write to{" "}
        <ContactLink />.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          FOVE Road Sense needs some information about you to work. This page explains what we
          keep, why, who can see it and what you can ask us to do.
        </p>
      }
      sections={SECTIONS}
    />
  );
}
