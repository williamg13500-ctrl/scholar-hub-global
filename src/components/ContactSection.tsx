import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { contactSchema } from "@/lib/contact-validation";
import { Mail, Phone, MessageCircle, Send, Loader2 } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/data/schools";
import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const ContactSection = () => {
  const reduced = useReducedMotion();
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", message: "" });

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your message.");
      return;
    }
    const name = `${parsed.data.firstName} ${parsed.data.lastName}`;

    setSending(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const { error: insertError } = await supabase.from("contact_messages").insert({
        intent: "general",
        name,
        email: parsed.data.email,
        message: parsed.data.message,
        user_id: sessionData.session?.user.id ?? null,
      });
      if (insertError) throw insertError;
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? `We could not send your message: ${err.message}`
          : "We could not send your message. Please try again or email us directly.",
      );
    } finally {
      setSending(false);
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none";

  return (
    <section id="contact" className="relative border-t border-border py-12 sm:py-16">
      <div className="container mx-auto px-5 sm:px-6">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-8"
        >
          <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            Get In Touch
          </p>
          <h2 className="section-title">
            Talk to admissions or the studio
          </h2>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            {[
              { icon: Mail, label: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
              { icon: Phone, label: "Phone", value: CONTACT_PHONE, href: "tel:+13327773936" },
              { icon: MessageCircle, label: "WhatsApp", value: CONTACT_PHONE, href: WHATSAPP_URL },
              { icon: Send, label: "Delivery", value: "Global — Online", href: undefined },
            ].map((item: { icon: typeof Mail; label: string; value: string; href?: string }) => (
              <div key={item.label} className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon size={22} />
                </div>
                <div>
                  <div className="font-heading text-sm text-muted-foreground">{item.label}</div>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer noopener"
                      className="font-heading break-all text-base font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <div className="font-heading break-all text-base font-semibold text-foreground">{item.value}</div>
                  )}
                </div>
              </div>
            ))}
          </motion.div>

          <motion.form
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border border-border bg-card p-5 sm:p-6"
          >
            {submitted ? (
              <div role="status" aria-live="polite" className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Send size={28} />
                </div>
                <h3 className="font-display text-xl font-bold text-foreground">Message Sent!</h3>
                <p className="mt-2 text-muted-foreground">We'll get back to you soon.</p>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-first-name" className="mb-1 block font-heading text-xs text-muted-foreground">
                      First name
                    </label>
                    <input
                      id="contact-first-name"
                      maxLength={100}
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      placeholder="First Name"
                      required
                      value={form.firstName}
                      onChange={update("firstName")}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-last-name" className="mb-1 block font-heading text-xs text-muted-foreground">
                      Last name
                    </label>
                    <input
                      id="contact-last-name"
                      maxLength={100}
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      placeholder="Last Name"
                      required
                      value={form.lastName}
                      onChange={update("lastName")}
                      className={fieldClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1 block font-heading text-xs text-muted-foreground">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    maxLength={255}
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Email Address"
                    required
                    value={form.email}
                    onChange={update("email")}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-1 block font-heading text-xs text-muted-foreground">
                    Your message
                  </label>
                  <textarea
                    id="contact-message"
                    maxLength={5000}
                    name="message"
                    placeholder="Your Message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={update("message")}
                    className={`${fieldClass} resize-none`}
                  />
                </div>
                <p className="text-xs text-muted-foreground">Your enquiry is used to respond to you. <Link to="/privacy" className="text-primary underline">Privacy</Link>. To apply, <Link to="/portal/application" className="text-primary underline">open an application</Link>.</p>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  disabled={sending}
                  size="lg" className="w-full"
                >
                  {sending && <Loader2 size={16} className="animate-spin" />}
                  {sending ? "Sending…" : "Send Message"}
                </Button>
              </>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
