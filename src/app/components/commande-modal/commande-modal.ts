import { Component, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommandeService } from '../../services/commande';
import { Produit } from '../../services/produit';

@Component({
  selector: 'app-commande-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './commande-modal.html',
  styleUrl: './commande-modal.css'
})
export class CommandeModal {

  @Input() produit!: Produit;
  @Output() close = new EventEmitter<void>();

  gouvernoratsTunisie = [
    'Ariana',
    'Beja',
    'Ben Arous',
    'Bizerte',
    'Gabes',
    'Gafsa',
    'Jendouba',
    'Kairouan',
    'Kasserine',
    'Kebili',
    'Kef',
    'Mahdia',
    'Manouba',
    'Medenine',
    'Monastir',
    'Nabeul',
    'Sfax',
    'Sidi Bouzid',
    'Siliana',
    'Sousse',
    'Tataouine',
    'Tozeur',
    'Tunis',
    'Zaghouan'
  ];

  form = {
    nom: '',
    prenom: '',
    telephone: '',
    gouvernorat: '',
    ville: '',
    adresse: '',
    quantite: 1,
    notes: ''
  };

  isLoading = false;
  isSuccess = false;
  numeroCommande = '';

  constructor(
    private commandeService: CommandeService,
    private cdr: ChangeDetectorRef
  ) {}

  submit() {
    this.isLoading = true;

    const commande = {
      client: {
        nom: this.form.nom,
        prenom: this.form.prenom,
        telephone: this.form.telephone,
        gouvernorat: this.form.gouvernorat,
        ville: this.form.ville,
        adresse: this.form.adresse
      },
      lignesCommande: [{
        produit: { id: this.produit.id },
        quantite: this.form.quantite
      }],
      notes: this.form.notes
    };

    this.commandeService.createCommande(commande).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.isSuccess = true;
        this.numeroCommande = res.numeroCommande;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isLoading = false;
        console.error('Erreur commande', err);
        this.cdr.detectChanges();
      }
    });
  }

  closeModal() {
    this.close.emit();
  }

  increment() {
    this.form.quantite++;
  }

  decrement() {
    if (this.form.quantite > 1) {
      this.form.quantite--;
    }
  }
}
