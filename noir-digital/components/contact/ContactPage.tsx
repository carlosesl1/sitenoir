"use client";

import { Icon } from "@iconify/react";
import whatsappIcon from "@iconify-icons/simple-icons/whatsapp";
import altArrowDownLinear from "@iconify-icons/solar/alt-arrow-down-linear";
import arrowRightUpLinear from "@iconify-icons/solar/arrow-right-up-linear";
import lockKeyholeLinear from "@iconify-icons/solar/lock-keyhole-linear";
import stopBold from "@iconify-icons/solar/stop-bold";
import Image from "next/image";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { FilamentPaths, filamentStyle } from "@/components/filament/FilamentPaths";
import {
  contactEmail,
  contactPhoneDisplay,
  contactPhoneHref,
  contactWhatsAppHref,
} from "@/data/content";
import { ContactSubmissionError, submitContact } from "@/features/contact/submit-contact";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import styles from "./ContactPage.module.css";
import spectrumStyles from "./SpectrumContactCta.module.css";

const serviceOptions = [
  "Sites e experiências digitais",
  "Vídeos e motion",
  "Presença no Google",
  "Inteligência artificial",
  "Outro",
] as const;

interface ContactFormValues {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly company: string;
  readonly phone: string;
  readonly service: string;
  readonly message: string;
  readonly website: string;
}

type SubmissionState =
  | { readonly status: "idle" }
  | { readonly status: "pending" }
  | { readonly status: "success"; readonly message: string }
  | { readonly status: "error"; readonly message: string };

const EMPTY_FORM: ContactFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  company: "",
  phone: "",
  service: "",
  message: "",
  website: "",
};

const FALLBACK_ERROR = "Não foi possível enviar agora. Tente novamente em instantes.";

function isServiceOption(value: string): value is (typeof serviceOptions)[number] {
  return serviceOptions.includes(value as (typeof serviceOptions)[number]);
}

// WhatsApp's own mark, unchanged, lit as a filament: people recognise it at a glance.
const whatsAppMark = whatsappIcon.body.match(/ d="([^"]+)"/)?.[1] ?? "";

function WhatsAppPanel({ variant }: { readonly variant: "desktop" | "mobile" }) {
  const { t, language } = useLanguage();
  const whatsAppHref =
    language === "pt"
      ? contactWhatsAppHref
      : `https://wa.me/5577998453006?text=${encodeURIComponent(t("Olá! Vim pelo site da NOIR Digital e gostaria de conversar sobre um projeto."))}`;
  const variantClass =
    variant === "mobile" ? styles["mobileWhatsAppPanel"] : styles["desktopWhatsAppPanel"];

  return (
    <section
      className={`${styles["whatsAppPanel"]} ${variantClass}`}
      data-contact-whatsapp-panel={variant}
      style={filamentStyle("green")}
    >
      <span className={styles["recommended"]}>{t("RECOMENDADO")}</span>
      <div className={styles["whatsAppMark"]} aria-hidden="true" data-contact-whatsapp-icon>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <FilamentPaths grid={24} paths={[whatsAppMark]} variant="solid" />
        </svg>
      </div>
      <div className={styles["whatsAppHeading"]}>
        <h3>{t("WHATSAPP")}</h3>
        <p className={styles["whatsAppSubtitle"]}>{t("RESPOSTA RÁPIDA")}</p>
      </div>
      <p>{t("Prefere falar diretamente? Abra uma conversa com a mensagem inicial já pronta.")}</p>
      <a
        className={`${spectrumStyles["root"]} ${styles["whatsAppAction"]}`}
        data-emphasis="true"
        href={whatsAppHref}
        target="_blank"
        rel="noreferrer"
        data-spectrum-contact-cta="true"
      >
        <span
          className={`${spectrumStyles["surface"]} ${styles["actionSurface"]} ${styles["whatsAppActionSurface"]}`}
          data-spectrum-contact-surface
        >
          <span>{t("Conversar no WhatsApp")}</span>
          <Icon
            className={styles["ctaIcon"]}
            icon={arrowRightUpLinear}
            aria-hidden="true"
            data-contact-cta-icon
          />
        </span>
      </a>
    </section>
  );
}

export function ContactPage() {
  const { t, language } = useLanguage();
  const [values, setValues] = useState<ContactFormValues>(EMPTY_FORM);
  const [submission, setSubmission] = useState<SubmissionState>({ status: "idle" });
  const submittingRef = useRef(false);

  useEffect(() => {
    const requestedService = new URLSearchParams(window.location.search).get("service");
    if (!requestedService || !isServiceOption(requestedService)) return;

    setValues((current) => (current.service ? current : { ...current, service: requestedService }));
  }, []);

  const updateField = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.currentTarget;
    setValues((current) => ({ ...current, [name]: value }));
    if (submission.status !== "idle") setSubmission({ status: "idle" });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmission({ status: "pending" });

    try {
      const result = await submitContact({
        ...values,
        pageUrl: window.location.href,
        source: "Formulário de contato",
      });
      setValues(EMPTY_FORM);
      setSubmission({ status: "success", message: result.message });
    } catch (error) {
      setSubmission({
        status: "error",
        message: error instanceof ContactSubmissionError ? error.message : FALLBACK_ERROR,
      });
    } finally {
      submittingRef.current = false;
    }
  };

  const pending = submission.status === "pending";

  return (
    <article className={styles["page"]}>
      <div className={styles["atmosphere"]} aria-hidden="true" />

      <div className={styles["layout"]}>
        <section className={styles["intro"]} aria-labelledby="contact-page-heading">
          <span className={styles["sectionLabel"]}>{t("CONTATO / 00")}</span>
          <h1 id="contact-page-heading">
            {t("VAMOS CRIAR ALGO EXCEPCIONAL JUNTOS")}
            <span aria-hidden="true">.</span>
          </h1>
          <p>
            {t(
              "Conte-nos sobre o seu projeto. Vamos encontrar a estrutura certa para transformar a ideia em um próximo passo claro.",
            )}
          </p>

          <WhatsAppPanel variant="mobile" />

          <a
            className={styles["brandLockup"]}
            href="/"
            aria-label={t("NOIR DIGITAL — Início")}
            data-contact-brand-lockup
          >
            <span className={styles["brandNameRow"]} data-contact-brand-name-row>
              <Image
                className={styles["brandSymbol"]}
                src="/brand/noir-symbol.svg"
                width={164}
                height={186}
                alt=""
                aria-hidden="true"
              />
              <Image
                className={styles["brandWordmark"]}
                src="/brand/noir-wordmark.svg"
                width={389}
                height={116}
                alt=""
                aria-hidden="true"
              />
            </span>
            <small className={styles["brandTagline"]} data-contact-brand-tagline>
              {t("AGÊNCIA DE ESTRUTURA DIGITAL")}
            </small>
          </a>
        </section>

        <section
          className={styles["formPanel"]}
          aria-labelledby="project-data-heading"
          data-contact-form-panel
        >
          <div className={styles["panelHeading"]}>
            <span>01</span>
            <h2 id="project-data-heading">{t("DADOS DO PROJETO")}</h2>
          </div>

          <form
            className={styles["form"]}
            aria-label={t("Dados do projeto")}
            onSubmit={handleSubmit}
          >
            <div className={styles["fieldGrid"]}>
              <label className={styles["field"]}>
                <span>{t("Nome")}</span>
                <input
                  name="firstName"
                  value={values.firstName}
                  onChange={updateField}
                  autoComplete="given-name"
                  maxLength={80}
                  required
                />
              </label>

              <label className={styles["field"]}>
                <span>{t("Sobrenome")}</span>
                <input
                  name="lastName"
                  value={values.lastName}
                  onChange={updateField}
                  autoComplete="family-name"
                  maxLength={80}
                />
              </label>

              <label className={`${styles["field"]} ${styles["wideField"]}`}>
                <span>{t("E-mail")}</span>
                <input
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={updateField}
                  autoComplete="email"
                  maxLength={190}
                  required
                />
              </label>

              <label className={styles["field"]}>
                <span>{t("Empresa")}</span>
                <input
                  name="company"
                  value={values.company}
                  onChange={updateField}
                  autoComplete="organization"
                  maxLength={120}
                />
              </label>

              <label className={styles["field"]}>
                <span>{t("Telefone")}</span>
                <input
                  name="phone"
                  type="tel"
                  value={values.phone}
                  onChange={updateField}
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={24}
                />
              </label>

              <label className={`${styles["field"]} ${styles["wideField"]}`}>
                <span>{t("Serviço de interesse")}</span>
                <span className={styles["selectControl"]}>
                  <select name="service" value={values.service} onChange={updateField} required>
                    <option value="" disabled>
                      {t("Selecione o serviço desejado")}
                    </option>
                    {serviceOptions.map((service) => (
                      <option key={service} value={service}>
                        {t(service)}
                      </option>
                    ))}
                  </select>
                  <Icon
                    className={styles["selectIcon"]}
                    icon={altArrowDownLinear}
                    aria-hidden="true"
                    data-contact-select-icon
                  />
                </span>
              </label>
            </div>

            <div className={styles["projectSection"]}>
              <div className={styles["panelHeading"]}>
                <span>02</span>
                <h2>{t("SOBRE O PROJETO")}</h2>
              </div>

              <label className={styles["field"]}>
                <span>{t("Mensagem")}</span>
                <textarea
                  name="message"
                  value={values.message}
                  onChange={updateField}
                  rows={7}
                  maxLength={4000}
                  placeholder={t("Fale sobre o projeto, os objetivos e como podemos ajudar.")}
                  required
                />
              </label>

              <div className={styles["honeypot"]} aria-hidden="true">
                <label>
                  {t("Website")}
                  <input
                    name="website"
                    value={values.website}
                    onChange={updateField}
                    autoComplete="off"
                    tabIndex={-1}
                  />
                </label>
              </div>

              <button
                className={`${spectrumStyles["root"]} ${styles["submit"]}`}
                type="submit"
                disabled={pending}
                data-spectrum-contact-cta="true"
              >
                <span
                  className={`${spectrumStyles["surface"]} ${styles["actionSurface"]}`}
                  data-spectrum-contact-surface
                >
                  <span>{t(pending ? "Enviando mensagem" : "Enviar mensagem")}</span>
                  <Icon
                    className={styles["ctaIcon"]}
                    icon={arrowRightUpLinear}
                    aria-hidden="true"
                    data-contact-cta-icon
                  />
                </span>
              </button>

              {submission.status === "success" ? (
                <p className={`${styles["feedback"]} ${styles["success"]}`} role="status">
                  {language === "en" ? t("Mensagem enviada com sucesso.") : submission.message}
                </p>
              ) : null}
              {submission.status === "error" ? (
                <p className={`${styles["feedback"]} ${styles["error"]}`} role="alert">
                  {t(submission.message)}
                </p>
              ) : null}

              <div className={styles["privacyNote"]}>
                <Icon
                  className={styles["privacyIcon"]}
                  icon={lockKeyholeLinear}
                  aria-hidden="true"
                  data-contact-privacy-icon
                />
                <p>
                  <span>{t("Seus dados estão protegidos.")}</span>
                  <span>
                    {t("Não compartilhamos suas informações. Consulte a")}{" "}
                    <a href="/privacidade">{t("Política de privacidade")}</a>.
                  </span>
                </p>
              </div>
            </div>
          </form>
        </section>

        <aside className={styles["channels"]} aria-labelledby="contact-channels-heading">
          <div className={styles["panelHeading"]}>
            <span>03</span>
            <h2 id="contact-channels-heading">{t("OUTRA FORMA DE CONTATO")}</h2>
          </div>

          <WhatsAppPanel variant="desktop" />

          <section className={styles["information"]} aria-labelledby="contact-info-heading">
            <div className={styles["panelHeading"]}>
              <span>04</span>
              <h2 id="contact-info-heading">{t("INFORMAÇÕES")}</h2>
            </div>
            <dl>
              <div>
                <dt>{t("E-mail")}</dt>
                <dd>
                  <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                </dd>
              </div>
              <div>
                <dt>{t("Telefone")}</dt>
                <dd>
                  <a href={contactPhoneHref}>{contactPhoneDisplay}</a>
                </dd>
              </div>
              <div>
                <dt>{t("Horário de atendimento")}</dt>
                <dd>{t("Seg - Sex, 09h às 18h")}</dd>
              </div>
            </dl>

            <div className={styles["internationalTag"]}>
              <Icon
                className={styles["internationalIndicator"]}
                icon={stopBold}
                aria-hidden="true"
              />
              <p>
                <span>{t("Atendemos projetos em todo o Brasil")}</span>
                <span>{t("e também internacionalmente.")}</span>
              </p>
              <Image
                className={styles["globalIcon"]}
                src="/assets/v1/textures/contact-globe.webp"
                alt=""
                width={181}
                height={141}
                sizes="(max-width: 767px) 108px, 132px"
                aria-hidden="true"
                data-contact-global-image
              />
            </div>
          </section>
        </aside>
      </div>
    </article>
  );
}
