import { motion } from "framer-motion";
import { Mail, Phone, MessageCircle, Send, Loader2 } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONE, WHATSAPP_URL } from "@/data/schools";
import { FormEvent, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const ContactSection = () => {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", message: "" });

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    if (!name || !form.email.trim() || !form.message.trim()) {
      setError("Please complete every field before sending.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSending(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const { error: insertError } = await supabase.from("contact_messages").insert({
        intent: "general",
        name,
        email: form.email.trim(),
        message: form.message.trim(),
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
    <section id="contact" className="relative py-20 sm:py-24">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="mb-3 font-heading text-sm font-semibold uppercase tracking-[0.3em] text-primary">
            Get In Touch
          </p>
          <h2 className="font-display text-3xl font-bold text-foreground md:text-5xl">
            Contact Us Today
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            {[
              { icon: Mail, label: "Email", value: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
              { icon: Phone, label: "Phone", value: CONTACT_PHONE, href: "tel:+13327773936" },
              { icon: MessageCircle, label: "WhatsApp", value: CONTACT_PHONE, href: WHATSAPP_URL },
              { icon: Send, label: "Delivery", value: "Global — Online", href: undefined },
            ] as { icon: typeof Mail; label: string; value: string; href?: string }[].map((item) => (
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
                      className="font-heading text-lg font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <div className="font-heading text-lg font-semibold text-foreground">{item.value}</div>
                  )}
                </div>
              </div>
            ))}
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="gradient-card rounded-2xl border border-border/50 p-8 space-y-5"
          >
            {submitted ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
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
                    name="message"
                    placeholder="Your Message"
                    rows={4}
                    required
                    value={form.message}
                    onChange={update("message")}
                    className={`${fieldClass} resize-none`}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-heading text-base font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-60"
                >
                  {sending && <Loader2 size={16} className="animate-spin" />}
                  {sending ? "Sending…" : "Send Message"}
                </button>
              </>
            )}
          </motion.form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
