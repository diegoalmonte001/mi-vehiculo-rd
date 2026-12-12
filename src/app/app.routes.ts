import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', loadComponent: () => import('./pages/inicio/inicio.page').then((m) => m.InicioPage) },
  { path: 'historial', loadComponent: () => import('./pages/historial/historial.page').then((m) => m.HistorialPage) },
  { path: 'ajustes', loadComponent: () => import('./pages/ajustes/ajustes.page').then((m) => m.AjustesPage) },
  {
    path: 'compartir-vehiculo',
    loadComponent: () => import('./compartir-vehiculo/compartir-vehiculo.page').then((m) => m.CompartirVehiculoPage),
  },
];
