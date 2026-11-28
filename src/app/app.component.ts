import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonRouterOutlet, IonMenu, IonMenuToggle, IonHeader, IonToolbar, IonTitle,
  IonContent, IonList, IonItem, IonIcon, IonLabel, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { home, time, settings, logOut, car } from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styles: [`
    .cabecera { display:flex; align-items:center; gap:12px; padding:20px 16px; background:#111827; color:#fff; }
    .logo { width:48px; height:48px; border-radius:50%; background:#f1f3f5; display:flex; align-items:center; justify-content:center; color:#111827; font-size:26px; }
    .cabecera h2 { margin:0; font-size:18px; } .cabecera p { margin:2px 0 0; font-size:12px; opacity:.7; }
    .activo { --background:#e8eefc; font-weight:600; }
  `],
  imports: [RouterLink, RouterLinkActive, IonApp, IonRouterOutlet, IonMenu, IonMenuToggle, IonHeader,
    IonToolbar, IonTitle, IonContent, IonList, IonItem, IonIcon, IonLabel],
})
export class AppComponent {
  paginas = [
    { titulo: 'Inicio', url: '/inicio', icono: 'home' },
    { titulo: 'Historial', url: '/historial', icono: 'time' },
    { titulo: 'Ajustes', url: '/ajustes', icono: 'settings' },
  ];
  constructor(private toast: ToastController) {
    addIcons({ home, time, settings, logOut, car });
  }
  async cerrarSesion() {
    const t = await this.toast.create({ message: 'Sesión cerrada', duration: 1500 });
    t.present();
  }
}
