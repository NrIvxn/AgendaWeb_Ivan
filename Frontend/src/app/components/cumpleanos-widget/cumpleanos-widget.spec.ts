import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CumpleanosWidget } from './cumpleanos-widget';

describe('CumpleanosWidget', () => {
  let component: CumpleanosWidget;
  let fixture: ComponentFixture<CumpleanosWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CumpleanosWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(CumpleanosWidget);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
