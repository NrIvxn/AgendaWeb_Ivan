import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleContactoComponent } from './detalle-contacto.component';

describe('DetalleContactoComponent', () => {
  let component: DetalleContactoComponent;
  let fixture: ComponentFixture<DetalleContactoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleContactoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DetalleContactoComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
