import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Code2, FlaskConical } from "lucide-react";
import Reveal from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { FOUNDER } from "@/data/schools";

export const WhatWeOffer = () => (
  <section id="offer" className="border-b border-border py-12 sm:py-16" aria-labelledby="offer-heading">
    <div className="container px-5 sm:px-6">
      <p className="eyebrow">Education meets engineering</p>
      <h2 id="offer-heading" className="section-title">Learn with purpose. Build with rigor.</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          { icon: BookOpen, title: "Academic pathways", text: "Explore programs in computing, engineering, science and business. Published courses include lessons, practice and assessments.", to: "/programs" },
          { icon: Code2, title: "Software studio", text: "Discuss custom applications, automation and internal tools with our studio, starting with your requirements and constraints.", to: "/studio" },
          { icon: FlaskConical, title: "Applied exploration", text: "Discover interdisciplinary pathways and project areas that connect technical learning to practical questions.", to: "/labs" },
        ].map(({ icon: Icon, title, text, to }) => (
          <Reveal key={title}>
            <Link to={to} className="group block h-full rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50">
              <Icon className="mb-5 text-primary" size={24} aria-hidden />
              <h3 className="font-heading text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              <ArrowRight className="mt-5 text-primary" size={18} aria-hidden />
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

export const MissionAndFAQ = () => (
  <>
    <section id="mission" className="border-y border-border py-12 sm:py-16" aria-labelledby="mission-heading">
      <div className="container grid gap-8 px-5 md:grid-cols-2 sm:px-6">
        <div>
          <p className="eyebrow">Our mission</p>
          <h2 id="mission-heading" className="section-title">Learn Today. Lead Tomorrow.</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Scholars University — published online through AI Scholar Hub (aischolarhub.online) — connects technology education with software engineering. We don't only teach technology. We build with it.</p>
          <p className="mt-4 text-sm text-muted-foreground">Founded by <span className="text-foreground">{FOUNDER}</span>.</p>
          <Button asChild variant="link" className="mt-3 px-0"><Link to="/about">About Scholars University <ArrowRight /></Link></Button>
        </div>
        <div className="space-y-5 md:border-l md:border-border md:pl-8">
          <h3 className="font-heading text-lg font-semibold">Clear expectations. Honest credentials.</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">We award certificates of completion that represent completed learning and assessments, not accredited degrees or professional licenses.</p>
          <p className="text-sm leading-relaxed text-muted-foreground">The catalog distinguishes academic plans from published teaching content. Reference scholars are identified by their relationship status, not presented as employees or partners.</p>
          <Button asChild variant="link" className="px-0"><Link to="/faculty">Meet the reference scholars <ArrowRight /></Link></Button>
        </div>
      </div>
    </section>
    <section id="faq" className="py-12 sm:py-16" aria-labelledby="faq-heading">
      <div className="container grid gap-6 px-5 md:grid-cols-[1fr_2fr] sm:px-6">
        <div><p className="eyebrow">Before you apply</p><h2 id="faq-heading" className="section-title">Common questions</h2></div>
        <Accordion type="single" collapsible>
          {[
            ["How do I apply?", "Create an account, choose a program and submit an application in your portal. Admissions staff review it; acceptance records your program and enrols you in the available linked courses."],
            ["Is every catalog course ready to study?", "No. The expanded catalog includes planned academic records as well as published learning content. Check each course's availability before applying; catalog inclusion alone does not mean lessons are available."],
            ["What does a certificate represent?", "A certificate of completion records the learning and assessments completed on this platform. Scholars University is not a government-accredited or degree-awarding university."],
            ["Can my business work with the studio?", "Yes. Send your project goals, requirements and constraints through the contact form. The studio can discuss scope and next steps without assuming a delivery date or price."],
          ].map(([question, answer], i) => (
            <AccordionItem key={question} value={`faq-${i}`}><AccordionTrigger className="text-left">{question}</AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground">{answer}</AccordionContent></AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  </>
);