"use client";

import {
  useId,
  useState,
  useRef,
  useEffect,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import CTAButton from "@/components/navbar/CTAButton";
import { company } from "@/lib/data/company";
import { contactServiceOptions } from "@/lib/data/services";
import { isWebsiteOfferOpen, websiteOfferCampaign, websiteOfferEnds, websiteOfferService } from "@/lib/website-offer";
import { getAnalyticsConsentSnapshot } from "@/lib/consent";
import {
  contactSchema,
  flattenContactErrors,
  type ContactFieldKey,
} from "@/lib/validation/contact";
import ContactRecovery from "@/components/contact/ContactRecovery";
import { trackContactConversion } from "@/lib/google-ads";
import { sendContactRequest, readContactSuccess, type ContactAttempt } from "@/lib/contact-client";
import ContactSuccess from "./ContactSuccess";
import { labelClass } from "@/design";

const emptyForm = {
  name: "",
  company: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

/** Whitelisted, non-personal context from links on service pages. */
const serviceFromLink: Record<string, (typeof contactServiceOptions)[number]> =
  {
    web: "Spletne strani / UI-UX",
    graphic: "Grafično oblikovanje / logotip / celostna podoba",
    software: "Programska oprema po meri / SaaS",
    app: "Spletna ali mobilna aplikacija",
    office: "JU-TAN Office",
    support: "Svetovanje ali dolgoročna podpora",
  };

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function getLinkedService() {
  const query = new URLSearchParams(window.location.search);
  const key = query.get("service");
  if (key && Object.hasOwn(serviceFromLink, key)) return serviceFromLink[key];
  return query.get("utm_campaign") === websiteOfferCampaign ? websiteOfferService : "";
}

const getServerService = () => "";
const subscribeToHydration = () => () => {};
const getClientReady = () => true;
const getServerReady = () => false;

type FieldErrors = Partial<Record<ContactFieldKey | "form", string>>;

function subscribeToOffer(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const remaining = websiteOfferEnds - Date.now();
    if (remaining <= 0) return onChange();
    timer = setTimeout(schedule, Math.min(remaining, 2_147_483_647));
  };
  if (isWebsiteOfferOpen()) schedule();
  return () => clearTimeout(timer);
}

export default function ContactForm({ initialOfferOpen = false }: { initialOfferOpen?: boolean }) {
  const offerOpen = useSyncExternalStore(subscribeToOffer, isWebsiteOfferOpen, () => initialOfferOpen);
  const hydrated = useSyncExternalStore(subscribeToHydration, getClientReady, getServerReady);
  const formId = useId();
  const submitting = useRef(false);
  const attempt = useRef<ContactAttempt>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const linkedService = useSyncExternalStore(
    subscribeToLocation,
    getLinkedService,
    getServerService,
  );
  // Undefined means untouched; an explicit empty selection must remain empty.
  const [form, setForm] = useState({
    ...emptyForm,
    service: undefined as string | undefined,
  });
  const requestedService = form.service ?? linkedService;
  const selectedService = requestedService === websiteOfferService && !offerOpen ? "" : requestedService;
  const [consent, setConsent] = useState(false);
  const [consentAt, setConsentAt] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const update =
    (key: keyof typeof emptyForm) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      const value = event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
      setErrors((current) => {
        const next = { ...current };
        delete next[key];
        delete next.form;
        return next;
      });
    };

  const describedBy = (id: string, key: ContactFieldKey) =>
    errors[key] ? id : undefined;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting.current || success) return;
    setErrors({});

    const parsed = contactSchema.safeParse({
      name: form.name,
      company: form.company,
      email: form.email,
      phone: form.phone,
      service: selectedService,
      message: form.message,
      consent,
      consentAt: consent ? consentAt || new Date().toISOString() : "",
      website: honeypot,
    });

    if (!parsed.success) {
      const fieldErrors = flattenContactErrors(parsed.error);
      // Without consent, its timestamp cannot exist. Show one actionable
      // message to visitors without weakening the schema or server checks.
      if (!consent) delete fieldErrors.consentAt;
      setErrors(fieldErrors);
      return;
    }

    submitting.current = true;
    setLoading(true);
    let completed = false;

    try {
      const response = await sendContactRequest(parsed.data, attempt.current);
      if (!response.ok) {
        setErrors({
          form:
            response.status === 429
              ? "Preveč poskusov. Poskusite znova čez nekaj minut."
              : response.status === 503
                ? "Pošiljanje trenutno ni na voljo. Pišite nam na e-pošto."
                : response.status === 400
                  ? "Potrdite soglasje in preverite vnesena polja."
                  : "Pošiljanje povpraševanja ni uspelo.",
        });
        return;
      }

      const result = await readContactSuccess(response);
      if (!result) {
        setErrors({
          form: "Oddaja ni potrjena. Pišite nam neposredno po e-pošti.",
        });
        return;
      }

      trackContactConversion(result);

      // Separate analytics consent, never contact details.
      if (
        result.conversionId &&
        getAnalyticsConsentSnapshot() === "accepted"
      ) {
        try {
          track("Inquiry Submitted", { service: parsed.data.service });
        } catch {
          // Analytics must never interfere with a successful inquiry.
        }
      }
      completed = true;
      setSuccess(true);
      setForm(emptyForm);
      setConsent(false);
      setConsentAt("");
      setHoneypot("");
    } catch {
      setErrors({
        form: "Oddaje ni bilo mogoče potrditi. Vneseni podatki so ohranjeni. Pred ponovno oddajo nas lahko kontaktirate po e-pošti.",
      });
    } finally {
      submitting.current = completed;
      setLoading(false);
    }
  };

  const summaryItems = Object.entries(errors).filter(([, message]) =>
    Boolean(message),
  );

  useEffect(() => {
    if (summaryItems.length === 0) return;
    summaryRef.current?.focus();
  }, [summaryItems.length]);

  if (success) {
    return <ContactSuccess />;
  }

  return (
    <form
      id="contact-form"
      method="post"
      action="/api/contact"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Kontaktni obrazec"
      aria-busy={!hydrated || loading}
      className="relative"
    >
      {offerOpen && (
        <section aria-labelledby={`${formId}-offer`} className="mb-6 rounded-xl border border-emerald-500/35 bg-emerald-500/[0.08] p-5 text-slate-200 light:text-slate-800">
          <h2 id={`${formId}-offer`} className="font-heading text-xl font-semibold text-white light:text-slate-900">
            Osnovna predstavitvena spletna stran s 5 podstranmi za 199 €
          </h2>
          <p className="mt-2 text-sm leading-6">
            199 € je končna cena. Vključuje izdelavo in optimizacijo za iskalnike (SEO).
            Registracija domene in gostovanje sta vključena za prvo leto.
          </p>
          <p className="mt-2 text-sm leading-6">
            Akcija velja do 31. 12. 2026. Trenutni rok izdelave je 3–5 dni in se lahko zaradi
            velikega zanimanja podaljša. Če želite stran do določenega datuma, ga navedite v sporočilu.
          </p>
          <button type="button" disabled={!hydrated} className="mt-3 font-semibold text-emerald-400 underline underline-offset-4 light:text-emerald-800"
            onClick={() => {
              setForm((current) => ({ ...current, service: websiteOfferService }));
              document.getElementById(`${formId}-name`)?.focus();
            }}>
            Zanima me spletna stran za 199 €
          </button>
        </section>
      )}
      <fieldset disabled={!hydrated} className="contents">
      <div
        className="pointer-events-none absolute left-[-10000px] h-px w-px overflow-hidden"
        aria-hidden="true"
      >
        <input
          id={`${formId}-website`}
          tabIndex={-1}
          autoComplete="off"
          name="website"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {summaryItems.length > 0 ? (
        <div
          id={`${formId}-summary`}
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-4 rounded-lg border border-red-400/40 bg-red-500/10 px-4 py-3 text-[14px] text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
        >
          <p className="font-semibold">
            {errors.form
              ? "Povpraševanje ni potrjeno:"
              : "Preverite vnesena polja:"}
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {summaryItems.map(([key, message]) => (
              <li key={key}>{message}</li>
            ))}
          </ul>
          {errors.form ? (
            <a
              href={`mailto:${company.contact.email}`}
              className="mt-3 inline-block font-semibold underline"
            >
              Pišite na {company.contact.email}
            </a>
          ) : null}
        </div>
      ) : null}

      {errors.form ? <ContactRecovery attempt={attempt} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-name`} className={labelClass}>
            Ime in priimek
          </label>
          <Input
            id={`${formId}-name`}
            required
            name="name"
            autoComplete="name"
            enterKeyHint="next"
            value={form.name}
            onChange={update("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy(`${formId}-name-error`, "name")}
          />
          {errors.name ? (
            <p
              id={`${formId}-name-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${formId}-company`} className={labelClass}>
            Podjetje (neobvezno)
          </label>
          <Input
            id={`${formId}-company`}
            name="organization"
            autoComplete="organization"
            enterKeyHint="next"
            value={form.company}
            onChange={update("company")}
            aria-invalid={Boolean(errors.company)}
            aria-describedby={describedBy(`${formId}-company-error`, "company")}
          />
          {errors.company ? (
            <p
              id={`${formId}-company-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.company}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${formId}-email`} className={labelClass}>
            E-pošta
          </label>
          <Input
            id={`${formId}-email`}
            type="email"
            required
            name="email"
            autoComplete="email"
            inputMode="email"
            enterKeyHint="next"
            value={form.email}
            onChange={update("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy(`${formId}-email-error`, "email")}
          />
          {errors.email ? (
            <p
              id={`${formId}-email-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${formId}-phone`} className={labelClass}>
            Telefon (neobvezno)
          </label>
          <Input
            id={`${formId}-phone`}
            type="tel"
            name="tel"
            autoComplete="tel"
            inputMode="tel"
            enterKeyHint="next"
            value={form.phone}
            onChange={update("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy(`${formId}-phone-error`, "phone")}
          />
          {errors.phone ? (
            <p
              id={`${formId}-phone-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-service`} className={labelClass}>
            Storitev
          </label>
          <Select
            id={`${formId}-service`}
            name="service"
            autoComplete="off"
            required
            value={selectedService}
            onChange={update("service")}
            aria-invalid={Boolean(errors.service)}
            aria-describedby={describedBy(`${formId}-service-error`, "service")}
          >
            <option value="" className="bg-[#050816]">
              Izberite storitev
            </option>
            {offerOpen && <option value={websiteOfferService} className="bg-[#050816]">{websiteOfferService}</option>}
            {contactServiceOptions.map((service) => (
              <option key={service} value={service} className="bg-[#050816]">
                {service}
              </option>
            ))}
          </Select>
          {errors.service ? (
            <p
              id={`${formId}-service-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.service}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`${formId}-message`} className={labelClass}>
            Sporočilo
          </label>
          <Textarea
            id={`${formId}-message`}
            required
            name="message"
            placeholder="Kaj potrebujete, kakšen je cilj projekta in želeni rok?"
            enterKeyHint="send"
            value={form.message}
            onChange={update("message")}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={describedBy(`${formId}-message-error`, "message")}
          />
          {errors.message ? (
            <p
              id={`${formId}-message-error`}
              className="mt-1 text-[13px] text-red-400"
            >
              {errors.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <label className="flex items-start gap-3 text-[14px] leading-[1.55] text-slate-300">
          <Checkbox
            required
            checked={consent}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={
              errors.consent ? `${formId}-consent-error` : undefined
            }
            onChange={(event) => {
              const checked = event.target.checked;
              setConsent(checked);
              setConsentAt(checked ? new Date().toISOString() : "");
              setErrors((current) => {
                const next = { ...current };
                delete next.consent;
                delete next.consentAt;
                delete next.form;
                return next;
              });
            }}
          />
          <span>
            Soglašam z obdelavo osebnih podatkov skladno s{" "}
            <Link
              href="/politika-zasebnosti"
              className="font-medium text-slate-200 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              Politiko zasebnosti
            </Link>
            .
          </span>
        </label>
        {errors.consent ? (
          <p
            id={`${formId}-consent-error`}
            className="mt-1 text-[13px] text-red-400"
          >
            {errors.consent}
          </p>
        ) : null}
      </div>

      <p className="mt-5 text-sm text-slate-400 light:text-slate-600">
        Raje pišete neposredno?{" "}
        <a
          href={`mailto:${company.contact.email}`}
          className="font-medium text-emerald-500 underline"
        >
          {company.contact.email}
        </a>
      </p>

      <div className="mt-6 flex justify-center pb-[env(safe-area-inset-bottom,0px)]">
        <CTAButton
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto"
        >
          {loading ? "Pošiljam ..." : "Pošlji povpraševanje"}
        </CTAButton>
      </div>
      </fieldset>
    </form>
  );
}
