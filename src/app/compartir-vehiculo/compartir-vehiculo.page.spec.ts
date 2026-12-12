import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompartirVehiculoPage } from './compartir-vehiculo.page';

describe('CompartirVehiculoPage', () => {
  let component: CompartirVehiculoPage;
  let fixture: ComponentFixture<CompartirVehiculoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CompartirVehiculoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
