import mascotLogo from "@/assets/mascot-logo.png";

const Footer = () => {
  return (
    <footer className="border-t border-border/50 bg-card py-12">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-8 w-8 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">
              AI SCHOLAR
            </span>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            A software studio and technology school. We build custom apps, AI systems and
            internal tools for businesses — and train the people who use them.
          </p>
          <div className="flex gap-6 font-heading text-sm text-muted-foreground">
            <a href="#home" className="hover:text-primary transition-colors">Home</a>
            <a href="#solutions" className="hover:text-primary transition-colors">Solutions</a>
            <a href="#programs" className="hover:text-primary transition-colors">Programs</a>
            <a href="#why" className="hover:text-primary transition-colors">Why Us</a>
            <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
          </div>
          <div className="circuit-line w-full max-w-xs" />
          <p className="text-xs text-muted-foreground">
            © 2026 AI Scholar. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
