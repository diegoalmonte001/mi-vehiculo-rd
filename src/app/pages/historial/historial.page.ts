import { Component } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
  IonRefresherContent, IonCard, IonCardContent, IonFab, IonFabButton, IonIcon, IonList, IonItem,
  IonLabel, IonItemSliding, IonItemOptions, IonItemOption, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, create, trash, chevronDownCircle } from 'ionicons/icons';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.page.html',
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
    IonRefresherContent, IonCard, IonCardContent, IonFab, IonFabButton, IonIcon, IonList, IonItem,
    IonLabel, IonItemSliding, IonItemOptions, IonItemOption],
})
export class HistorialPage {
  items = [
    { id: 1, titulo: 'Cambio de aceite', fecha: '12 oct 2026', km: 82300, costo: 3200 },
    { id: 2, titulo: 'Cambio de batería', fecha: '03 ago 2026', km: 78900, costo: 7800 },
    { id: 3, titulo: 'Rotación de neumáticos', fecha: '20 jun 2026', km: 75100, costo: 1500 },
    { id: 4, titulo: 'Reparación de frenos', fecha: '15 mar 2026', km: 70200, costo: 6400 },
  ];
  private sig = 5;

  constructor(private toast: ToastController) { addIcons({ add, create, trash, chevronDownCircle }); }

  get total() { return this.items.reduce((s, i) => s + i.costo, 0); }

  // GESTO 1: Swipe para eliminar (ion-item-sliding)
  eliminar(id: number, sl: IonItemSliding) {
    sl.close();
    this.items = this.items.filter(i => i.id !== id);
    this.msg('Mantenimiento eliminado');
  }
  editar(sl: IonItemSliding) { sl.close(); this.msg('Editar mantenimiento'); }

  // GESTO 2: Pull-to-refresh
  refrescar(ev: any) {
    setTimeout(() => { ev.target.complete(); this.msg('Historial actualizado'); }, 1500);
  }

  agregar() {
    this.items = [{ id: this.sig++, titulo: 'Mantenimiento nuevo', fecha: 'hoy', km: 87450, costo: 1000 }, ...this.items];
  }

  async msg(message: string) {
    const t = await this.toast.create({ message, duration: 1500 });
    t.present();
  }
}
