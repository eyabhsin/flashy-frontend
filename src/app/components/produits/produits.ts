import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProduitService, Produit } from '../../services/produit';
import { CommandeModal } from '../commande-modal/commande-modal';

@Component({
  selector: 'app-produits',
  standalone: true,
  imports: [CommonModule, CommandeModal],
  templateUrl: './produits.html',
  styleUrl: './produits.css'
})
export class Produits implements OnInit {

  produits: Produit[] = [];
  selectedProduit: Produit | null = null;
  showModal = false;

  constructor(private produitService: ProduitService) {}

  ngOnInit() {
    this.chargerProduits();
  }
  onImageError(produit: Produit) {
    // On ne modifie pas l'URL, on laisse le placeholder s'afficher
    // Mais on peut logger l'erreur
    console.log('Erreur chargement image pour:', produit.nom);
  }
  chargerProduits() {
    this.produitService.getAllProduits().subscribe({
      next: (data) => {
        this.produits = data;
        console.log('Produits chargés:', this.produits);
      },
      error: (err) => console.error('Erreur chargement produits', err)
    });
  }

  // Méthode pour obtenir l'URL correcte de l'image
  getImageUrl(produit: Produit): string {
    // Si pas d'image du tout
    if (!produit.imageUrl) {
      // Placeholder avec le nom du produit
      return `https://placehold.co/200x200/FF6B00/white?text=${produit.nom?.charAt(0) || '?'}`;
    }
    
    // Si l'URL est déjà complète (commence par http)
    if (produit.imageUrl.startsWith('http')) {
      return produit.imageUrl;
    }
    
    // Si l'URL commence par /uploads/ (chemin stocké correctement)
    if (produit.imageUrl.startsWith('/uploads/')) {
      return 'http://localhost:8080' + produit.imageUrl;
    }
    
    // Si c'est juste un nom de fichier comme "flash64.jpg"
    // On construit le chemin complet
    return 'http://localhost:8080/uploads/produits/' + produit.imageUrl;
  }

  commander(produit: Produit) {
    this.selectedProduit = produit;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedProduit = null;
  }
}