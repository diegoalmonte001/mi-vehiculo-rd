import { Component, ElementRef, OnDestroy, AfterViewInit, ViewChild } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
  IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonFab, IonFabButton, IonIcon, IonList, IonItem, IonLabel, IonBadge,
  GestureController, ActionSheetController, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, create, trash, chevronDownCircle, share } from 'ionicons/icons';

const CAR_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect width="400" height="200" fill="#f1f3f5"/>' +
  '<rect x="130" y="50" width="140" height="50" rx="14" fill="#6b7280"/><rect x="80" y="90" width="240" height="50" rx="14" fill="#6b7280"/>' +
  '<circle cx="140" cy="145" r="22" fill="#fff" stroke="#6b7280" stroke-width="8"/><circle cx="260" cy="145" r="22" fill="#fff" stroke="#6b7280" stroke-width="8"/></svg>');

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styles: [`
    .zoom { overflow:hidden; touch-action:none; }
    .zoom img { width:100%; display:block; transform-origin:center; }
  `],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
    IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonFab, IonFabButton, IonIcon, IonList, IonItem, IonLabel, IonBadge],
})
export class InicioPage implements AfterViewInit, OnDestroy {
  @ViewChild('zonaZoom', { static: true }) zonaZoom!: ElementRef<HTMLElement>;
  @ViewChild('imgZoom', { static: true }) imgZoom!: ElementRef<HTMLElement>;
  @ViewChild('cabecera', { static: true, read: ElementRef }) cabecera!: ElementRef<HTMLElement>;

  foto = CAR_SVG;
  escala = 1;
  private timer: any;
  private gesto: any;
  indicadores = [
    { nombre: 'Aceite', valor: '35% · Pronto' }, { nombre: 'Neumáticos', valor: 'OK' },
    { nombre: 'Batería', valor: 'OK' }, { nombre: 'Marbete', valor: 'Vence mar 2027' },
  ];

  constructor(private gestureCtrl: GestureController, private sheet: ActionSheetController, private toast: ToastController) {
    addIcons({ add, create, trash, chevronDownCircle, share });
  }

  ngAfterViewInit() {
    // GESTO 3: Pinch / zoom (dos dedos). Chrome: modo dispositivo + Shift y arrastrar. PC: Ctrl + rueda.
    const box = this.zonaZoom.nativeElement;
    let d0 = 0, base = 1;
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    box.addEventListener('touchstart', (e: TouchEvent) => { if (e.touches.length === 2) { d0 = dist(e.touches); base = this.escala; } }, { passive: true });
    box.addEventListener('touchmove', (e: TouchEvent) => {
      if (e.touches.length === 2 && d0) { e.preventDefault(); this.zoom(base * dist(e.touches) / d0); }
    }, { passive: false });
    box.addEventListener('touchend', () => { d0 = 0; });
    box.addEventListener('dblclick', () => this.zoom(1));
    box.addEventListener('wheel', (e: WheelEvent) => {
      if (e.ctrlKey) { e.preventDefault(); this.zoom(this.escala * (e.deltaY < 0 ? 1.1 : 0.9)); }
    }, { passive: false });

    // GESTO 4: Long-press (800 ms) sobre el encabezado de la tarjeta -> menú contextual
    this.gesto = this.gestureCtrl.create({
      el: this.cabecera.nativeElement, threshold: 0, gestureName: 'long-press',
      onStart: () => { this.timer = setTimeout(() => this.menuContextual(), 800); },
      onMove: (ev: any) => { if (Math.abs(ev.deltaX) > 10 || Math.abs(ev.deltaY) > 10) clearTimeout(this.timer); },
      onEnd: () => clearTimeout(this.timer),
    }, true);
    this.gesto.enable();
  }

  ngOnDestroy() { clearTimeout(this.timer); this.gesto?.destroy(); }

  zoom(s: number) {
    this.escala = Math.min(5, Math.max(1, s));
    this.imgZoom.nativeElement.style.transform = `scale(${this.escala})`;
  }

  // GESTO 2: Pull-to-refresh
  refrescar(ev: any) {
    setTimeout(() => { ev.target.complete(); this.msg('Datos actualizados'); }, 1500);
  }

  async menuContextual() {
    const s = await this.sheet.create({
      header: 'Toyota Corolla 2018',
      buttons: [
        { text: 'Editar', icon: 'create', handler: () => this.msg('Editar vehículo') },
        { text: 'Compartir', icon: 'share', handler: () => this.msg('Compartir vehículo') },
        { text: 'Eliminar', icon: 'trash', role: 'destructive', handler: () => this.msg('Vehículo eliminado') },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    s.present();
  }

  async msg(message: string) {
    const t = await this.toast.create({ message, duration: 1500 });
    t.present();
  }
}
