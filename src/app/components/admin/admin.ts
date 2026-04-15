import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommandeService } from '../../services/commande';
import { ProduitService } from '../../services/produit';
import { AuthService } from '../../services/auth.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {

  page = 'commandes';
  sidebarOpen = false;
  produitSuccessMsg = '';

  commandes: any[] = [];
  commandesFiltrees: any[] = [];
  selectedCommandeId: number | null = null;
  recherche = '';
  filtreStatut = 'TOUS';
  isLoading = true;
  statuts = ['TOUS', 'EN_ATTENTE', 'CONFIRMEE', 'EN_LIVRAISON', 'LIVREE', 'PAYEE', 'RETOUR', 'ANNULEE'];

  produits: any[] = [];
  produitSuccess = false;
  editMode = false;
  editId: number | null = null;

  selectedImageFile: File | null = null;
  imagePreview: string | null = null;

  newProduit = {
    nom: '', marque: '', prix: 0,
    stock: 0, categorie: '', imageUrl: '',
    description: '', fraisLivraison: 0
  };

  private statutChart: any = null;
  private produitsChart: any = null;
  private caChart: any = null;

  constructor(
    private commandeService: CommandeService,
    private produitService: ProduitService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.chargerCommandes();
    this.chargerProduits();
  }

  get username(): string {
    return this.authService.getUsername() || 'Admin';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getImageUrl(produit: any): string {
    if (!produit.imageUrl) {
      return `https://placehold.co/60x60/FF6B00/white?text=${produit.nom?.charAt(0) || '?'}`;
    }

    if (produit.imageUrl.startsWith('http')) {
      return produit.imageUrl;
    }

    if (produit.imageUrl.startsWith('/uploads/')) {
      return 'http://localhost:8080' + produit.imageUrl;
    }

    return 'http://localhost:8080/uploads/produits/' + produit.imageUrl;
  }

  chargerCommandes() {
    this.isLoading = true;
    this.commandeService.getAllCommandes().subscribe({
      next: (data) => {
        this.commandes = data.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.appliquerFiltres();
        this.isLoading = false;
        if (this.page === 'statistiques') {
          setTimeout(() => this.chargerStats(), 100);
        }
      },
      error: (err: any) => {
        console.error('Erreur commandes', err);
        this.isLoading = false;
      }
    });
  }

  appliquerFiltres() {
    let result = [...this.commandes];
    if (this.filtreStatut !== 'TOUS') {
      result = result.filter(c => c.statut === this.filtreStatut);
    }
    if (this.recherche.trim() !== '') {
      const q = this.recherche.toLowerCase();
      result = result.filter(c =>
        c.numeroCommande?.toLowerCase().includes(q) ||
        c.client?.nom?.toLowerCase().includes(q) ||
        c.client?.prenom?.toLowerCase().includes(q) ||
        c.client?.telephone?.includes(q)
      );
    }
    this.commandesFiltrees = result;
  }

  changerStatut(commande: any, nouveauStatut: string) {
    this.commandeService.updateStatut(commande.id, nouveauStatut).subscribe({
      next: (res) => {
        commande.statut = res.statut;
        this.appliquerFiltres();
        if (this.page === 'statistiques') this.chargerStats();
      },
      error: (err: any) => console.error('Erreur statut', err)
    });
  }

  toggleCommandeDetails(commandeId: number) {
    this.selectedCommandeId = this.selectedCommandeId === commandeId ? null : commandeId;
  }

  formatAdresse(commande: any): string {
    const segments = [commande?.adresse, commande?.ville, commande?.gouvernorat]
      .filter((value: string | null | undefined) => !!value && value.trim() !== '');
    return segments.length > 0 ? segments.join(', ') : 'Adresse non renseignee';
  }

  getBadgeClass(statut: string): string {
    switch (statut) {
      case 'EN_ATTENTE': return 'badge-attente';
      case 'CONFIRMEE': return 'badge-confirmee';
      case 'EN_LIVRAISON': return 'badge-livraison';
      case 'LIVREE': return 'badge-livree';
      case 'ANNULEE': return 'badge-annulee';
      case 'PAYEE': return 'badge-payee';
      case 'RETOUR': return 'badge-retour';
      default: return '';
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        this.produitSuccessMsg = 'Veuillez selectionner une image valide';
        this.produitSuccess = true;
        setTimeout(() => this.produitSuccess = false, 3000);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        this.produitSuccessMsg = 'L image ne doit pas depasser 5MB';
        this.produitSuccess = true;
        setTimeout(() => this.produitSuccess = false, 3000);
        return;
      }

      this.selectedImageFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  chargerProduits() {
    this.produitService.getAllProduits().subscribe({
      next: (data) => {
        this.produits = data;
      },
      error: (err: any) => console.error('Erreur produits', err)
    });
  }

  ajouterProduit() {
    if (!this.newProduit.nom || !this.newProduit.marque || !this.newProduit.prix) {
      this.produitSuccessMsg = 'Veuillez remplir tous les champs obligatoires';
      this.produitSuccess = true;
      setTimeout(() => this.produitSuccess = false, 3000);
      return;
    }

    this.produitService.createProduitWithImage(this.newProduit, this.selectedImageFile).subscribe({
      next: () => {
        this.chargerProduits();
        this.resetProduitForm();
        this.produitSuccess = true;
        this.produitSuccessMsg = 'Produit ajoute avec succes !';
        setTimeout(() => this.produitSuccess = false, 3000);
      },
      error: (err: any) => {
        console.error('Erreur ajout produit', err);
        this.produitSuccessMsg = 'Erreur lors de l ajout du produit';
        this.produitSuccess = true;
        setTimeout(() => this.produitSuccess = false, 3000);
      }
    });
  }

  editerProduit(p: any) {
    this.editMode = true;
    this.editId = p.id;
    this.newProduit = {
      nom: p.nom,
      marque: p.marque,
      prix: p.prix,
      stock: p.stock,
      categorie: p.categorie,
      imageUrl: p.imageUrl,
      description: p.description,
      fraisLivraison: p.fraisLivraison ?? 0
    };
    this.imagePreview = this.getImageUrl(p);
    this.selectedImageFile = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  modifierProduit() {
    this.produitService.updateProduitWithImage(this.editId!, this.newProduit, this.selectedImageFile).subscribe({
      next: () => {
        this.editMode = false;
        this.editId = null;
        this.chargerProduits();
        this.resetProduitForm();
        this.produitSuccess = true;
        this.produitSuccessMsg = 'Mise a jour faite avec succes !';
        setTimeout(() => this.produitSuccess = false, 3000);
      },
      error: (err: any) => {
        console.error('Erreur modification', err);
        this.produitSuccessMsg = 'Erreur lors de la modification';
        this.produitSuccess = true;
        setTimeout(() => this.produitSuccess = false, 3000);
      }
    });
  }

  annulerEdit() {
    this.editMode = false;
    this.editId = null;
    this.resetProduitForm();
  }

  resetProduitForm() {
    this.newProduit = {
      nom: '', marque: '', prix: 0,
      stock: 0, categorie: '', imageUrl: '',
      description: '', fraisLivraison: 0
    };
    this.selectedImageFile = null;
    this.imagePreview = null;
  }

  supprimerProduit(id: number) {
    if (confirm('Supprimer ce produit ?')) {
      this.produitService.deleteProduit(id).subscribe({
        next: () => {
          this.chargerProduits();
          this.produitSuccessMsg = 'Produit supprime avec succes';
          this.produitSuccess = true;
          setTimeout(() => this.produitSuccess = false, 3000);
        },
        error: (err: any) => console.error('Erreur suppression', err)
      });
    }
  }

  chargerStats() {
    this.renderStatutChart();
    this.renderProduitsChart();
    this.renderCAChart();
  }

  getTotalCA(): number {
    return this.commandes
      .filter(c => c.statut === 'LIVREE')
      .reduce((sum, c) => sum + (c.total || 0), 0);
  }

  getPanierMoyen(): number {
    return this.commandes.length > 0 ? this.getTotalCA() / this.commandes.length : 0;
  }

  getCountByStatut(statut: string): number {
    return this.commandes.filter(c => c.statut === statut).length;
  }

  renderStatutChart() {
    const ctx = document.getElementById('statutChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.statutChart) this.statutChart.destroy();

    const statutCounts: Record<string, number> = {};
    this.commandes.forEach(c => {
      statutCounts[c.statut] = (statutCounts[c.statut] || 0) + 1;
    });

    const colors: Record<string, string> = {
      EN_ATTENTE: '#facc15', CONFIRMEE: '#22d3ee', EN_LIVRAISON: '#60a5fa',
      LIVREE: '#4ade80', ANNULEE: '#f87171', PAYEE: '#c084fc', RETOUR: '#fb923c'
    };

    this.statutChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: Object.keys(statutCounts),
        datasets: [{
          data: Object.values(statutCounts),
          backgroundColor: Object.keys(statutCounts).map(s => colors[s] || '#aaa'),
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { position: 'bottom', labels: { font: { size: 12 } } } }
      }
    });
  }

  renderProduitsChart() {
    const ctx = document.getElementById('produitsChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.produitsChart) this.produitsChart.destroy();

    const produitQtés: Record<string, number> = {};
    this.commandes.forEach(c => {
      c.lignesCommande?.forEach((l: any) => {
        const nom = l.produit?.nom || 'Inconnu';
        produitQtés[nom] = (produitQtés[nom] || 0) + (l.quantite || 1);
      });
    });

    const sorted = Object.entries(produitQtés).sort((a, b) => b[1] - a[1]).slice(0, 6);

    this.produitsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sorted.map(([nom]) => nom),
        datasets: [{
          label: 'Quantité vendue',
          data: sorted.map(([, qty]) => qty),
          backgroundColor: '#ff6b00',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  renderCAChart() {
    const ctx = document.getElementById('caChart') as HTMLCanvasElement;
    if (!ctx) return;
    if (this.caChart) this.caChart.destroy();

    const caParJour: Record<string, number> = {};
    this.commandes
      .filter(c => c.statut === 'LIVREE')
      .forEach(c => {
        const jour = new Date(c.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        caParJour[jour] = (caParJour[jour] || 0) + (c.total || 0);
      });

    const sorted = Object.entries(caParJour).sort((a, b) =>
      new Date(a[0].split('/').reverse().join('-')).getTime() -
      new Date(b[0].split('/').reverse().join('-')).getTime()
    );

    this.caChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sorted.map(([d]) => d),
        datasets: [{
          label: 'CA (DT)',
          data: sorted.map(([, v]) => Math.round(v * 100) / 100),
          borderColor: '#ff6b00',
          backgroundColor: 'rgba(255,107,0,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }
}