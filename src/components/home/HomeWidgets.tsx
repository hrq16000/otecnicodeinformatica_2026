import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { MessageSquareText } from "lucide-react";
import { SocialProof } from "@/components/social-proof";

/** Optional reviews can never replace the rest of the Home with an error screen. */
class ReviewBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HomeReviewWidget() {
  const host = useRef<HTMLElement>(null);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setRequested(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setRequested(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={host}
      className="home-review-widget"
      aria-labelledby="home-review-title"
    >
      <div className="home-review-widget__intro">
        <MessageSquareText size={24} aria-hidden="true" />
        <div>
          <h2 id="home-review-title">Avaliações de clientes</h2>
          <p>Consulte os depoimentos publicados ou registre sua experiência.</p>
        </div>
      </div>
      <nav aria-label="Avaliações de atendimento">
        <a href="/depoimentos">Ver depoimentos</a>
        <a href="/como-avaliar">Avaliar atendimento</a>
      </nav>
      <ReviewBoundary>
        <SocialProof requested={requested} />
      </ReviewBoundary>
    </section>
  );
}

export { HomeBackToTop } from "./HomeBackToTop";
