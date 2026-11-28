import { Component } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonList, IonListHeader, IonItem, IonLabel, IonToggle, IonButton,
  IonItemSliding, IonItemOptions, IonItemOption, IonIcon, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trash } from 'ionicons/icons';

@Component({
  selector: 'app-ajustes',
  templateUrl: './ajustes.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardSubtitle, IonList, IonListHeader, IonItem, IonLabel, IonToggle, IonButton,
    IonItemSliding, IonItemOptions, IonItemOption, IonIcon],
})
export class AjustesPage {
  recordatorios = [
    { id: 1, texto: 'Avisar con 7 días de anticipación' },
    { id: 2, texto: 'Avisar cada 500 km' },
    { id: 3, texto: 'Avisar vencimiento de marbete' },
  ];
  constructor(private toast: ToastController) { addIcons({ trash }); }

  quitar(id: number, sl: IonItemSliding) {
    sl.close();
    this.recordatorios = this.recordatorios.filter(r => r.id !== id);
  }
  async cerrar() {
    const t = await this.toast.create({ message: 'Sesión cerrada', duration: 1500 });
    t.present();
  }
}
