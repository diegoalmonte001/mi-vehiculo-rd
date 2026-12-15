import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
  IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonFab, IonFabButton, IonIcon, IonButton,
  AlertController, ActionSheetController, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, addCircle, bluetooth, trash, chevronDownCircle, carSportOutline, bulbOutline } from 'ionicons/icons';
import { Vehiculo, VehiculoService } from '../../services/vehiculo.service';

const CAR_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200"><rect width="400" height="200" fill="#f1f3f5"/>' +
  '<rect x="130" y="50" width="140" height="50" rx="14" fill="#6b7280"/><rect x="80" y="90" width="240" height="50" rx="14" fill="#6b7280"/>' +
  '<circle cx="140" cy="145" r="22" fill="#fff" stroke="#6b7280" stroke-width="8"/><circle cx="260" cy="145" r="22" fill="#fff" stroke="#6b7280" stroke-width="8"/></svg>');

const CONSEJOS = [
  'Cambia el aceite según el kilometraje que indica el fabricante.',
  'Revisa la presión de las gomas una vez al mes.',
  'Rota las gomas cada 10,000 km para que se desgasten parejo.',
  'Revisa el nivel del refrigerante con el motor frío.',
  'Cambia el filtro de aire si manejas en zonas con mucho polvo.',
  'Revisa las pastillas de freno si escuchas chirridos.',
  'Mantén tus documentos y el seguro al día.',
];

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styles: [`
    .vehiculo { user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .vehiculo img { width:100%; height:190px; object-fit:cover; display:block; }
    .hero { background:linear-gradient(135deg,#111827,#374151); color:#fff; padding:20px 16px 28px; }
    .hero h2 { margin:0; font-size:24px; }
    .hero p { margin:4px 0 14px; opacity:.8; }
    .stats { display:flex; gap:12px; }
    .stat { flex:1; background:rgba(255,255,255,.12); border-radius:12px; padding:10px; text-align:center; }
    .stat strong { display:block; font-size:22px; }
    .stat span { font-size:12px; opacity:.8; }
    .acciones { display:flex; gap:12px; padding:14px 16px 0; }
    .accion { flex:1; background:#f1f3f5; border-radius:14px; padding:14px 8px; text-align:center; color:#111827; }
    .accion ion-icon { font-size:28px; display:block; margin:0 auto 4px; }
    .accion span { font-size:13px; font-weight:600; }
    .vacio { text-align:center; padding:36px 24px; color:#6b7280; }
    .vacio ion-icon { font-size:72px; }
    .consejo { display:flex; gap:10px; align-items:flex-start; margin:8px 16px 90px; padding:14px;
      background:#fff8e1; border-radius:12px; color:#5f4b00; font-size:14px; }
    .consejo ion-icon { font-size:26px; flex-shrink:0; }
  `],
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonMenuButton, IonContent, IonRefresher,
    IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonFab, IonFabButton, IonIcon, IonButton],
})
export class InicioPage {
  foto = CAR_SVG;
  consejo = CONSEJOS[new Date().getDate() % CONSEJOS.length];
  private timer: any;

  constructor(
    public svc: VehiculoService,
    private router: Router,
    private sheet: ActionSheetController,
    private alerta: AlertController,
    private toast: ToastController,
  ) {
    addIcons({ add, addCircle, bluetooth, trash, chevronDownCircle, carSportOutline, bulbOutline });
  }

  ionViewWillEnter() { this.svc.cargar(); }

  kmTotal() {
    return this.svc.vehiculos().reduce((s, v) => s + (Number(v.km) || 0), 0).toLocaleString('es-DO');
  }

  irCompartir() { this.router.navigate(['/compartir-vehiculo']); }

  async refrescar(ev: any) {
    await this.svc.cargar();
    ev.target.complete();
    this.msg('Datos actualizados');
  }

  iniciarPresion(v: Vehiculo) {
    this.cancelarPresion();
    this.timer = setTimeout(() => this.opciones(v), 800);
  }
  cancelarPresion() { clearTimeout(this.timer); }

  // Foto liviana (600px, calidad 50) para que también viaje bien por Bluetooth.
  // Usa el selector nativo de Android (cámara o galería), sin plugin.
  private tomarFoto(): Promise<string | undefined> {
    return new Promise(resolve => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.oncancel = () => resolve(undefined);
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return resolve(undefined);
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          const w = Math.min(600, img.width);
          const h = Math.round(img.height * w / img.width);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d')!.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(c.toDataURL('image/jpeg', 0.5));
        };
        img.onerror = () => resolve(undefined);
        img.src = url;
      };
      input.click();
    });
  }

  async registrar() {
    const foto = await this.tomarFoto();
    const a = await this.alerta.create({
      header: foto ? 'Registrar vehículo (con foto)' : 'Registrar vehículo',
      inputs: [
        { name: 'marca', type: 'text', placeholder: 'Marca (ej. Toyota)' },
        { name: 'modelo', type: 'text', placeholder: 'Modelo (ej. Corolla)' },
        { name: 'anio', type: 'number', placeholder: 'Año (ej. 2018)' },
        { name: 'placa', type: 'text', placeholder: 'Placa (ej. A123456)' },
        { name: 'km', type: 'number', placeholder: 'Kilometraje' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (d: any) => {
            const marca = (d.marca || '').trim();
            const modelo = (d.modelo || '').trim();
            const placa = (d.placa || '').trim().toUpperCase();
            const anio = Number(d.anio);
            if (!marca || !modelo || !placa || !anio) {
              this.msg('Completa marca, modelo, año y placa');
              return false;
            }
            this.guardar({ marca, modelo, anio, placa, km: Number(d.km) || 0, foto });
            return true;
          },
        },
      ],
    });
    await a.present();
  }

  private async guardar(v: Omit<Vehiculo, 'id'>) {
    const ok = await this.svc.agregar(v);
    this.msg(ok ? 'Vehículo guardado' : 'Ya existe un vehículo con esa placa');
  }

  async opciones(v: Vehiculo) {
    const s = await this.sheet.create({
      header: `${v.marca} ${v.modelo} ${v.anio}`,
      buttons: [
        {
          text: 'Compartir por Bluetooth', icon: 'bluetooth',
          handler: () => { this.router.navigate(['/compartir-vehiculo'], { state: { vehiculo: v } }); },
        },
        {
          text: 'Eliminar', icon: 'trash', role: 'destructive',
          handler: async () => { await this.svc.eliminar(v.id); this.msg('Vehículo eliminado'); },
        },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    s.present();
  }

  async confirmarEliminar(v: Vehiculo) {
    const a = await this.alerta.create({
      header: 'Advertencia',
      message: '¿Desea eliminar este vehículo de la lista?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar', role: 'destructive',
          handler: async () => { await this.svc.eliminar(v.id); this.msg('Vehículo eliminado'); },
        },
      ],
    });
    await a.present();
  }

  async msg(message: string) {
    const t = await this.toast.create({ message, duration: 1500 });
    t.present();
  }
}