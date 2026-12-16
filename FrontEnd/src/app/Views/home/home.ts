import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SliderComponent } from '../../shared/slider/slider';
import { NavigationComponent } from '../../shared/navigation/navigation';

interface Destination {
  image: string;
  label: string;
  alt: string;
}

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,
    SliderComponent,
    NavigationComponent
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private destroyRef = inject(DestroyRef);

  private timer: ReturnType<typeof setInterval> | null = null;
  private autoplayAllowed = false;
  private touchStartX = 0;

  readonly destinations: Destination[] = [
    {
      image: 'https://www.bookantigua.travel/wp-content/uploads/2024/09/beaches-in-antigua-2048x2048.jpg',
      label: 'Antigua Shores',
      alt: 'Antigua beach'
    },
    {
      image: 'https://fittwotravel.com/wp-content/uploads/2024/01/Dickenson-Bay-Beach-Antigua-best-beaches-768x432.jpg',
      label: 'Dickenson Bay',
      alt: 'Dickenson Bay'
    },
    {
      image: 'https://rumporter.com/wp-content/uploads/2024/10/antigua-distillerie.jpg',
      label: 'Local Distillery',
      alt: 'Antigua distillery'
    },
    {
      image: 'https://www.royalcaribbean.com/media-assets/pmc/content/dam/shore-x/st-johns-anu/anf1-stingray-and-kayak-adventure/stock-photo-stingrays-at-stingray-city-in-grand-cayman-islands-284293250.jpg?w=800',
      label: 'Stingray City',
      alt: 'Stingray City'
    },
    {
      image: 'https://mediaim.expedia.com/localexpert/307516/388d0227-b286-4590-9ec8-97aced0908ee.jpg',
      label: 'Zipline Adventure',
      alt: 'Zipline adventure'
    }
  ];

  /** Index of the slide currently showing in the "Why Choose Us" slideshow. */
  readonly current = signal(0);

  ngOnInit(): void {
    // Only run the timer in the browser (never during the build / server render),
    // and respect visitors who have asked their device to reduce motion.
    if (!isPlatformBrowser(this.platformId)) return;
    this.autoplayAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.startAuto();
    this.destroyRef.onDestroy(() => this.stopAuto());
  }

  startAuto(): void {
    if (!this.autoplayAllowed) return;
    this.stopAuto();
    this.timer = setInterval(() => this.advance(1), 5000);
  }

  stopAuto(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Arrow buttons: move, then restart the timer so it doesn't jump right after a click. */
  step(direction: 1 | -1): void {
    this.advance(direction);
    this.startAuto();
  }

  /** Dot buttons. */
  goTo(index: number): void {
    this.current.set(index);
    this.startAuto();
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0].clientX;
  }

  onTouchEnd(event: TouchEvent): void {
    const dx = event.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(dx) > 40) {
      this.step(dx < 0 ? 1 : -1);
    }
  }

  private advance(direction: 1 | -1): void {
    const total = this.destinations.length;
    this.current.update(i => (i + direction + total) % total);
  }
}
