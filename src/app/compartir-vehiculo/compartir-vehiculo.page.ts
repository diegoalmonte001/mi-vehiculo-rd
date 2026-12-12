import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton,
  IonList, IonListHeader, IonItem, IonLabel
} from '@ionic/angular';
import { BluetoothCommunication } from '@yesprasoon/capacitor-bluetooth-communication';

interface Dispositivo { name: string | null; address: string; }
interface VehiculoCompartido { marca: string; modelo: string; anio: number; placa: string; }

@Component({
  selector: 'app-compartir-vehiculo',
  templateUrl: './compartir-vehiculo.page.html',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton,
            IonList, IonListHeader, IonItem, IonLabel]
})
export class CompartirVehiculoPage implements OnDestroy {
  estado = 'Bluetooth sin iniciar';
  dispositivos: Dispositivo[] = [];
  conectadoA: string | null = null;
  escuchando = false;
  recibidos: VehiculoCompartido[] = [];
  vehiculoPrueba: VehiculoCompartido = { marca: 'Toyota', modelo: 'Corolla', anio: 2018, placa: 'A123456' };

  private listener: any = null;
  private buffer = '';

  constructor(private cdr: ChangeDetectorRef) {}

  async activar() {
    try {
      await BluetoothCommunication.initialize();
      await BluetoothCommunication.enableBluetooth();
      if (!this.listener) {
        this.listener = await BluetoothCommunication.addListener('dataReceived', (d) => this.alRecibir(d.data));
      }
      this.estado = 'Bluetooth activo';
    } catch (e) { this.estado = 'Error al activar: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  async buscar() {
    try {
      const r = await BluetoothCommunication.scanDevices();
      this.dispositivos = r.devices;
      this.estado = r.devices.length ? 'Selecciona un dispositivo' : 'No hay dispositivos emparejados';
    } catch (e) { this.estado = 'Error al buscar: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  async conectar(d: Dispositivo) {
    try {
      this.estado = 'Conectando...';
      this.cdr.markForCheck();
      await BluetoothCommunication.connect({ address: d.address });
      this.conectadoA = d.name || d.address;
      this.estado = 'Conectado a ' + this.conectadoA;
    } catch (e) { this.estado = 'Error al conectar: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  async recibir() {
    try {
      await BluetoothCommunication.startServer();
      this.escuchando = true;
      this.estado = 'Esperando conexión del otro celular...';
    } catch (e) { this.estado = 'Error al iniciar servidor: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  async enviar() {
    try {
      await BluetoothCommunication.sendData({ data: JSON.stringify(this.vehiculoPrueba) + '\n' });
      this.estado = 'Vehículo enviado';
    } catch (e) { this.estado = 'Error al enviar: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  async desconectar() {
    try {
      await BluetoothCommunication.disconnect();
      await BluetoothCommunication.stopServer().catch(() => {});
      this.conectadoA = null;
      this.escuchando = false;
      this.estado = 'Desconectado';
    } catch (e) { this.estado = 'Error al desconectar: ' + this.msg(e); }
    this.cdr.markForCheck();
  }

  private alRecibir(texto: string) {
    this.buffer += texto;
    let i: number;
    while ((i = this.buffer.indexOf('\n')) >= 0) {
      const linea = this.buffer.slice(0, i).trim();
      this.buffer = this.buffer.slice(i + 1);
      if (!linea) continue;
      try {
        this.recibidos.unshift(JSON.parse(linea));
        this.estado = 'Vehículo recibido';
      } catch { this.estado = 'Dato recibido no válido'; }
    }
    this.cdr.markForCheck();
  }

  private msg(e: any): string { return e?.message ?? String(e); }

  ngOnDestroy() {
    this.listener?.remove?.();
    BluetoothCommunication.stopServer().catch(() => {});
  }
}