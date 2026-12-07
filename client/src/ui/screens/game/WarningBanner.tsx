import './WarningBanner.css';

const REPEATS = [0, 1, 2, 3, 4, 5, 6, 7];

interface WarningBannerProps {
  title: string;
  subtitle: string;
}

export function WarningBanner({ title, subtitle }: WarningBannerProps) {
  return (
    <div class="warning-banner">
      <div class="warning-banner-stripes" />
      <div class="warning-banner-track">
        <div class="warning-banner-run cb-display">
          {REPEATS.map((index) => (
            <span key={index}>{title}</span>
          ))}
        </div>
      </div>
      {subtitle ? <p class="warning-banner-subtitle">{subtitle}</p> : null}
      <div class="warning-banner-stripes warning-banner-stripes-reverse" />
    </div>
  );
}
