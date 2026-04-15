import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommandeModal } from './commande-modal';

describe('CommandeModal', () => {
  let component: CommandeModal;
  let fixture: ComponentFixture<CommandeModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommandeModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommandeModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
