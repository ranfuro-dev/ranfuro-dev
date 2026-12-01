import { ArrowRight, Quote } from "lucide-react";

export const Testimonials = () => {
  return (
    <section id="testimonials" className="relative overflow-hidden py-24 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]"
      />

      <div className="container relative z-10 mx-auto px-6">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-sm font-medium uppercase tracking-[0.2em] text-secondary-foreground">
            Testimonials
          </span>
          <h2 className="mt-4 text-4xl font-bold text-secondary-foreground md:text-5xl">
            The next kind words could be <span className="font-serif font-normal italic text-white">yours.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-muted-foreground">
            This space is waiting for its first testimonial. If we work together and you’re happy with the experience,
            I’d love to feature your feedback here with your permission.
          </p>
        </div>

        <div className="glass glow-border relative mx-auto mt-12 max-w-3xl rounded-3xl border border-primary/30 p-8 text-center md:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Quote aria-hidden="true" className="h-6 w-6" />
          </div>
          <h3 className="mt-6 text-xl font-semibold text-foreground md:text-2xl">
            Let’s make something worth talking about.
          </h3>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Have a project in mind? I’m open to collaborations and opportunities. After we work together, you can share
            what it was like—and your words could be the first featured here.
          </p>
          <a
            href="#contact"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground shadow-lg shadow-primary/25 transition duration-300 hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Let’s work together
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
      </div>
    </section>
  );
};
