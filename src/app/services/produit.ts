import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Produit {
  id: number;
  nom: string;
  description: string;
  prix: number;
  stock: number;
  marque: string;
  categorie: string;
  imageUrl: string;
  disponible: boolean;
  fraisLivraison: number; 
}

@Injectable({
  providedIn: 'root'
})
export class ProduitService {

  private apiUrl = 'http://localhost:8080/api/produits';

  constructor(private http: HttpClient) {}

  getAllProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.apiUrl);
  }

  getProduitById(id: number): Observable<Produit> {
    return this.http.get<Produit>(`${this.apiUrl}/${id}`);
  }

  // Créer un produit avec image
createProduitWithImage(produit: any, imageFile: File | null): Observable<any> {
  const formData = new FormData();
  formData.append('nom', produit.nom);
  formData.append('description', produit.description);
  formData.append('prix', produit.prix.toString());
  formData.append('stock', produit.stock.toString());
  formData.append('marque', produit.marque);
  formData.append('categorie', produit.categorie);
  formData.append('fraisLivraison', (produit.fraisLivraison ?? 0).toString()); // ✅
  if (imageFile) {
    formData.append('image', imageFile);
  }
  return this.http.post(`${this.apiUrl}/with-image`, formData); // ✅ /with-image
}

  // Modifier un produit avec image
updateProduitWithImage(id: number, produit: any, imageFile: File | null): Observable<any> {
  const formData = new FormData();
  formData.append('nom', produit.nom);
  formData.append('description', produit.description);
  formData.append('prix', produit.prix.toString());
  formData.append('stock', produit.stock.toString());
  formData.append('marque', produit.marque);
  formData.append('categorie', produit.categorie);
  formData.append('fraisLivraison', (produit.fraisLivraison ?? 0).toString()); // ✅
  formData.append('existingImageUrl', produit.imageUrl ?? '');
  if (imageFile) {
    formData.append('image', imageFile);
  }
  return this.http.put(`${this.apiUrl}/${id}/with-image`, formData); // ✅ /with-image
}

  // Méthodes existantes
  createProduit(produit: any): Observable<any> {
    return this.http.post(this.apiUrl, produit);
  }

  deleteProduit(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  updateProduit(id: number, produit: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, produit);
  }
}