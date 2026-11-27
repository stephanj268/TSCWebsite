import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'taxi/view/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'tours/view/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'booking/taxi/:booking_id',
    renderMode: RenderMode.Client
  },
  {
    path: 'booking/tour/:booking_id',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
